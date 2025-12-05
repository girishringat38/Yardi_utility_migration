const { logError } = require("../../../utils/common");

class ResultStatus {
  constructor() {
    this.messages = "";
    this.successful = true;
    this.TimeTakenInSecs = "";
  }
}

class CompanyMappingData {
  constructor() {
    this.remotePrimaryKey = '';
    this.name = '';
    this.parentremotePrimaryKey = '';
    this.orderBy = '';
  }
}

class getMappingDataResult {
  constructor() {
    this.resultInfo = new ResultStatus();
    this.companyMappingData = [];
  }

  async assignCompanyMappingDataFromDataReader(objDataReader) {
    const mappingDataList = new Map();

    try {
      if (objDataReader && Array.isArray(objDataReader)) {
        objDataReader.forEach(row => {
          const newMappingData = new CompanyMappingData();

          if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
            newMappingData.remotePrimaryKey = row.remotePrimaryKey.toString();
          if (row.name !== null && row.name !== undefined)
            newMappingData.name = row.name.toString();
          if (row.parentremotePrimaryKey !== null && row.parentremotePrimaryKey !== undefined)
            newMappingData.parentremotePrimaryKey = row.parentremotePrimaryKey.toString();
          if (row.orderBy !== null && row.orderBy !== undefined)
            newMappingData.orderBy = row.orderBy.toString();

          if (!mappingDataList.has(newMappingData.remotePrimaryKey)) {
            mappingDataList.set(newMappingData.remotePrimaryKey, newMappingData);
          }
        });
      } else {
        console.error('Error: objDataReader is either undefined, null, or not an array.');
      }
    } catch (e) {
      console.error("Error in assignCompanyMappingDataFromDataReader: ", e.message);
      logError("Error in assignCompanyMappingDataFromDataReader: " + e.message);
    }

    if (mappingDataList.size > 0) {
      this.companyMappingData = Array.from(mappingDataList.values());
    }
  }

  async assignCompanyMappingDataFromDataReaderForMaintenanceStatuses(objDataReader, objDataReaderForUsedMS) {
    const mappingDataList = new Map();
    const usedStatuses = new Set();

    try {
      // First, collect used maintenance statuses
      if (objDataReaderForUsedMS && Array.isArray(objDataReaderForUsedMS)) {
        objDataReaderForUsedMS.forEach(row => {
          const statusName = row.name?.toString() || '';
          if (statusName) {
            usedStatuses.add(statusName);
          }
        });
      }

      // Then process main mapping data
      if (objDataReader && Array.isArray(objDataReader)) {
        objDataReader.forEach(row => {
          const newMappingData = new CompanyMappingData();

          if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
            newMappingData.remotePrimaryKey = row.remotePrimaryKey.toString();
          if (row.name !== null && row.name !== undefined)
            newMappingData.name = row.name.toString();
          if (row.parentremotePrimaryKey !== null && row.parentremotePrimaryKey !== undefined)
            newMappingData.parentremotePrimaryKey = row.parentremotePrimaryKey.toString();
          if (row.orderBy !== null && row.orderBy !== undefined)
            newMappingData.orderBy = row.orderBy.toString();

          // Mark as required if it's in the used statuses
          if (usedStatuses.has(newMappingData.name)) {
            newMappingData.isRequired = true;
          }

          if (!mappingDataList.has(newMappingData.remotePrimaryKey)) {
            mappingDataList.set(newMappingData.remotePrimaryKey, newMappingData);
          }
        });
      } else {
        console.error('Error: objDataReader is either undefined, null, or not an array.');
      }
    } catch (e) {
      console.error("Error in assignCompanyMappingDataFromDataReaderForMaintenanceStatuses: ", e.message);
      logError("Error in assignCompanyMappingDataFromDataReaderForMaintenanceStatuses: " + e.message);
    }

    if (mappingDataList.size > 0) {
      this.companyMappingData = Array.from(mappingDataList.values());
    }
  }

  async assignCompanyMaintenancePrioritiesFromDataReader(objDataReader, usedMaintenancePriorities) {
    const mappingDataList = new Map();

    try {
      // Convert usedMaintenancePriorities array to a Set for efficient lookup
      const usedPrioritiesSet = new Set();
      if (usedMaintenancePriorities && Array.isArray(usedMaintenancePriorities)) {
        usedMaintenancePriorities.forEach(row => {
          const priorityName = row.name?.toString() || '';
          if (priorityName) {
            usedPrioritiesSet.add(priorityName);
          }
        });
      }

      if (objDataReader && Array.isArray(objDataReader)) {
        objDataReader.forEach(row => {
          const newMappingData = new CompanyMappingData();

          if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
            newMappingData.remotePrimaryKey = row.remotePrimaryKey.toString();
          if (row.name !== null && row.name !== undefined)
            newMappingData.name = row.name.toString();
          if (row.parentremotePrimaryKey !== null && row.parentremotePrimaryKey !== undefined)
            newMappingData.parentremotePrimaryKey = row.parentremotePrimaryKey.toString();
          if (row.orderBy !== null && row.orderBy !== undefined)
            newMappingData.orderBy = row.orderBy.toString();

          // Mark as required if it's in the used priorities
          if (usedPrioritiesSet.has(newMappingData.name)) {
            newMappingData.isRequired = true;
          }

          if (!mappingDataList.has(newMappingData.remotePrimaryKey)) {
            mappingDataList.set(newMappingData.remotePrimaryKey, newMappingData);
          }
        });
      } else {
        console.error('Error: objDataReader is either undefined, null, or not an array.');
      }
    } catch (e) {
      console.error("Error in assignCompanyMaintenancePrioritiesFromDataReader: ", e.message);
      logError("Error in assignCompanyMaintenancePrioritiesFromDataReader: " + e.message);
    }

    if (mappingDataList.size > 0) {
      this.companyMappingData = Array.from(mappingDataList.values());
    }
  }
}

module.exports = {
  getMappingDataResult,
  CompanyMappingData,
  ResultStatus
};
