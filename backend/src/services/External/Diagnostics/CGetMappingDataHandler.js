const config = require("../../../../default.config");
const sql = require("mssql");
const { executeReader, logError, createYardiDatabaseConnection } = require("../../../../../backend/src/utils/common");
const DiagnosticsWsdlItems = require("../../../../../backend/src/controllers/External/Diagnostics/DiagnosticsDto");

class CGetMappingDataHandler {
  static async getMappingDataServicehandle(request, dbName, dbConnectionDetails) {
    const startTime = Date.now();

    try {
      if (!request.entityname || request.entityname.trim() === '') {
        throw new Error("entityname can not be null or empty.");
      }
      let propertyRemotePrimaryKey = null;
      if (request.propertyRemotePrimaryKey) {
        propertyRemotePrimaryKey = request.propertyRemotePrimaryKey.replace(/'/g, '');
        if (propertyRemotePrimaryKey === '') {
          propertyRemotePrimaryKey = null;
        }
      }

      const handleResult = await CGetMappingDataHandler.getMappingData(
        request.entityname.trim().replace(/'/g, ''),
        propertyRemotePrimaryKey,
        dbName,
        dbConnectionDetails
      );

      const endTime = Date.now();

      const getMappingDataResult = {
        resultInfo: {
          successful: true,
          TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
          messages: ''
        },
        companyMappingData: handleResult.companyMappingData || []
      };

      const finalResponse = {
        getMappingDataResult
      };

      return finalResponse;

    } catch (error) {
      console.error("Error in getMappingDataServicehandle:", error.message);
      logError("Error in getMappingDataServicehandle: " + error.message);
      
      const endTime = Date.now();
      return {
        getMappingDataResult: {
          resultInfo: {
            successful: false,
            TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
            messages: error.message
          },
          companyMappingData: []
        }
      };
    }
  }

  static async getMappingData(entityname, propertyRemotePrimaryKey, dbName, dbConnectionDetails) {
    try {
      const handleResult = new DiagnosticsWsdlItems.getMappingDataResult();

      switch (entityname.toLowerCase()) {
        case "maintenance_problems":
          const maintenanceProblemsData = await CGetMappingDataHandler.getMaintenanceProblems(propertyRemotePrimaryKey, dbName, dbConnectionDetails);
          await handleResult.assignCompanyMappingDataFromDataReader(maintenanceProblemsData);
          break;

        case "insurance_statuses":
          handleResult.resultInfo.messages = "Insurance Status Does Not Exist For Yardi";
          break;

        case "maintenance_locations":
          handleResult.resultInfo.messages = "Maintenance Location Does Not Exist For Yardi";
          break;

        case "maintenance_statuses":
          const maintenanceStatusesData = await CGetMappingDataHandler.getMaintenanceStatuses(propertyRemotePrimaryKey, dbName, dbConnectionDetails);
          const usedMaintenanceStatusesData = await CGetMappingDataHandler.getUsedMaintenanceStatuses(dbName, dbConnectionDetails);
          await handleResult.assignCompanyMappingDataFromDataReaderForMaintenanceStatuses(maintenanceStatusesData, usedMaintenanceStatusesData);
          break;

        case "maintenance_priorities":
          const maintenancePrioritiesData = await CGetMappingDataHandler.getMaintenancePriorities(propertyRemotePrimaryKey, dbName, dbConnectionDetails);
          const usedMaintenancePrioritiesData = await CGetMappingDataHandler.getUsedMaintenancePriorities(dbName, dbConnectionDetails);
          await handleResult.assignCompanyMaintenancePrioritiesFromDataReader(maintenancePrioritiesData, usedMaintenancePrioritiesData);
          break;

        case "occupany_type":
          const occupantRelationshipData = await CGetMappingDataHandler.getOccupantRelationship(propertyRemotePrimaryKey, dbName, dbConnectionDetails);
          await handleResult.assignCompanyMappingDataFromDataReader(occupantRelationshipData);
          break;

        default:
          throw new Error(`Unknown entity name: ${entityname}`);
      }

      return handleResult;

    } catch (error) {
      console.error("Error in getMappingData:", error.message);
      logError("Error in getMappingData: " + error.message);
      throw error;
    }
  }

  static async getMaintenanceProblems(propertyRemotePrimaryKey, dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for maintenance problems: ${dbName}`);
      
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const strSql = `
        select
          HMY as remotePrimaryKey,
          SDESC as name,
          null as parentremotePrimaryKey,
          case
            (
            select
              TOP 1 iOrder
            from
              LOOKUP with (nolock)
            where
              SCONTROLS like '%frmWO.cmbCategory%'
              or SCONTROLS like '%frmWOTmpl.cmbCategory%' )
            when 2 then 'DESC'
            when 1 then 'ASC'
            when 0 then ''
            else '' end as orderBy
        into
          #temp
        from
          LOOKUP with (NOLOCK)
        where
          SLISTNAME in (
          select
            distinct SLISTNAME
          from
            LOOKUP with (nolock)
          where
            SCONTROLS like '%frmWO.cmbCategory%'
            or SCONTROLS like '%frmWOTmpl.cmbCategory%')
        select
          Convert(varchar,remotePrimaryKey) As remotePrimaryKey,
          name,
          parentremotePrimaryKey
        from
          #temp

        union

        select
          Convert(varchar, #temp.remotePrimaryKey) + '~..~' + Convert(varchar,HMY) as remotePrimaryKey,
          SDESC as name,
          #temp.remotePrimaryKey as parentremotePrimaryKey
        from
          lookup as l
        join #temp on
          Substring(l.slistname, CHARINDEX('.', l.slistname)+1,len(l.slistname)) = #temp.name`;

      console.log("Maintenance problems query:", strSql);
      const result = await pool.request().query(strSql);
      return result.recordset;

    } catch (error) {
      console.error("Error in getMaintenanceProblems:", error.message);
      logError("Error in getMaintenanceProblems: " + error.message);
      throw error;
    }
  }

  static async getMaintenanceStatuses(propertyRemotePrimaryKey, dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for maintenance statuses: ${dbName}`);
      
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const strSql = `
        SELECT 
          HMY AS remotePrimaryKey,
          SDESC AS name,
          '' as parentremotePrimaryKey
        FROM LOOKUP WITH (NOLOCK) 
        WHERE SLISTNAME IN ( 
          SELECT DISTINCT SLISTNAME
          FROM LOOKUP WITH (NOLOCK) 
          WHERE SCONTROLS LIKE '%frmWO.cmbStatus%' 
        )`;

      console.log("Maintenance statuses query:", strSql);
      const result = await pool.request().query(strSql);
      return result.recordset;

    } catch (error) {
      console.error("Error in getMaintenanceStatuses:", error.message);
      logError("Error in getMaintenanceStatuses: " + error.message);
      throw error;
    }
  }

  static async getUsedMaintenanceStatuses(dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for used maintenance statuses: ${dbName}`);
      
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const strSql = `select DISTINCT SSTATUS AS name from mm2wo WITH (NOLOCK)`;

      console.log("Used maintenance statuses query:", strSql);
      const result = await pool.request().query(strSql);
      return result.recordset;

    } catch (error) {
      console.error("Error in getUsedMaintenanceStatuses:", error.message);
      logError("Error in getUsedMaintenanceStatuses: " + error.message);
      throw error;
    }
  }

