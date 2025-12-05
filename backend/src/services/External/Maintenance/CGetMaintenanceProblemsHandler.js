const config = require("../../../../default.config");
const sql = require("mssql");
const { executeReader, logError, parseYardiUsername, createYardiDatabaseConnection } = require("../../../../../backend/src/utils/common");
const MaintenanceWsdlItems = require("../../../../../backend/src/controllers/External/Maintenance/CMaintenanceDto");

class CGetMaintenanceProblemsHandler {
  static async getMaintenanceProblemsServicehandle(request, dbName, dbConnectionDetails) {
    const startTime = Date.now();

    try {
      let propertyRemotePrimaryKey = null;
      if (request.propertyRemotePrimaryKeys && request.propertyRemotePrimaryKeys.Value) {
        propertyRemotePrimaryKey = request.propertyRemotePrimaryKeys.Value;
      }
      if (propertyRemotePrimaryKey === '') {
        propertyRemotePrimaryKey = null;
      }

      const usedMaintenanceProblems = await CGetMaintenanceProblemsHandler.getUsedMaintenanceProblems(
        propertyRemotePrimaryKey,
        dbName,
        dbConnectionDetails
      );

      const usedProblemSubCategories = await CGetMaintenanceProblemsHandler.getUsedProblemSubCategories(
        propertyRemotePrimaryKey,
        dbName,
        dbConnectionDetails
      );

      const maintenanceProblemsData = await CGetMaintenanceProblemsHandler.getMaintenanceProblems(
        dbName,
        dbConnectionDetails
      );

      const handleResult = new MaintenanceWsdlItems.getMaintenanceProblemsResult();
      await handleResult.assignCompanyMaintenanceProblemsFromDataReader(maintenanceProblemsData, usedMaintenanceProblems);

      if (Array.isArray(handleResult.companyMaintenanceProblems)) {
        for (const compMaintenanceProblem of handleResult.companyMaintenanceProblems) {
          await compMaintenanceProblem.assignProblemSubCategoriesFromDataReader(usedMaintenanceProblems, usedProblemSubCategories);
        }
      }

      const endTime = Date.now();

      const getMaintenanceProblemsResult = {
        resultInfo: {
          successful: true,
          TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
          messages: ''
        },
        companyMaintenanceProblems: handleResult.companyMaintenanceProblems || []
      };

      const finalResponse = {
        getMaintenanceProblemsResult
      };

      return finalResponse;

    } catch (e) {
      console.error("Error in MaintenanceProblems:", e.message);
      logError('Error in MaintenanceProblems: ' + e.message);
      return {
        getMaintenanceProblemsResult: {
          resultInfo: {
            successful: false,
            TimeTakenInSecs: '',
            messages: e.message
          },
          companyMaintenanceProblems: []
        }
      };
    }
  }

  static async getUsedProblemSubCategories(propertyRemotePrimaryKey, dbName, dbConnectionDetails) {
    const usedProblemSubCategories = new Map();
    try {
      console.log(`Connecting to database for used problem subcategories: ${dbName}`);
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      let strSql = `SELECT DISTINCT SSUBCAT FROM MM2WO WITH (NOLOCK) WHERE SSUBCAT IS NOT NULL`;
      const request = pool.request();
      if (propertyRemotePrimaryKey && propertyRemotePrimaryKey !== '') {
        strSql += ` AND HPROPERTY = ${propertyRemotePrimaryKey}`;
        request.input('propertyRemotePrimaryKey', sql.VarChar, propertyRemotePrimaryKey);
      }
      console.log("Used problem subcategories query:", strSql);
      const result = await request.query(strSql);
      if (result.recordset && Array.isArray(result.recordset)) {
        result.recordset.forEach((row, index) => {
          const subCategory = row.SSUBCAT?.toString() || '';
          if (subCategory) {
            usedProblemSubCategories.set(subCategory, true);
          }
        });
      }
      return usedProblemSubCategories;
    } catch (error) {
      console.error("Error in getUsedProblemSubCategories:", error.message);
      logError("Error in getUsedProblemSubCategories: " + error.message);
      throw error;
    }
  }

  static async getUsedMaintenanceProblems(propertyRemotePrimaryKey, dbName, dbConnectionDetails) {
    const usedMaintenanceProblems = new Map();
    try {
      console.log(`Connecting to database for used maintenance problems: ${dbName}`);
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      let strSql = `SELECT DISTINCT SCATEGORY FROM MM2WO WITH (NOLOCK) WHERE SCATEGORY IS NOT NULL`;
      const request = pool.request();
      if (propertyRemotePrimaryKey && propertyRemotePrimaryKey !== '') {
        strSql += ` AND HPROPERTY = ${propertyRemotePrimaryKey}`;
        request.input('propertyRemotePrimaryKey', sql.VarChar, propertyRemotePrimaryKey);
      }
      console.log("Used maintenance problems query:", strSql);
      const result = await request.query(strSql);
      if (result.recordset && Array.isArray(result.recordset)) {
        result.recordset.forEach((row, index) => {
          const maintenanceProblemRPK = row.SCATEGORY?.toString() || '';
          if (maintenanceProblemRPK) {
            usedMaintenanceProblems.set(maintenanceProblemRPK, true);
          }
        });
      }
      return usedMaintenanceProblems;
    } catch (error) {
      console.error("Error in getUsedMaintenanceProblems:", error.message);
      logError("Error in getUsedMaintenanceProblems: " + error.message);
      throw error;
    }
  }

  static async getMaintenanceProblems(dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for maintenance problems: ${dbName}`);
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      const strSql = `
        SELECT 
          HMY AS remotePrimaryKey,
          SDESC AS name,
          CASE (SELECT TOP 1 iOrder FROM LOOKUP with (nolock) WHERE SCONTROLS LIKE '%frmWO.cmbCategory%' OR SCONTROLS LIKE '%frmWOTmpl.cmbCategory%' )
            WHEN 2 THEN 'DESC'
            WHEN 1 THEN 'ASC'
            WHEN 0 THEN ''
            ELSE ''
          END AS orderBy
        FROM 
          LOOKUP WITH (NOLOCK) 
        WHERE 
          SLISTNAME IN ( SELECT DISTINCT SLISTNAME FROM LOOKUP with (nolock) WHERE SCONTROLS LIKE '%frmWO.cmbCategory%' OR SCONTROLS LIKE '%frmWOTmpl.cmbCategory%' )`;
      console.log("Maintenance problems query:", strSql);
      const result = await pool.request().query(strSql);
      return result.recordset;
    } catch (error) {
      console.error("Error in getMaintenanceProblems:", error.message);
      logError("Error in getMaintenanceProblems: " + error.message);
      throw error;
    }
  }
}

module.exports = CGetMaintenanceProblemsHandler; 