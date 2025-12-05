const express = require("express");
const router = express.Router();
const GetChargeCodesHandler = require("../../../services/External/Payments/CGetChargeCodesHandler");
const PaymentsWsdlItems = require("../../External/Payments/CPaymentsWsdlItemsDto");
const {
  authentication,
  logDecryptedDbName,
  logError,
  getDBConnectionDetailsDirect
} = require("../../../utils/common");
const xml = require("xml");
const json2xml = require("json2xml");
const xml2js = require("xml2js");
const app = express();
app.use(express.json());

const processPropertyIds = (propertyIds) => {
  if (!propertyIds) return null;
  
  const commaSeparatedIds = propertyIds.split(',');
  
  const processedIds = commaSeparatedIds.map(id => {
    if (id.includes('~..~')) {
      return id.split('~..~')[0].trim();
    }
    return id.trim();
  });
  
  return processedIds.join(',');
};

class PaymentController {
  static async getChargeCodesService(req, res) {
    router.use((req, res, next) => {
      req.setTimeout(10000);
      next();
    });
    
    try {
      req.body = await PaymentController.getParsedata(req);
      const {
        dbName,
        serviceName,
        propertyRemotePrimaryKeys,
        customerStatusWithFullLedger,
      } = req.body;

      const resolvedCustomerStatus = await (customerStatusWithFullLedger instanceof Promise
        ? customerStatusWithFullLedger
        : Promise.resolve(customerStatusWithFullLedger));

      const formattedStatus = Array.isArray(resolvedCustomerStatus)
        ? resolvedCustomerStatus.map(status => `'${status}'`).join(', ')
        : resolvedCustomerStatus;

      const authHeader = req.headers["authorization"];
      const getChargeCodesCriteria = new PaymentsWsdlItems.getChargeCodesCriteria();

      Object.assign(getChargeCodesCriteria, {
        propertyRemotePrimaryKeys: req.body.propertyRemotePrimaryKeys ? processPropertyIds(req.body.propertyRemotePrimaryKeys) : null,
        dbBackupFromDate: req.body.dbBackupFromDate || null,
        customerStatusWithFullLedger: formattedStatus || null,
        customerStatusesWithBalanceDueOnly: req.body.customerStatusesWithBalanceDueOnly || null,
        customerStatusesWithOpenTransactions: req.body.customerStatusesWithOpenTransactions || null,
        isBalanceDue: req.body.isBalanceDue || false
      });

      if (!authHeader) {
        return res
          .status(401)
          .json({ error: "Authorization header is required" });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(
        authHeader.split(" ")[1],
        "base64"
      )
        .toString()
        .split(":");
      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);

      // Handle both direct and encrypted database names
      let directDbName;
      try {
        // Try to decrypt first (in case it's encrypted)
        directDbName = authentication.decrypt(dbName.trim());
        console.log("Decrypted database name:", directDbName);
      } catch (decryptError) {
        // If decryption fails, use the dbName as-is (direct database name)
        directDbName = dbName.trim();
        console.log("Using direct database name:", directDbName);
      }

      // Get database connection details directly
      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);
      console.log("Database connection details retrieved for:", directDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const properties = [];
      const result = await GetChargeCodesHandler.getChargeCodesServiceHandler(
        directDbName,
        serviceName,
        getChargeCodesCriteria
      );

      if (!result || !result.companyChargeCodes) {
        return res
          .status(404)
          .json({ error: "No charge codes found" });
      }

      const xmlResponse = json2xml({
        getChargeCodesServiceResult: {
          resultInfo: result.resultInfo,
          companyChargeCodes: result.companyChargeCodes.map(chargeCode => ({
            companyChargeCode: {
              remotePrimaryKey: chargeCode.remotePrimaryKey || "",
              name: chargeCode.name || "",
              description: chargeCode.description || "",
              isDeposit: chargeCode.isDeposit || false,
              offsetAccountRemotePrimaryKey: chargeCode.offsetAccountRemotePrimaryKey || "",
              doNotProrateFlag: chargeCode.doNotProrateFlag || false,
              isRequired: chargeCode.isRequired || 0,
              ledgerFilters: {
                ledgerFilterId: chargeCode.ledgerFilters?.ledgerFilterId || "",
                ledgerFilterName: chargeCode.ledgerFilters?.ledgerFilterName || ""
              },
              majorType: chargeCode.majorType || "",
              extractType: chargeCode.extractType || ""
            }
          }))
        }
      });

      res.set("Content-Type", "application/xml");
      res.send(xmlResponse);
    } catch (error) {
      console.error("Error details: ", error);

      if (
        error.message === "1Invalid username or password" ||
        error.message === "2Invalid username or password"
      ) {
        return res.status(401).json({ error: "Invalid username or password" });
      }
      logError(
        "Error in getChargeCodesService controller: " + error.message
      );
      return res
        .status(500)
        .json({ error: "Internal Server Error", details: error.message });
    }
  }

  static async getParsedata(req) {
    return new Promise((resolve, reject) => {
      if (
        req.headers["content-type"] &&
        req.headers["content-type"].includes("application/xml")
      ) {
        let xmlData = "";
        req.on("data", (chunk) => {
          xmlData += chunk;
        });
        req.on("end", () => {
          if (!xmlData) {
            return reject({ error: "Empty XML body" });
          }
          xml2js.parseString(
            xmlData,
            { explicitArray: false },
            (err, result) => {
              if (err) {
                return reject({ error: "Invalid XML format" });
              }
              resolve(result.requestCriteria || {});
            }
          );
        });
      } else {
        reject({ error: "Content-Type must be application/xml" });
      }
    });
  }
}

module.exports = { PaymentController }; 