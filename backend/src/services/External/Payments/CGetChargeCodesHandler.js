const config = require("../../../../default.config");
const sql = require("mssql");
const { logError, getDBConnectionDetailsDirect, parseYardiUsername, createYardiDatabaseConnection } = require("../../../utils/common");
const PaymentsWsdlItems = require("../../../controllers/External/Payments/CPaymentsWsdlItemsDto");

class CGetChargeCodesHandler {
  static async getChargeCodesServiceHandler(dbName, serviceName, getChargeCodesCriteria) {
    const startTime = Date.now();

    try {
      // Get database connection details
      const dbConnectionDetails = getDBConnectionDetailsDirect(dbName);
      console.log("Database connection details retrieved for:", dbName);

      // Convert criteria to request format
      const request = {
        customerStatusesWithOpenTransactions: new PaymentsWsdlItems.PsString(getChargeCodesCriteria.customerStatusesWithOpenTransactions || ''),
        customerStatusesWithFullLedger: new PaymentsWsdlItems.PsString(getChargeCodesCriteria.customerStatusWithFullLedger || ''),
        customerStatusesWithBalanceDue: new PaymentsWsdlItems.PsString(getChargeCodesCriteria.customerStatusesWithBalanceDueOnly || ''),
        propertyRemotePrimaryKeys: getChargeCodesCriteria.propertyRemotePrimaryKeys || '',
        lookupCodes: '',
        serviceName: serviceName
      };

      const handleResult = await CGetChargeCodesHandler.getChargeCodes(
        request,
        dbName,
        dbConnectionDetails
      );

      const endTime = Date.now();

      const result = {
        resultInfo: {
          successful: true,
          TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
          messages: ''
        },
        companyChargeCodes: handleResult.chargeCodes || []
      };

      return result;

    } catch (error) {
      console.error("Error in getChargeCodesServiceHandler:", error.message);
      logError("Error in getChargeCodesServiceHandler: " + error.message);
      
      const endTime = Date.now();
      return {
        resultInfo: {
          successful: false,
          TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
          messages: error.message
        },
        companyChargeCodes: []
      };
    }
  }

  static async getChargeCodesServicehandle(request, dbName, dbConnectionDetails) {
    const startTime = Date.now();

    try {
      // Validate request
      if (!request) {
        throw new Error("Request can not be null.");
      }

      // Initialize PsString objects if they don't exist
      if (!request.customerStatusesWithOpenTransactions) {
        request.customerStatusesWithOpenTransactions = new PaymentsWsdlItems.PsString();
      }
      if (!request.customerStatusesWithFullLedger) {
        request.customerStatusesWithFullLedger = new PaymentsWsdlItems.PsString();
      }
      if (!request.customerStatusesWithBalanceDue) {
        request.customerStatusesWithBalanceDue = new PaymentsWsdlItems.PsString();
      }

      // Validation logic from .NET code
      if (request.customerStatusesWithFullLedger.value && 
          request.customerStatusesWithBalanceDue.value && 
          request.customerStatusesWithOpenTransactions.value) {
        request.customerStatusesWithBalanceDue.value = '';
        request.customerStatusesWithOpenTransactions.value = '';
      }

      const handleResult = await CGetChargeCodesHandler.getChargeCodes(
        request,
        dbName,
        dbConnectionDetails
      );

      const endTime = Date.now();

      const getChargeCodesResult = {
        resultInfo: {
          successful: true,
          TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
          messages: ''
        },
        chargeCodes: handleResult.chargeCodes || []
      };

      const finalResponse = {
        getChargeCodesResult
      };

      return finalResponse;

    } catch (error) {
      console.error("Error in getChargeCodesServicehandle:", error.message);
      logError("Error in getChargeCodesServicehandle: " + error.message);
      
      const endTime = Date.now();
      return {
        getChargeCodesResult: {
          resultInfo: {
            successful: false,
            TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
            messages: error.message
          },
          chargeCodes: []
        }
      };
    }
  }