  static async getMaintenancePriorities(propertyRemotePrimaryKey, dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for maintenance priorities: ${dbName}`);
      
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const strSql = `
        SELECT 
          HMY AS remotePrimaryKey,
          SDESC AS name,
          '' AS parentremotePrimaryKey
        FROM 
          LOOKUP WITH (NOLOCK) 
        WHERE 
          SLISTNAME IN (
            SELECT DISTINCT SLISTNAME 
            FROM LOOKUP with (nolock) 
            WHERE SCONTROLS LIKE '%frmWO.cmbPriority%'
          )`;

      console.log("Maintenance priorities query:", strSql);
      const result = await pool.request().query(strSql);
      return result.recordset;

    } catch (error) {
      console.error("Error in getMaintenancePriorities:", error.message);
      logError("Error in getMaintenancePriorities: " + error.message);
      throw error;
    }
  }

  static async getUsedMaintenancePriorities(dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for used maintenance priorities: ${dbName}`);
      
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const strSql = `
        SELECT
          DISTINCT SPRIORITY as name
        FROM 
          MM2WO WITH (NOLOCK)`;

      console.log("Used maintenance priorities query:", strSql);
      const result = await pool.request().query(strSql);
      return result.recordset;

    } catch (error) {
      console.error("Error in getUsedMaintenancePriorities:", error.message);
      logError("Error in getUsedMaintenancePriorities: " + error.message);
      throw error;
    }
  }

  static async getOccupantRelationship(propertyRemotePrimaryKey, dbName, dbConnectionDetails) {
    try {
      console.log(`Connecting to database for occupant relationship: ${dbName}`);
      
      const pool = await createYardiDatabaseConnection(dbConnectionDetails);
      
      const strSql = `
        select Distinct
          SRELATIONSHIP AS remotePrimaryKey,
          SRELATIONSHIP AS name,
          '' as parentremotePrimaryKey
        from room WITH (NOLOCK) 
        where SRELATIONSHIP is not null and SRELATIONSHIP <> '' 
        union
        select distinct
          SRELATIONSHIP AS remotePrimaryKey,
          SRELATIONSHIP AS name,
          '' as parentremotePrimaryKey
        from PROSPECT WITH (NOLOCK) 
        where SRELATIONSHIP is not null and SRELATIONSHIP <> ''
        union
        select distinct
          DEPRELATION AS remotePrimaryKey,
          DEPRELATION AS name,
          '' as parentremotePrimaryKey
        from LEASEBUT_DEP WITH (NOLOCK)
        where DEPRELATION is not null`;

      console.log("Occupant relationship query:", strSql);
      const result = await pool.request().query(strSql);
      return result.recordset;

    } catch (error) {
      console.error("Error in getOccupantRelationship:", error.message);
      logError("Error in getOccupantRelationship: " + error.message);
      throw error;
    }
  }
}

module.exports = CGetMappingDataHandler;
