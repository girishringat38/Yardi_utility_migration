const config = require("../../../../default.config");
const sql = require("mssql");
const { executeReader, logError, parseYardiUsername, createYardiDatabaseConnection } = require("../../../../../backend/src/utils/common");
const MaintenanceWsdlItems = require("../../../../../backend/src/controllers/External/Maintenance/CMaintenanceDto");

class CGetMaintenanceRequestsHandler {
  static async getMaintenanceRequestsServicehandle(request, dbName, dbConnectionDetails) {
    const startTime = Date.now();

    try {
      const maintenanceRequestsMap = new Map();
      const resultData = await CGetMaintenanceRequestsHandler.getMaintenanceRequests(
        request.propertyRemotePrimaryKeys,
        request.openWorkOrdersOnly || false,
        request.unitRemotePrimaryKeys,
        dbName, 
        dbConnectionDetails
      );

      const handleResult = new MaintenanceWsdlItems.getMaintenanceRequestsResult();
      await handleResult.assignCompanyMaintenanceRequestsFromDataReader(resultData);
      
    if (Array.isArray(handleResult.companyMaintenanceRequests)) {
    handleResult.companyMaintenanceRequests.forEach(property => {
        if (!maintenanceRequestsMap.has(property.remotePrimaryKey)) {
            maintenanceRequestsMap.set(property.remotePrimaryKey, {
                companyMaintenanceRequests: []
            });
        }
        maintenanceRequestsMap.get(property.remotePrimaryKey).companyMaintenanceRequests.push(property);
    });
    } else {
    console.error("companyMaintenanceRequests is not an array or is undefined");
    }

    const companyPropertiesArray = Array.from(maintenanceRequestsMap.values());
    //const startTime = Date.now();
    const endTime = Date.now();

  const getMaintenanceRequestsResult = {
    resultInfo: {
        successful: true,
        TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
        messages: ''
    },
    //companyMaintenanceRequests: companyPropertiesArray
    companyMaintenanceRequests: companyPropertiesArray.flatMap(item => item.companyMaintenanceRequests)
};

   const finalResponse = {
    getMaintenanceRequestsResult
   };

   return finalResponse;

   } catch (e) {
     console.error("Error in MaintenanceRequests:", e.message);
     logError('Error in MaintenanceRequests:'+ e.message);
    return {
      getMaintenanceRequestsResult: {
        resultInfo: {
            successful: false,
            TimeTakenInSecs: '',
            messages: e.message
        }
      },
    companyMaintenanceRequests: []
   };
  }
 }