  static async getChargeCodes(requestDto, dbName, dbConnectionDetails) {
    try {
      const handleResult = new PaymentsWsdlItems.getChargeCodesResult();

      // Set customer statuses
      CGetChargeCodesHandler.setCustomerStatusWithFullLedger(requestDto);
      CGetChargeCodesHandler.setCustomerStatusWithBalanceDueOnly(requestDto);
      CGetChargeCodesHandler.setcustomerFullOpenTransactionOnly(requestDto);

      // Process lookup codes
      if (requestDto.lookupCodes) {
        const split = requestDto.lookupCodes.split(',');
        requestDto.lookupCodes = `'${split.join("','")}'`;
        await CGetChargeCodesHandler.setPropertiesAsPerLookupCode(requestDto, dbName, dbConnectionDetails);
      }

      // Get used charge codes
      let usedChargeCode = new Map();
      const chargeCodes = await CGetChargeCodesHandler.getChargeCodesData(requestDto, dbName, dbConnectionDetails);
      
      if (chargeCodes && chargeCodes.length > 0) {
        usedChargeCode = await CGetChargeCodesHandler.getUsedChargeCode(requestDto, dbName, dbConnectionDetails);
      }

      await handleResult.assignChargeCodesFromDataReader(chargeCodes, usedChargeCode, 'clientVersion');

      // Check configuration for invalid ASCII characters filter
      // This would need to be implemented based on your configuration system
      // if (config.filterOutInvalidASCIICharactersInCustomersCall === "1") {
      //   handleResult.RemoveInvalidCharacter();
      // }

      return handleResult;

    } catch (error) {
      console.error("Error in getChargeCodes:", error.message);
      logError("Error in getChargeCodes: " + error.message);
      throw error;
    }
  }

  static async setPropertiesAsPerLookupCode(requestDto, dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for properties lookup: ${dbName}`);
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const strSql = `SELECT hMy FROM Property WITH (NOLOCK) WHERE sCode IN ( ${requestDto.lookupCodes} )`;
      
      console.log("Properties lookup query:", strSql);
      const result = await pool.request().query(strSql);
      
      if (result.recordset && result.recordset.length > 0) {
        const propertyKeys = result.recordset.map(row => row.hMy).join(',');
        requestDto.propertyRemotePrimaryKeys = propertyKeys;
      }

    } catch (error) {
      console.error("Error in setPropertiesAsPerLookupCode:", error.message);
      logError("Error in setPropertiesAsPerLookupCode: " + error.message);
    }
  }

  static getFilteredCustStatus(status, bAll) {
    let custStatus = '';
    
    if (status && status.value) {
      status.value = status.value.replace(/'/g, '');
      const arrayCStatus = status.value.split(',').filter(item => item.trim() !== '');
      
      if (arrayCStatus && arrayCStatus.length > 0) {
        for (let i = 0; i < arrayCStatus.length; i++) {
          const statusLower = arrayCStatus[i].toLowerCase().trim();
          
          if (statusLower === 'current') {
            custStatus += (custStatus === '' ? '0' : ',0');
          } else if (statusLower === 'past') {
            custStatus += (custStatus === '' ? '1' : ',1');
          } else if (statusLower === 'future') {
            custStatus += (custStatus === '' ? '2' : ',2');
          } else if (statusLower === 'evicted') {
            custStatus += (custStatus === '' ? '3' : ',3');
          } else if (statusLower === 'notice') {
            custStatus += (custStatus === '' ? '4' : ',4');
          } else if (statusLower === 'vacant') {
            custStatus += (custStatus === '' ? '5' : ',5');
          } else if (statusLower === 'applicant') {
            custStatus += (custStatus === '' ? '6' : ',6');
          } else if (statusLower === 'cancelled' || statusLower === 'canceled') {
            custStatus += (custStatus === '' ? '7' : ',7');
          } else if (statusLower === 'waitlist') {
            custStatus += (custStatus === '' ? '8' : ',8');
          } else if (statusLower === 'denied') {
            custStatus += (custStatus === '' ? '9' : ',9');
          }
        }
      }
    } else {
      if (bAll) {
        custStatus = '0,1,2,3,4,5,6,7,8,9';
      }
    }

    return new PaymentsWsdlItems.PsString(custStatus);
  }

  static setCustomerStatusWithFullLedger(requestDto) {
    requestDto.customerStatusesWithFullLedger = CGetChargeCodesHandler.getFilteredCustStatus(
      requestDto.customerStatusesWithFullLedger, 
      !requestDto.customerStatusesWithBalanceDue.value
    );
  }

  static setCustomerStatusWithBalanceDueOnly(requestDto) {
    let custStatus = new PaymentsWsdlItems.PsString();
    if (requestDto.customerStatusesWithBalanceDue && requestDto.customerStatusesWithBalanceDue.value) {
      custStatus = CGetChargeCodesHandler.getFilteredCustStatus(requestDto.customerStatusesWithBalanceDue, false);
    }
    requestDto.customerStatusesWithBalanceDue.value = custStatus.value;
  }

  static setcustomerFullOpenTransactionOnly(requestDto) {
    let custStatus = new PaymentsWsdlItems.PsString();
    if (requestDto.customerStatusesWithOpenTransactions && requestDto.customerStatusesWithOpenTransactions.value) {
      custStatus = CGetChargeCodesHandler.getFilteredCustStatus(requestDto.customerStatusesWithOpenTransactions, false);
    }
    requestDto.customerStatusesWithOpenTransactions.value = custStatus.value;
  }

  static async getUsedChargeCode(requestDto, dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for used charge codes: ${dbName}`);
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const withNoLock = " WITH (NOLOCK) ";
      const usedChargeCode = new Map();

