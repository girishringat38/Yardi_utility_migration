const config = require("../../../../default.config");
const sql = require("mssql");
const { executeReader, logError, parseYardiUsername, createYardiDatabaseConnection } = require("../../../../../backend/src/utils/common");
const MaintenanceWsdlItems = require("../../../../../backend/src/controllers/External/Maintenance/CMaintenanceDto");

class GetMaintenancePrioritiesHandler {
    // Remove the duplicate parseYardiUsername method since it's now in common.js

    static async getMaintenancePrioritiesServicehandle(dbName, dbConnectionDetails) {
        console.log("Inside the getMaintenancePrioritiesService handler");
        let objResult = new MaintenanceWsdlItems.getMaintenancePrioritiesResult();
        let MaintenancePrioritiesMap = new Map();
        const startTime = Date.now();

        try {
            const resultData = await this.getMaintenancePriorities(dbName, dbConnectionDetails);
            const usedPrioritiesMap = await this.getUsedMaintenancePriorities(dbName, dbConnectionDetails);

            await objResult.assignCompanyMaintenancePrioritiesFromDataReader(resultData, usedPrioritiesMap);

            if (Array.isArray(objResult.companyMaintenancePriorities)) {
            objResult.companyMaintenancePriorities.forEach(property => {
            if (!MaintenancePrioritiesMap.has(property.remotePrimaryKey)) {
                MaintenancePrioritiesMap.set(property.remotePrimaryKey, {
                    companyMaintenancePriority: []
                });
            }
            MaintenancePrioritiesMap.get(property.remotePrimaryKey).companyMaintenancePriority.push(property);
        });
    } else {
        console.error("companyMaintenancePriorities is not an array or is undefined");
    }

    const companyPropertiesArray = Array.from(MaintenancePrioritiesMap.values());
    const startTime = Date.now();
    const endTime = Date.now();

    const getMaintenancePrioritiesResult = {
        resultInfo: {
            successful: true,
            TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
            messages: ''
        },
        companyMaintenancePriorities: companyPropertiesArray
    };

    const finalResponse = {
      getMaintenancePrioritiesResult
    };

    return finalResponse;

} catch (e) {
    console.error("Error in MaintenancePriorities:", e.message); 
    return {
        getPropertiesServiceResult: {
            resultInfo: {
                successful: false,
                TimeTakenInSecs: '',
                messages: e.message 
            }
        },
        companyProperties: []
    };
}
}
    static async getMaintenancePriorities(dbName, dbConnectionDetails) {
        try {
            
            console.log(`Connecting to database..............: ${dbName}`);
            console.log(`Server: ${dbConnectionDetails.server}`);
            console.log(`Database: ${dbConnectionDetails.DBName}`);
            
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            console.log("Database connection successful");
            
            const strSql = `
                SELECT 
                    HMY AS remotePrimaryKey,
                    SDESC AS name,
                    CASE (SELECT TOP 1 iOrder FROM LOOKUP WITH (NOLOCK) WHERE SCONTROLS LIKE '%frmWO.cmbPriority%')
                        WHEN 2 THEN 'DESC'
                        WHEN 1 THEN 'ASC'
                        WHEN 0 THEN ''
                        ELSE ''
                    END AS orderBy
                FROM 
                    LOOKUP WITH (NOLOCK)
                WHERE 
                    SLISTNAME IN (
                        SELECT DISTINCT SLISTNAME 
                        FROM LOOKUP WITH (NOLOCK) 
                        WHERE SCONTROLS LIKE '%frmWO.cmbPriority%'
                    )
            `;
            console.log("strSQL", strSql);
            console.log("Executing query...");
            const result = await pool.request().query(strSql);
            console.log("Query executed successfully");
            return result.recordset || [];
        } catch (e) {
            logError("Error in getMaintenancePriorities:", e.message);
            console.error("Full error:", e);
            throw e;
        }
    }

    static async getUsedMaintenancePriorities(dbName, dbConnectionDetails) {
        const usedPriorities = new Map();
        try {
            console.log(`Connecting to database//////////////////: ${dbName}`);
            console.log(`Server: ${dbConnectionDetails.server}`);
            console.log(`Database: ${dbConnectionDetails.DBName}`);
            
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            console.log("Database connection successful for used priorities");
            
            const strSql = `
                SELECT DISTINCT SPRIORITY AS maintenancePriority
                FROM MM2WO WITH (NOLOCK)
            `;
            console.log("strSQL", strSql);
            console.log("Executing used priorities query...");
            const result = await pool.request().query(strSql);
            console.log("Used priorities query executed successfully");
            
            if (result.recordset) {
                result.recordset.forEach(row => {
                    const priority = row.maintenancePriority;
                    if (!usedPriorities.has(priority)) {
                        usedPriorities.set(priority, priority);
                    }
                });
            }

            return usedPriorities;
        } catch (e) {
            logError("Error in getUsedMaintenancePriorities:", e.message);
            throw e;
        }
    }
}

module.exports = GetMaintenancePrioritiesHandler;

