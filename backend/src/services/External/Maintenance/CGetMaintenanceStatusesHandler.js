const config = require("../../../../default.config");
const sql = require("mssql");
const { executeReader, logError, parseYardiUsername, createYardiDatabaseConnection } = require("../../../../../backend/src/utils/common");
const MaintenanceWsdlItems = require("../../../../../backend/src/controllers/External/Maintenance/CMaintenanceDto");

class GetMaintenanceStatusesHandler {
    // Remove the duplicate parseYardiUsername method since it's now in common.js

    static async getMaintenanceStatusesServiceHandle(requestData, dbName, dbConnectionDetails) {
        console.log("Inside the getMaintenanceStatusesService handler");
        console.log("Request data:", requestData);
        console.log("DB Name:", dbName);
        console.log("DB Connection Details:", dbConnectionDetails);
        
        let objResult = new MaintenanceWsdlItems.getMaintenanceStatusesResult();
        const startTime = Date.now();

        try {
            const maintenanceStatuses = await this.getMaintenanceStatuses(dbName, dbConnectionDetails);
            const usedMaintenanceStatuses = await this.getUsedMaintenanceStatuses(dbName, dbConnectionDetails);

            await objResult.assignCompanyMaintenanceStatusesFromDataReader(maintenanceStatuses, usedMaintenanceStatuses);

            const endTime = Date.now();

            const getMaintenanceStatusesResult = {
                resultInfo: {
                    successful: true,
                    TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
                    messages: ''
                },
                companyMaintenanceStatuses: objResult.companyMaintenanceStatuses
            };

            return getMaintenanceStatusesResult;

        } catch (e) {
            logError("Error in MaintenanceStatuses:", e.message);
            console.error("Full error:", e);
            return {
                getMaintenanceStatusesResult: {
                    resultInfo: {
                        successful: false,
                        TimeTakenInSecs: '',
                        messages: e.message
                    },
                },
                companyMaintenanceStatuses: []
            };
        }
    }

    static async getMaintenanceStatuses(dbName, dbConnectionDetails) {
        const maintenanceStatuses = [];
        try {
            console.log(`Full dbConnectionDetails:`, dbConnectionDetails);

            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            const strSql = `
                SELECT 
                    HMY AS remotePrimaryKey,
                    SDESC AS name,
                    CASE (SELECT TOP 1 iOrder FROM LOOKUP WITH (NOLOCK) WHERE SCONTROLS LIKE '%frmWO.cmbStatus%')
                        WHEN 2 THEN 'DESC'
                        WHEN 1 THEN 'ASC'
                        WHEN 0 THEN ''
                        ELSE ''
                    END AS orderBy,
                    1 AS userDefined,
                    0 AS isDefault
                FROM LOOKUP WITH (NOLOCK)
                WHERE SLISTNAME IN (
                    SELECT DISTINCT SLISTNAME
                    FROM LOOKUP WITH (NOLOCK)
                    WHERE SCONTROLS LIKE '%frmWO.cmbStatus%'
                )
                ORDER BY name
            `;
            console.log("statuses query", strSql);
            const result = await pool.request().query(strSql);
            if (result.recordset) {
                return result.recordset;
            }

            return [];

        } catch (e) {
            logError("Error in getMaintenanceStatuses:", e.message);
            throw e;
        }
    }

    static async getUsedMaintenanceStatuses(dbName, dbConnectionDetails) {
        const usedMaintenanceStatuses = new Map();
        try {
            console.log(`Connecting to database for used statuses: ${dbName}`);
            console.log(`Server: ${dbConnectionDetails.server}`);
            console.log(`Database: ${dbConnectionDetails.DBName}`);

            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            const strSql = `
                SELECT DISTINCT SSTATUS AS maintenanceStatus
                FROM MM2WO WITH (NOLOCK)
            `;
            console.log("Used statuses query", strSql);
            const result = await pool.request().query(strSql);

            if (result.recordset) {
                result.recordset.forEach(row => {
                    const maintenanceStatus = row.maintenanceStatus;
                    if (!usedMaintenanceStatuses.has(maintenanceStatus)) {
                        usedMaintenanceStatuses.set(maintenanceStatus, maintenanceStatus);
                    }
                });
            }

            return usedMaintenanceStatuses;

        } catch (e) {
            logError("Error in getUsedMaintenanceStatuses:", e.message);
            throw e;
        }
    }
}

module.exports = GetMaintenanceStatusesHandler;