      let sb = [];
      sb.push("SELECT DISTINCT HCHARGECODE FROM (");

      if (!requestDto.propertyRemotePrimaryKeys && 
          !requestDto.customerStatusesWithFullLedger.value && 
          (!requestDto.customerStatusesWithBalanceDue || !requestDto.customerStatusesWithBalanceDue.value)) {
        
        sb.push(`SELECT DISTINCT HCHARGECODE FROM leasingSpecials ${withNoLock} WHERE hChargeCode IS NOT NULL`);
        sb.push(`UNION SELECT DISTINCT HCHARGECODE FROM CAMRULE ${withNoLock} WHERE hChargeCode IS NOT NULL`);
        sb.push(`UNION SELECT DISTINCT HCHARGECODE FROM RENTABLEITEMSTYPE ${withNoLock} WHERE hChargeCode IS NOT NULL`);
        sb.push(`UNION SELECT DISTINCT hRetentionAcct FROM trans ${withNoLock} WHERE hRetentionAcct IS NOT NULL`);
      } else {
        if (requestDto.propertyRemotePrimaryKeys) {
          sb.push(`SELECT DISTINCT HCHARGECODE FROM leasingSpecials ${withNoLock} WHERE hProperty IN (${requestDto.propertyRemotePrimaryKeys}) AND hChargeCode IS NOT NULL`);
          sb.push(`UNION SELECT DISTINCT HCHARGECODE FROM CAMRULE ${withNoLock} WHERE HPROP IN (${requestDto.propertyRemotePrimaryKeys}) AND hChargeCode IS NOT NULL`);
          sb.push(`UNION SELECT DISTINCT HCHARGECODE FROM RENTABLEITEMSTYPE ${withNoLock} WHERE HPROP IN (${requestDto.propertyRemotePrimaryKeys}) AND hChargeCode IS NOT NULL`);
        }
        
        if (requestDto.propertyRemotePrimaryKeys) {
          sb.push("UNION ");
        }

        sb.push("SELECT DISTINCT t.hRetentionAcct AS HCHARGECODE");
        sb.push("FROM trans t WITH (NOLOCK)");
        sb.push("INNER JOIN tenant ten WITH (NOLOCK) ON t.hPerson = ten.hMyPerson AND t.hProp = ten.hProperty");
        sb.push("WHERE");
        
        let combineStatus = requestDto.customerStatusesWithFullLedger.value + "," + requestDto.customerStatusesWithBalanceDue.value;
        combineStatus = combineStatus.replace(/^,|,$/g, '');
        combineStatus += "," + requestDto.customerStatusesWithOpenTransactions.value;
        combineStatus = combineStatus.replace(/^,|,$/g, '');
        
        sb.push(`ten.iStatus IN (${combineStatus})`);
        
        if (requestDto.propertyRemotePrimaryKeys) {
          sb.push(`AND ten.hProperty IN(${requestDto.propertyRemotePrimaryKeys})`);
        }
      }
      
