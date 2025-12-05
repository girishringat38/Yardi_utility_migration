const { cleanInput, formatDate } = require("../../../utils/common");

class ResultStatus {
    constructor() {
      this.successful = false;
      this.TimeTakenInSecs = '';
      this.messages = '';
    }
  }

class CompanyMaintenancePriority {
    constructor(remotePrimaryKey = '', name = '', orderBy = '') {
      this.remotePrimaryKey = remotePrimaryKey;
      this.name = name;
      this.orderBy = orderBy;
      this.isRequired = false;
    }
  }
    
class getMaintenancePrioritiesResult {
    constructor() {
      this.resultInfo = new ResultStatus();
      this.companyMaintenancePriorities = [];
    }
  
    async assignCompanyMaintenancePrioritiesFromDataReader(objDataReader, usedMaintenancePriorities) {
      const priorityList = new Map();
  
      try {
        if (objDataReader && Array.isArray(objDataReader)) {
          objDataReader.forEach(row => {
            const newPriority = new CompanyMaintenancePriority();
  
            if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
              newPriority.remotePrimaryKey = row.remotePrimaryKey.toString();
            }
  
            if (row.name !== null && row.name !== undefined) {
              newPriority.name = row.name.toString();
            }
  
            if (row.orderBy !== null && row.orderBy !== undefined) {
              newPriority.orderBy = row.orderBy.toString();
            }

            if (usedMaintenancePriorities && usedMaintenancePriorities.has(newPriority.name)) {
              newPriority.isRequired = true;
            }
  
            if (priorityList.has(newPriority.remotePrimaryKey)) {
              const existingPriority = priorityList.get(newPriority.remotePrimaryKey);
              if (
                existingPriority.remotePrimaryKey === newPriority.remotePrimaryKey &&
                existingPriority.name !== newPriority.name
              ) {
                newPriority.remotePrimaryKey += "~..~" + newPriority.name;
                if (!priorityList.has(newPriority.remotePrimaryKey)) {
                  priorityList.set(newPriority.remotePrimaryKey, newPriority);
                }
              }
            } else {
              priorityList.set(newPriority.remotePrimaryKey, newPriority);
            }
          });
        } else {
          console.error('Error: objDataReader is either undefined, null, or not an array.');
        }
      } catch (e) {
        console.error("Error in assignCompanyMaintenancePrioritiesFromDataReader: ", e.message);
      }
  