  static async getMaintenanceRequests(propertyRemotePrimaryKeys, openWorkOrdersOnly, unitRemotePrimaryKeys, dbName, dbConnectionDetails) {
    let processedUnitKeys = null;
    let propKeysStr = "";
    if (propertyRemotePrimaryKeys) {
      const propKeys = String(propertyRemotePrimaryKeys || "").split(/[, \t]+/).filter(Boolean);
      propKeysStr = propKeys.map(p => p.trim()).join(",");
    }


    // Process unit keys
    let unitKeysStr = "";
    if (unitRemotePrimaryKeys) {
      unitKeysStr = typeof unitRemotePrimaryKeys === "object" && unitRemotePrimaryKeys.value
        ? String(unitRemotePrimaryKeys.value)
        : String(unitRemotePrimaryKeys);
      unitKeysStr = unitKeysStr.replace(/'/g, "");
      const units = unitKeysStr.split(/[, \t]+/).filter(Boolean);
      // Extract only the unit ID part (after ~..~) from compound keys
      processedUnitKeys = units.map(u => {
        const trimmed = u.trim();
        if (trimmed.includes('~..~')) {
          return trimmed.split('~..~')[1]; // Get the unit ID part
        }
        return trimmed;
      }).join(",");
    }

    console.log("Debug - propertyRemotePrimaryKeys:", propertyRemotePrimaryKeys);
    console.log("Debug - propKeysStr:", propKeysStr);
    console.log("Debug - unitRemotePrimaryKeys:", unitRemotePrimaryKeys);
    console.log("Debug - processedUnitKeys:", processedUnitKeys);


    try {
      //const pool = await sql.connect(config.sqlConfig);
      console.log(`Connecting to database..............: ${dbName}`);
      console.log(`Server: ${dbConnectionDetails.server}`);
      console.log(`Database: ${dbConnectionDetails.DBName}`);
      
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      console.log("Database connection successful");
      let strSql = `
        SELECT
          CONVERT(varchar, sr.propertyId) + '~..~' + CONVERT(varchar, sr.id) + '~..~' + CONVERT(varchar, srd.id) AS remotePrimaryKey,
          srd.workOrderNumber AS workOrderNumber,
          CONVERT(VARCHAR, sr.propertyId) AS propertyRemotePrimaryKey,
          CONVERT(varchar(100), sr.propertyId) + '~..~' + CONVERT(varchar(100), srd.unitID) AS unitRemotePrimaryKey,
          CONVERT(varchar, sr.propertyId) + '~..~' + CONVERT(varchar, sr.residentHouseholdID) + '~..~' + CONVERT(varchar, l.id) + '~..~' + CONVERT(varchar, sr.residentMemberId) AS personRemotePrimaryKey,
          u.Number AS unitNumber,
          CONVERT(varchar, sr.propertyId) + '~..~' + CONVERT(varchar, l.id) AS leaseRemotePrimaryKey,
          srd.statusId AS maintenanceStatusRemotePrimaryKey,
          CASE UPPER(srd.Status)
            WHEN 'CALL' THEN 1
            WHEN 'SCHEDULED' THEN 2
            WHEN 'IN PROGRESS' THEN 3
            WHEN 'WORK COMPLETED' THEN 4
            WHEN 'CANCELED' THEN 5
            WHEN 'CANCELLED' THEN 5
            WHEN 'COMPLETED' THEN 6
            WHEN 'COMPLETE' THEN 6
            WHEN 'WEB' THEN 7
            WHEN 'OPEN' THEN 8
            WHEN 'SUSPENDED' THEN 9
            WHEN 'ON HOLD' THEN 9
            WHEN 'NEW' THEN 10
            WHEN 'WAITING FOR PARTS' THEN 4406
            WHEN 'UNABLE TO COMPLETE' THEN 4405
            WHEN 'PENDING' THEN 4404
            WHEN 'DELAYED' THEN 4403
          END AS maintenanceStatus,
          srd.Status AS maintenanceStatusText,
          srp.priorityDescription AS maintenancePriority,
          si.name AS maintenanceProblem,
          si.serviceCategoryID AS maintenanceProblemRemotePrimaryKey,
          CONVERT(VARCHAR, si.serviceCategoryID) + '~..~' + REPLACE(si.name, ' ', '') AS maintenanceProblemSubCategory,
          srd.createdDate AS datetimeSubmitted,
          sr.actualCompletionDate AS datetimeCompleted,
          sr.requestorName AS customerNameFull,
          sr.residentMemberPhone AS customerDaytimePhoneNumber,
          sr.residentMemberEmail AS customerEmailAddress,
          srd.serviceProblem AS problemDescriptionShort,
          srd.serviceProblem AS problemDescription,
          srd.IssueLocationName AS locationName,
          sr.permissionToEnterFlag AS permissionToEnter,
          sr.entryRelatedNotes AS additionalInfo,
          srd.workDoneComments AS problemResolutions,
          sr.modifiedBy AS companyEmployeeName,
          srd.serviceComments AS workHistory,
          sr.modifiedDate AS lastUpdated,
          sr.serviceRequestDate AS datetimeWoScheduled,
          sr.MakeReadyStartDate AS makeReadyStartDate,
          srd.TechnicianName AS assignedTo,
          srd.ServiceRequestNumber AS serviceRequestNumber,
          srd.actualCompleteDate,
          srd.appointmentDate,
          DATEADD(day, -1, up.ExpectedTurnDate) AS expectedTurnDate
        FROM serviceRequest sr WITH (NOLOCK)
        LEFT JOIN serviceRequestDetail srd WITH (NOLOCK)
          ON sr.ID = srd.ServiceRequestID AND sr.propertyId = srd.propertyId
        LEFT JOIN lease l WITH (NOLOCK)
          ON l.propertyId = sr.propertyId AND l.residentHouseholdId = sr.residentHouseHoldId
        LEFT JOIN serviceRequestPriority srp WITH (NOLOCK)
          ON srp.priorityDescription = srd.priority AND srp.propertyId = srd.propertyId
        LEFT JOIN serviceProblem sp WITH (NOLOCK)
          ON sp.id = srd.serviceProblemID AND sp.propertyID = srd.propertyID
        LEFT JOIN serviceItem si WITH (NOLOCK)
          ON si.id = sp.serviceItemID AND si.propertyID = sp.propertyID
        LEFT JOIN serviceCategory sc WITH (NOLOCK)
          ON sc.ID = si.ServiceCategoryID AND sc.PropertyID = si.PropertyID
        LEFT JOIN Unit u WITH (NOLOCK)
          ON u.id = srd.unitID AND u.PropertyID = srd.PropertyID
        LEFT JOIN unitProfile up WITH (NOLOCK)
          ON u.ID = up.unitID AND u.propertyId = up.propertyId
        WHERE sr.propertyID IN (${propKeysStr})`;

      if (openWorkOrdersOnly) {
        strSql += `
          AND UPPER(srd.Status) NOT IN ('CANCELLED','COMPLETE','DISPATCHED')
          AND sr.actualCompletionDate IS NULL`;
      }

      if (processedUnitKeys) {
        strSql += ` AND srd.unitID IN (${processedUnitKeys})`;
      } else {
        strSql += ` AND srd.unitID IS NULL`;
      }

      strSql += ` ORDER BY personRemotePrimaryKey;`;

      console.log("request query", strSql);
      const result = await pool.request().query(strSql);
      await executeReader(strSql);
      return result.recordset;

    } catch (error) {
      console.error("Error in getMaintenanceRequests:", error.message);
      logError("Error in getMaintenanceRequests: " + error.message);
      throw error;
    }
  }
}

module.exports = CGetMaintenanceRequestsHandler;