      sb.push(")ch");

      const query = sb.join('\n');
      console.log("Used charge codes query:", query);
      
      const result = await pool.request().query(query);
      
      if (result.recordset && result.recordset.length > 0) {
        result.recordset.forEach(row => {
          const chargeCodeRPK = row.hChargeCode?.toString();
          if (chargeCodeRPK && !usedChargeCode.has(chargeCodeRPK)) {
            usedChargeCode.set(chargeCodeRPK, chargeCodeRPK);
          }
        });
      }

      return usedChargeCode;

    } catch (error) {
      console.error("Error in getUsedChargeCode:", error.message);
      logError("Error in getUsedChargeCode: " + error.message);
      return new Map();
    }
  }

  static customerFullOpenTransactionOnlySQL(requestDto) {
    const sb = [];
    sb.push("SELECT");
    sb.push("        c.hMy AS remotePrimaryKey,");
    sb.push("        LTRIM (RTRIM ((CASE ");
    sb.push("            WHEN c.sName IS NULL THEN c.sCode");
    sb.push("            WHEN c.sName = '' THEN c.sCode");
    sb.push("            ELSE c.sName");
    sb.push("        END))) + ");
    sb.push("        (CASE");
    sb.push("            WHEN ISNULL (ch.hmy, 0) = 0 THEN ''");
    sb.push("            ELSE '-' + LTRIM (RTRIM (ch.sCode))");
    sb.push("        END) AS name,");
    sb.push("        c.sCode AS description,");
    sb.push("        CASE ");
    sb.push("            WHEN c.itax ='2' THEN 'Tax'");
    sb.push("            WHEN c.itax = '1' THEN  'Yes'");
    sb.push("            ELSE 'No'");
    sb.push("        END AS tax,");
    sb.push("        (a.deposit * -1) AS isDeposit,");
    sb.push("         a.hMy AS offsetAccountRemotePrimaryKey");
    sb.push("FROM chargtyp c WITH (NOLOCK)");
    sb.push("LEFT JOIN chart ch WITH (NOLOCK) ON c.hChart = ch.hmy");
    sb.push("LEFT JOIN acct a WITH (NOLOCK) ON a.hmy = c.hChargeBackAcct");
    sb.push("WHERE");
    sb.push("     EXISTS(");
    sb.push("		SELECT TOP 1 1 FROM trans t");
    sb.push("			INNER JOIN tenant ten WITH (NOLOCK) ON t.hPerson = ten.hMyPerson AND t.hProp = ten.hProperty");
    sb.push("			LEFT JOIN Detail d WITH (NOLOCK) ON d.hInvOrRec = t.hMy AND d.HCHKORCHG IS NOT NULL");
    sb.push("		WHERE");
    sb.push("			c.HMY = t.hRetentionAcct");
    sb.push("			AND t.iType IN( 6,7 )");
    sb.push(`			AND ten.iStatus IN (${requestDto.customerStatusesWithOpenTransactions.value})`);
    
    if (requestDto.propertyRemotePrimaryKeys) {
      sb.push(`			AND ten.hProperty IN(${requestDto.propertyRemotePrimaryKeys})`);
    }
    
    sb.push("			AND t.sTotalAmount <> 0");
    sb.push("		GROUP BY t.hMy, t.iType");
    sb.push("		HAVING ");
    sb.push("			(CASE t.iType");
    sb.push("				WHEN 7 THEN MAX(t.sTotalAmount) - MAX(t.sAmountPaid )");
    sb.push("				ELSE ( MAX( t.sTotalAmount ) - SUM( ISNULL( d.sAmount, 0 ) ) ) * (-1)");
    sb.push("			END ) <> 0 )");
    
    return sb.join('\n');
  }

  static customerStatusWithFullLedgerSQL(requestDto) {
    const sb = [];
    sb.push("SELECT");
    sb.push("        c.hMy AS remotePrimaryKey,");
    sb.push("        LTRIM (RTRIM ((CASE ");
    sb.push("            WHEN c.sName IS NULL THEN c.sCode");
    sb.push("            WHEN c.sName = '' THEN c.sCode");
    sb.push("            ELSE c.sName");
    sb.push("        END))) +");
    sb.push("        (CASE");
    sb.push("            WHEN ISNULL (ch.hmy, 0) = 0 THEN ''");
    sb.push("            ELSE '-' + LTRIM (RTRIM (ch.sCode))");
    sb.push("        END) AS name,");
    sb.push("        c.sCode AS description,");
    sb.push("        CASE ");
    sb.push("            WHEN c.itax ='2' THEN 'Tax'");
    sb.push("            WHEN c.itax = '1' THEN  'Yes'");
    sb.push("            ELSE 'No'");
    sb.push("        END AS tax,");
    sb.push("        (a.deposit * -1) AS isDeposit,");
    sb.push("         a.hMy AS offsetAccountRemotePrimaryKey");
    sb.push("FROM chargtyp c WITH (NOLOCK)");
    sb.push("LEFT JOIN chart ch WITH (NOLOCK) ON c.hChart = ch.hmy");
    sb.push("LEFT JOIN acct a WITH (NOLOCK) ON a.hmy = c.hChargeBackAcct");
    sb.push("WHERE");
    sb.push("     EXISTS( SELECT TOP 1 1 FROM trans t ");
    sb.push("				INNER JOIN tenant ten WITH (NOLOCK) ON t.hPerson = ten.hMyPerson AND t.hProp = ten.hProperty");
    sb.push("			WHERE");
    sb.push("				c.HMY = t.hRetentionAcct");
    sb.push(`			AND ten.iStatus IN (${requestDto.customerStatusesWithFullLedger.value})`);
    
    if (requestDto.propertyRemotePrimaryKeys) {
      sb.push(`		AND ten.hProperty IN(${requestDto.propertyRemotePrimaryKeys})`);
    }
    
    sb.push("		)");
    return sb.join('\n');
  }

  static customerStatusesWithBalanceDueOnlySQL(requestDto) {
    const sb = [];
    sb.push("SELECT");
    sb.push("        c.hMy AS remotePrimaryKey,");
    sb.push("        LTRIM (RTRIM ((CASE ");
    sb.push("            WHEN c.sName IS NULL THEN c.sCode");
    sb.push("            WHEN c.sName = '' THEN c.sCode");
    sb.push("            ELSE c.sName");
    sb.push("        END))) +");
    sb.push("        (CASE");
    sb.push("            WHEN ISNULL (ch.hmy, 0) = 0 THEN ''");
    sb.push("            ELSE '-' + LTRIM (RTRIM (ch.sCode))");
    sb.push("        END) AS name,");
    sb.push("        c.sCode AS description,");
    sb.push("        CASE ");
    sb.push("            WHEN c.itax ='2' THEN 'Tax'");
    sb.push("            WHEN c.itax = '1' THEN  'Yes'");
    sb.push("            ELSE 'No'");
    sb.push("        END AS tax,");
    sb.push("        (a.deposit * -1) AS isDeposit,");
    sb.push("         a.hMy AS offsetAccountRemotePrimaryKey");
    sb.push("FROM chargtyp c WITH (NOLOCK)");
    sb.push("LEFT JOIN chart ch WITH (NOLOCK) ON c.hChart = ch.hmy");
    sb.push("LEFT JOIN acct a WITH (NOLOCK) ON a.hmy = c.hChargeBackAcct");
    sb.push("WHERE");
    sb.push("	c.HMY IN(");
    sb.push("		SELECT DISTINCT hRetentionAcct");
    sb.push("		FROM (");
    sb.push("			SELECT DISTINCT hMyPerson, hRetentionAcct, SUM( transaction_balance ) OVER ( PARTITION BY tt.hMyPerson ) as resident_balance");
    sb.push("			FROM (");
    sb.push("				SELECT");
    sb.push("					ten.hMyPerson,");
    sb.push("					t.hmy,");
    sb.push("					t.hRetentionAcct,");
    sb.push("					CASE t.iType");
    sb.push("						WHEN 7 THEN MAX(t.sTotalAmount) - MAX(t.sAmountPaid )");
    sb.push("						ELSE");
    sb.push("							( MAX( t.sTotalAmount ) - SUM( ISNULL( d.sAmount, 0 ) ) ) * (-1)");
    sb.push("					END AS transaction_balance");
    sb.push("				FROM");
    sb.push("					tenant ten");
    sb.push("					INNER JOIN trans t WITH (NOLOCK) ON t.hPerson = ten.hMyPerson AND t.hProp = ten.hProperty");
    sb.push("					LEFT JOIN Detail d WITH (NOLOCK) ON d.hInvOrRec = t.hMy AND d.HCHKORCHG IS NOT NULL");
    sb.push("				WHERE");
    sb.push("					t.iType IN( 6,7 )");
    sb.push(`			AND ten.iStatus IN (${requestDto.customerStatusesWithBalanceDue.value})`);
    
    if (requestDto.propertyRemotePrimaryKeys) {
      sb.push(`		AND ten.hProperty IN(${requestDto.propertyRemotePrimaryKeys})`);
    }
    
    sb.push("					AND t.sTotalAmount <> 0");
    sb.push("				GROUP BY ten.hMyPerson, t.hMy, t.hRetentionAcct, t.iType");
    sb.push("			) AS tt");
    sb.push("		) AS outer_sql");
    sb.push("		WHERE");
    sb.push("			resident_balance <> 0");
    sb.push("	)");
    return sb.join('\n');
  }

  static async getChargeCodesData(requestDto, dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for charge codes: ${dbName}`);
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      let query = '';
      
      if (!requestDto.customerStatusesWithOpenTransactions.value) {
        if (requestDto.customerStatusesWithFullLedger.value) {
          query = CGetChargeCodesHandler.customerStatusWithFullLedgerSQL(requestDto);
        }

        if (requestDto.customerStatusesWithBalanceDue.value) {
          if (query) {
            query = query + " UNION ";
          }
          query += CGetChargeCodesHandler.customerStatusesWithBalanceDueOnlySQL(requestDto);
        }
      } else {
        query = CGetChargeCodesHandler.customerFullOpenTransactionOnlySQL(requestDto);
      }

      if (query) {
        console.log("Charge codes query:", query);
        const result = await pool.request().query(query);
        return result.recordset;
      }
      
      return [];

    } catch (error) {
      console.error("Error in getChargeCodesData:", error.message);
      logError("Error in getChargeCodesData: " + error.message);
      return [];
    }
  }
}

module.exports = CGetChargeCodesHandler; 