      if (priorityList.size > 0) {
        this.companyMaintenancePriorities = Array.from(priorityList.values());
      }
    }
  }

  class CompanyMaintenanceRequest {
    constructor() {
      this.remotePrimaryKey = '';
      this.workOrderNumber = '';
      this.propertyRemotePrimaryKey = '';
      this.unitRemotePrimaryKey = '';
      this.leaseRemotePrimaryKey = '';
      this.maintenanceStatusRemotePrimaryKey = '';
      this.maintenanceStatus = '';
      this.maintenanceProblem = '';
      this.maintenancePriorityRemotePrimaryKey = '';
      this.maintenanceProblemRemotePrimaryKey = '';
      this.maintenanceProblemSubCategoryRemotePrimaryKey = '';
      this.datetimeSubmitted = '';
      this.datetimeCompleted = '';
      this.customerNameFull = '';
      this.customerDaytimePhoneNumber = '';
      this.customerEmailAddress = '';
      this.problemDescriptionShort = '';
      this.problemDescription = '';
      this.locationName = '';
      this.permissionToEnter = '';
      this.additionalInfo = '';
      this.problemResolutions = '';
      this.companyEmployeeName = '';
      this.workHistory = '';
      this.lastUpdated = '';
      this.datetimeWoScheduled = '';
      this.makeReadyStartDate = '';
      this.customerNameFirst = '';
      this.customerNameLast = '';
      this.unitNumber = '';
      this.assignedTo = '';
      this.serviceRequestNumber = '';
      this.appointmentDate = '';
      this.actualCompleteDate = '';
      this.expectedTurnDate = '';
    }
  
    removeInvalidCharacter() {
      const cleanFields = [
        'remotePrimaryKey', 'workOrderNumber', 'propertyRemotePrimaryKey', 'unitRemotePrimaryKey', 'leaseRemotePrimaryKey',
        'maintenanceStatusRemotePrimaryKey', 'maintenanceStatus', 'maintenancePriorityRemotePrimaryKey',
        'maintenanceProblemRemotePrimaryKey', 'maintenanceProblemSubCategoryRemotePrimaryKey', 'datetimeSubmitted',
        'datetimeCompleted', 'customerNameFull', 'customerDaytimePhoneNumber', 'customerEmailAddress',
        'problemDescriptionShort', 'problemDescription', 'locationName', 'permissionToEnter',
        'additionalInfo', 'problemResolutions', 'companyEmployeeName', 'workHistory', 'lastUpdated',
        'datetimeWoScheduled', 'makeReadyStartDate', 'customerNameFirst', 'customerNameLast', 'unitNumber',
        'maintenanceProblem', 'assignedTo', 'serviceRequestNumber', 'appointmentDate', 'actualCompleteDate', 'expectedTurnDate'
      ];
  
      for (const field of cleanFields) {
        if (this[field] !== undefined && this[field] !== null) {
          this[field] = cleanInput(this[field]);
        }
      }
    }
  }
  
  class getMaintenanceRequestsCriteria {
    constructor(authInfo, propertyRemotePrimaryKeys, openWorkOrdersOnly, unitRemotePrimaryKeys) {
      this.authInfo = authInfo;
      this.propertyRemotePrimaryKeys = propertyRemotePrimaryKeys;
      this.openWorkOrdersOnly = openWorkOrdersOnly;
      this.unitRemotePrimaryKeys = unitRemotePrimaryKeys;
    }
  }
  
  class getMaintenanceRequestsResult {
    constructor() {
      this.resultInfo = new ResultStatus();
      this.companyMaintenanceRequests = [];
    }
  
    removeInvalidCharacter() {
      if (this.companyMaintenanceRequests && this.companyMaintenanceRequests.length > 0) {
        this.companyMaintenanceRequests.forEach(request => request.removeInvalidCharacter());
      }
    }
  
    async assignCompanyMaintenanceRequestsFromDataReader(objDataReader) {
      const requestsList = new Map();
    
      try {
        if (objDataReader && Array.isArray(objDataReader)) {
          objDataReader.forEach(row => {
            const newRequest = new CompanyMaintenanceRequest();
    
            if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
              newRequest.remotePrimaryKey = row.remotePrimaryKey.toString();
            if (row.workOrderNumber !== null && row.workOrderNumber !== undefined)
              newRequest.workOrderNumber = row.workOrderNumber.toString();
            if (row.propertyRemotePrimaryKey !== null && row.propertyRemotePrimaryKey !== undefined)
              newRequest.propertyRemotePrimaryKey = row.propertyRemotePrimaryKey.toString();
            if (row.unitRemotePrimaryKey !== null && row.unitRemotePrimaryKey !== undefined)
              newRequest.unitRemotePrimaryKey = row.unitRemotePrimaryKey.toString();
            if (row.leaseRemotePrimaryKey !== null && row.leaseRemotePrimaryKey !== undefined)
              newRequest.leaseRemotePrimaryKey = row.leaseRemotePrimaryKey.toString();
            if (row.maintenanceStatusRemotePrimaryKey !== null && row.maintenanceStatusRemotePrimaryKey !== undefined)
              newRequest.maintenanceStatusRemotePrimaryKey = row.maintenanceStatusRemotePrimaryKey.toString();
            if (row.maintenanceStatus !== null && row.maintenanceStatus !== undefined)
              newRequest.maintenanceStatus = row.maintenanceStatus.toString();
            if (row.maintenanceProblem !== null && row.maintenanceProblem !== undefined)
              newRequest.maintenanceProblem = row.maintenanceProblem.toString();
            if (row.maintenancePriorityRemotePrimaryKey !== null && row.maintenancePriorityRemotePrimaryKey !== undefined)
              newRequest.maintenancePriorityRemotePrimaryKey = row.maintenancePriorityRemotePrimaryKey.toString();
            if (row.maintenanceProblemRemotePrimaryKey !== null && row.maintenanceProblemRemotePrimaryKey !== undefined)
              newRequest.maintenanceProblemRemotePrimaryKey = row.maintenanceProblemRemotePrimaryKey.toString();
            if (row.maintenanceProblemSubCategoryRemotePrimaryKey !== null && row.maintenanceProblemSubCategoryRemotePrimaryKey !== undefined)
              newRequest.maintenanceProblemSubCategoryRemotePrimaryKey = row.maintenanceProblemSubCategoryRemotePrimaryKey.toString();
    
            if (row.datetimeSubmitted !== null && row.datetimeSubmitted !== undefined) {
              newRequest.datetimeSubmitted = formatDate(row.datetimeSubmitted);
            }
    
            if (row.datetimeCompleted !== null && row.datetimeCompleted !== undefined) {
              newRequest.datetimeCompleted = formatDate(row.datetimeCompleted);
            }
    
            if (row.customerNameFull !== null && row.customerNameFull !== undefined) {
              newRequest.customerNameFull = row.customerNameFull.toString();
              const nameParts = newRequest.customerNameFull.split(' ');
              if (nameParts.length > 0) {
                newRequest.customerNameFirst = nameParts.slice(0, -1).join(' ');
                newRequest.customerNameLast = nameParts[nameParts.length - 1];
              }
            }
    
            if (row.customerDaytimePhoneNumber !== null && row.customerDaytimePhoneNumber !== undefined)
              newRequest.customerDaytimePhoneNumber = row.customerDaytimePhoneNumber.toString();
            if (row.customerEmailAddress !== null && row.customerEmailAddress !== undefined)
              newRequest.customerEmailAddress = row.customerEmailAddress.toString();
            if (row.problemDescriptionShort !== null && row.problemDescriptionShort !== undefined)
              newRequest.problemDescriptionShort = row.problemDescriptionShort.toString();
            if (row.problemDescription !== null && row.problemDescription !== undefined)
              newRequest.problemDescription = row.problemDescription.toString();
            if (row.locationName !== null && row.locationName !== undefined)
              newRequest.locationName = row.locationName.toString();
            if (row.permissionToEnter !== null && row.permissionToEnter !== undefined)
              newRequest.permissionToEnter = row.permissionToEnter.toString();
            if (row.additionalInfo !== null && row.additionalInfo !== undefined)
              newRequest.additionalInfo = row.additionalInfo.toString();
            if (row.problemResolutions !== null && row.problemResolutions !== undefined)
              newRequest.problemResolutions = row.problemResolutions.toString();
            if (row.companyEmployeeName !== null && row.companyEmployeeName !== undefined)
              newRequest.companyEmployeeName = row.companyEmployeeName.toString();
            if (row.workHistory !== null && row.workHistory !== undefined)
              newRequest.workHistory = row.workHistory.toString();
    
            if (row.lastUpdated !== null && row.lastUpdated !== undefined) {
              newRequest.lastUpdated = formatDate(row.lastUpdated);
            }
    
            if (row.datetimeWoScheduled !== null && row.datetimeWoScheduled !== undefined) {
              newRequest.datetimeWoScheduled = formatDate(row.datetimeWoScheduled);
            }
    
            if (row.makeReadyStartDate !== null && row.makeReadyStartDate !== undefined) {
              newRequest.makeReadyStartDate = formatDate(row.makeReadyStartDate);
            }
    
            if (row.customerNameFirst !== null && row.customerNameFirst !== undefined)
              newRequest.customerNameFirst = row.customerNameFirst.toString();
            if (row.customerNameLast !== null && row.customerNameLast !== undefined)
              newRequest.customerNameLast = row.customerNameLast.toString();
            if (row.unitNumber !== null && row.unitNumber !== undefined)
              newRequest.unitNumber = row.unitNumber.toString();
            if (row.assignedTo !== null && row.assignedTo !== undefined)
              newRequest.assignedTo = row.assignedTo.toString();
            if (row.serviceRequestNumber !== null && row.serviceRequestNumber !== undefined)
              newRequest.serviceRequestNumber = row.serviceRequestNumber.toString();
            if (row.appointmentDate !== null && row.appointmentDate !== undefined)
              newRequest.appointmentDate = row.appointmentDate.toString();
    
            if (row.actualCompleteDate !== null && row.actualCompleteDate !== undefined) {
              newRequest.actualCompleteDate = formatDate(row.actualCompleteDate);
            }
    
            if (row.expectedTurnDate !== null && row.expectedTurnDate !== undefined)
              newRequest.expectedTurnDate = formatDate(row.expectedTurnDate);
    
            if (row.maintenanceProblemSubCategory !== null && row.maintenanceProblemSubCategory !== undefined) {
              newRequest.maintenanceProblemSubCategoryRemotePrimaryKey = row.maintenanceProblemSubCategory.toString();
              newRequest.maintenancePriorityRemotePrimaryKey = row.maintenanceProblemSubCategory.toString();
            }
    
            if (row.maintenancePriority !== null && row.maintenancePriority !== undefined) {
              newRequest.maintenancePriorityRemotePrimaryKey = row.maintenancePriority.toString();
            }
    
            if (!requestsList.has(newRequest.remotePrimaryKey)) {
              requestsList.set(newRequest.remotePrimaryKey, newRequest);
            }
          });
        } else {
          console.error('Error: objDataReader is either undefined, null, or not an array.');
        }
      } catch (e) {
        console.error("Error in assignCompanyMaintenanceRequestsFromDataReader: ", e.message);
      }
    
      if (requestsList.size > 0) {
        this.companyMaintenanceRequests = Array.from(requestsList.values());
      }
    }    
  }

  class CompanyMaintenanceStatus {
    constructor() {
      this.remotePrimaryKey = '';
      this.name = '';
      this.orderBy = '';
      this.userDefined = '';
      this.isDefault = '';
      this.isRequired = false;
    }
  }
  
  class getMaintenanceStatusesResult {
    constructor() {
      this.resultInfo = new ResultStatus();
      this.companyMaintenanceStatuses = [];
    }
  
    removeInvalidCharacter() {
      if (this.companyMaintenanceStatuses && this.companyMaintenanceStatuses.length > 0) {
        this.companyMaintenanceStatuses.forEach(status => {
          if (status.name) status.name = cleanInput(status.name);
        });
      }
    }
  
    async assignCompanyMaintenanceStatusesFromDataReader(objDataReader, usedMaintenanceStatuses) {
      const statusesList = new Map();
      
      try {
        // First, add default statuses
        const defaultStatuses = [
          { remotePrimaryKey: "default_call", name: "Call", isDefault: "1" },
          { remotePrimaryKey: "default_scheduled", name: "Scheduled", isDefault: "0" },
          { remotePrimaryKey: "default_in_progress", name: "In Progress", isDefault: "0" },
          { remotePrimaryKey: "default_work_completed", name: "Work Completed", isDefault: "0" },
          { remotePrimaryKey: "default_canceled", name: "Canceled", isDefault: "0" }
        ];

        defaultStatuses.forEach(statusData => {
          const status = new CompanyMaintenanceStatus();
          status.remotePrimaryKey = statusData.remotePrimaryKey;
          status.name = statusData.name;
          status.isDefault = statusData.isDefault;
          status.orderBy = '';
          status.userDefined = '0';
          if (usedMaintenanceStatuses && usedMaintenanceStatuses.has(status.name)) {
            status.isRequired = true;
          }
          statusesList.set(status.remotePrimaryKey, status);
        });

        // Then process database results
        if (objDataReader && Array.isArray(objDataReader)) {
          objDataReader.forEach(row => {
            const newStatus = new CompanyMaintenanceStatus();

            // Assign values
            if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
              newStatus.remotePrimaryKey = row.remotePrimaryKey.toString();
            if (row.name !== null && row.name !== undefined)
              newStatus.name = row.name.toString();
            if (row.orderBy !== null && row.orderBy !== undefined)
              newStatus.orderBy = row.orderBy.toString();
            if (row.userDefined !== null && row.userDefined !== undefined)
              newStatus.userDefined = row.userDefined.toString();
            if (row.isDefault !== null && row.isDefault !== undefined)
              newStatus.isDefault = row.isDefault.toString();

            if (usedMaintenanceStatuses && usedMaintenanceStatuses.has(newStatus.name)) {
              newStatus.isRequired = true;
            }

            // Only add if not already present (database results take precedence)
            if (!statusesList.has(newStatus.remotePrimaryKey)) {
              statusesList.set(newStatus.remotePrimaryKey, newStatus);
            }
          });
        }
      } catch (e) {
        console.error("Error in assignCompanyMaintenanceStatusesFromDataReader: ", e.message);
      }

      if (statusesList.size > 0) {
        this.companyMaintenanceStatuses = Array.from(statusesList.values());
      }
    }
  }
  
  class CompanyMaintenanceProblem {
    constructor() {
      this.remotePrimaryKey = '';
      this.name = '';
      this.orderBy = '';
      this.isRequired = false;
      this.companyMaintenanceProblemSubCategories = [];
    }
  
    async assignProblemSubCategoriesFromDataReader(objDataReader, usedProblemSubCategories = null) {
      const problemSubCategoryList = new Map();

      try {
        if (objDataReader && Array.isArray(objDataReader)) {
          objDataReader.forEach(row => {
            const newSubCategory = new CompanyMaintenanceProblemSubCategory();

            if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
              newSubCategory.remotePrimaryKey = `${this.remotePrimaryKey}~..~${row.remotePrimaryKey}`;
            if (row.name !== null && row.name !== undefined)
              newSubCategory.name = row.name.toString();

            // If usedProblemSubCategories contains this remotePrimaryKey, mark it as required
            if (usedProblemSubCategories && usedProblemSubCategories.has(row.remotePrimaryKey?.toString())) {
              newSubCategory.isRequired = true;
            }

            problemSubCategoryList.set(newSubCategory.remotePrimaryKey, newSubCategory);
          });
        }
      } catch (e) {
        console.error("Error in assignProblemSubCategoriesFromDataReader: ", e.message);
      }

      if (problemSubCategoryList.size > 0) {
        this.companyMaintenanceProblemSubCategories = Array.from(problemSubCategoryList.values());
      }
    }
  }
  
  class CompanyMaintenanceProblemSubCategory {
    constructor() {
      this.remotePrimaryKey = '';
      this.name = '';
      this.isRequired = false;
    }
  }
  
  class getMaintenanceProblemsResult {
    constructor() {
      this.resultInfo = new ResultStatus();
      this.companyMaintenanceProblems = [];
    }
  
    async assignCompanyMaintenanceProblemsFromDataReader(objDataReader, usedMaintenanceProblems) {
      const problemsList = new Map();
  
      try {
        if (objDataReader && Array.isArray(objDataReader)) {
          objDataReader.forEach(row => {
            const newProblem = new CompanyMaintenanceProblem();

            if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
              newProblem.remotePrimaryKey = row.remotePrimaryKey.toString();
            if (row.name !== null && row.name !== undefined)
              newProblem.name = row.name.toString();
  
            // Check if the problem is required based on usedMaintenanceProblems
            if (usedMaintenanceProblems && usedMaintenanceProblems.has(newProblem.name)) {
              newProblem.isRequired = true;
            }
  
            problemsList.set(newProblem.remotePrimaryKey, newProblem);
          });
        }
      } catch (e) {
        console.error("Error in assignCompanyMaintenanceProblemsFromDataReader: ", e.message);
      }
  
      if (problemsList.size > 0) {
        this.companyMaintenanceProblems = Array.from(problemsList.values());
      }
    }
  }
   
  module.exports = {
    getMaintenancePrioritiesResult,
    getMaintenanceRequestsResult,
    getMaintenanceRequestsCriteria,
    getMaintenanceStatusesResult,
    getMaintenanceProblemsResult
  };