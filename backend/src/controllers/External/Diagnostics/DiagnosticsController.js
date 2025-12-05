const xml = require('xml');
const json2xml = require('json2xml');
const express = require('express');
const xml2js = require('xml2js');
const app = express();
app.use(express.json());
const { executeReader, logError, authentication, getDBConnectionDetailsDirect, logDecryptedDbName } = require("../../../utils/common");
const MappingDataServices = require("../../../services/External/Diagnostics/CGetMappingDataHandler");

class DiagnosticsController {
  static async getParsedata(req) {
    return new Promise((resolve, reject) => {
      if (req.headers['content-type'] && req.headers['content-type'].includes('application/xml')) {
        let xmlData = '';
        req.on('data', chunk => {
          xmlData += chunk;
        });
        req.on('end', () => {
          if (!xmlData) {
            return reject({ error: 'Empty XML body' });
          }
          xml2js.parseString(xmlData, { explicitArray: false }, (err, result) => {
            if (err) {
              return reject({ error: 'Invalid XML format' });
            }
            resolve(result.requestCriteria || {});
          });
        });
      } else {
        reject({ error: 'Content-Type must be application/xml' });
      }
    });
  }

  static async getMappingDataService(req, res) {
    try {
      req.body = await DiagnosticsController.getParsedata(req);
      const { entityname, propertyRemotePrimaryKey, dbName, serviceName } = req.body;

      const authHeader = req.headers['authorization'];
      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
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

      const mappingData = await MappingDataServices.getMappingDataServicehandle({
        entityname,
        propertyRemotePrimaryKey,
        serviceName
      }, directDbName, dbConnectionDetails);

      if (!mappingData || !mappingData.getMappingDataResult) {
        return res.status(404).json({ error: 'No mapping data found' });
      }

      const companyMappingData = mappingData.getMappingDataResult.companyMappingData;

      // Convert to XML response format
      const xmlResponse = json2xml({
        getMappingDataServiceResult: {
          resultInfo: mappingData.getMappingDataResult.resultInfo,
            mappingData: companyMappingData.map(data => ({
              mappingData: data
          }))
        }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error in getMappingDataService:", error.message);
      logError("Error in getMappingDataService: " + error.message);
      
      const xmlErrorResponse = json2xml({
        getMappingDataServiceResult: {
          resultInfo: {
            successful: false,
            TimeTakenInSecs: '',
            messages: error.message
          },
          companyMappingData: []
        }
      });

      res.set('Content-Type', 'application/xml');
      res.status(500).send(xmlErrorResponse);
    }
  }
}

module.exports = DiagnosticsController;
