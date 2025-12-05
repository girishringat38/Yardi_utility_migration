const fs = require('fs');
const path = require('path');

class SaveConfigServices{
  static getSaveConfigsDetails(data) {
      return new Promise((resolve, reject) => {
        const { AllowUpdates,
          RequireSSL,
          UseCustomWSDL,
          EnableDiagnosticsWebService,
          DisableCustomerWebService,
          DisableMaintenanceWebService,
          DisablePaymentsWebService,
          DisablePropertyWebService,
          EnableSqlQueryLogging,
          EnableSelectLogging,
          EnableInsertLogging,
          EnableUpdateLogging,
          EnableDeleteLogging,
          EnableRequestLogging,
          YardiTrackSqlLogging,
          ExecuteBetaChanges,
          NoOfDaysForUtilityCleanup,
          YardiUserName,
          ConsiderTimestampInDifferentialPull,
          CreateZipFileForLogger,
          UseSqliteForLogging,
          DontCreateApplicationShowEvent,
          DobCustomTableNameColumn,
          ScreeningReportType,
          CustomTenantVehicleTableName,
          GuestCardContactType,
          CustomPetTableName,
          CustomInsuranceTableName,
          DontGetUsersByLoadingPropertyLists,
          IgnoreCaseForCompanyUsers,
          DoNotOverrideKnownLeadSource,
          RetrieveHistoricalLeaseCharges,
          SetApplicantAddressFromUnit,
          UseQuotedRentForLeaseRent,
          RetrieveDeniedCancelledApplicantStatus,
          EnsureAgentIsSameAsShowAndSubmitApp,
          IgnoreLeaseDocuments,
          UseRoomTableForPhoneNumber,
          UpdateLeaseStartEndDatesForRenewals,
          DefaultResultCodeForEmailContactType,
          DefaultResultCodeForCallContactType,
          DefaultResultCodeForWalkInContactType,
          DefaultResultCodeForShowContactType,
          DefaultResultCodeForOtherContactType,
          RetrieveResidentNamesWithoutSpecialCharacters,
          DontStoreUnitInfoForGuestCards,
          UseMoveOutDateForRoommates,
          FilterOutInvalidASCIICharactersInCustomersCall,
          CustomGenderField,
          CustomMaritalStatusField,
          CustomIncomeTable,
          DoNotUseFollowUpTypeEvents,
          DefaultVendorOnlineWorkOrders,
          DontSetTenantRPKOnWorkOrders,
          InsertResidentMaintenanceNoteOnEachWorkOrder,
          CustomWorkOrderIDField,
          YardiWorkOrderAttachmentsPath,
          CustomIsPetColumn,
          IntegrateCommercialProperties,
          DontPullOwnerInformation,
          UseAvailabilityDateForOptimizedUnitRent,
          IgnoreDateRangeForOptimizedUnitRent,
          UnitAmenityCustomDescColumn,
          CustomUnitTypeRentColumn,
          CustomUnitRankingColumn,
          CustomUnitRentColumn,
          CustomUnitDescriptionTable,
          CustomUnitDescriptionColumn,
          FloorPlanNameField,
          PullFloorInfoFromUnitTable,
          RetrieveHistoricalUnitOccupancyData,
          PullUnitStatusFromLeaseStatus,
          PullEvictedUnitAsOccupied,
          DontPullMaxUnitHoldDaysWithProperties,
          IncludeUnitStatusInOptimizedPricing,
          CustomMarketingDescriptionColumn,
          CustomUnitTargetPriceTable,
          RestoreUnitStatusForCancelledDeniedApplication,
          CustomUnitBathroomCountField,
          CustomOfficeHoursTable,
          IgnoreEndDateForOptimizedPricing,
          DoNotPullExcludeFromPortalForUnits,
          IgnoreAmenitiesInOptimizedPricing,
          PullOccupiedUnitsAsNotice,
          DoNotPullWaitlistUnits,
          PsIDLoggingType,
          PaymentBehaviourLikeYardi,
          IncludeHAPTransactionsInResidentLedger,
          DontPostPaymentBatches,
          Mark0ReceiptAsPrePaymentForPaymentAllocations,
          DisplayUnitNumbersInResidentLedger,
          Prepay0ReceiptAllocationPostMonthWindow,
          DontCreateDefaultApplicationCharges,
          CreateGJEntryForInterCoAccount,
          UseChargeCodeARAccountForNewCharges,
          PostSaleTaxForCharge,
          PullNonSystemChargeCodes,
          RentCycleForNextMonthStartsAfterDay,
          YardiScannedChequeImagePath,
          DontAllocateChargesToPrepayments,
          DoNotAcceptApplicationPrepayments,
          AppendDepositMemoFieldWithSettlementID,
          APPostMonthSameAsARPostmonthInSendPayment,
          LowestChargeCodeForAllocationPriority,
          GetBankAccountInfoUsingBankXRefTable,
          HandleZeroReceiptsInReturnPaymentCallLikeYardi,
          CustomWriteoffsField,
          CustomWriteoffsValues } = data;

        if (AllowUpdates === undefined || 
            RequireSSL === undefined || 
            UseCustomWSDL === undefined || 
            EnableDiagnosticsWebService === undefined || 
            DisableCustomerWebService === undefined || 
            DisableMaintenanceWebService === undefined || 
            DisablePaymentsWebService === undefined || 
            DisablePropertyWebService === undefined || 
            EnableSqlQueryLogging === undefined || 
            EnableSelectLogging === undefined || 
            EnableInsertLogging === undefined || 
            EnableUpdateLogging === undefined || 
            EnableDeleteLogging === undefined || 
            EnableRequestLogging === undefined || 
            YardiTrackSqlLogging === undefined || 
            ExecuteBetaChanges === undefined || 
            NoOfDaysForUtilityCleanup === undefined || 
            YardiUserName === undefined || 
            ConsiderTimestampInDifferentialPull === undefined || 
            CreateZipFileForLogger === undefined || 
            UseSqliteForLogging === undefined || 
            DontCreateApplicationShowEvent === undefined || 
            DobCustomTableNameColumn === undefined || 
            ScreeningReportType === undefined || 
            CustomTenantVehicleTableName === undefined || 
            GuestCardContactType === undefined || 
            CustomPetTableName === undefined || 
            CustomInsuranceTableName === undefined || 
            DontGetUsersByLoadingPropertyLists === undefined || 
            IgnoreCaseForCompanyUsers === undefined || 
            DoNotOverrideKnownLeadSource === undefined || 
            RetrieveHistoricalLeaseCharges === undefined || 
            SetApplicantAddressFromUnit === undefined || 
            UseQuotedRentForLeaseRent === undefined || 
            RetrieveDeniedCancelledApplicantStatus === undefined || 
            EnsureAgentIsSameAsShowAndSubmitApp === undefined || 
            IgnoreLeaseDocuments === undefined || 
            UseRoomTableForPhoneNumber === undefined || 
            UpdateLeaseStartEndDatesForRenewals === undefined || 
            DefaultResultCodeForEmailContactType === undefined || 
            DefaultResultCodeForCallContactType === undefined || 
            DefaultResultCodeForWalkInContactType === undefined || 
            DefaultResultCodeForShowContactType === undefined || 
            DefaultResultCodeForOtherContactType === undefined || 
            RetrieveResidentNamesWithoutSpecialCharacters === undefined || 
            DontStoreUnitInfoForGuestCards === undefined || 
            UseMoveOutDateForRoommates === undefined || 
            FilterOutInvalidASCIICharactersInCustomersCall === undefined || 
            CustomGenderField === undefined || 
            CustomMaritalStatusField === undefined || 
            CustomIncomeTable === undefined || 
            DoNotUseFollowUpTypeEvents === undefined || 
            DefaultVendorOnlineWorkOrders === undefined || 
            DontSetTenantRPKOnWorkOrders === undefined || 
            InsertResidentMaintenanceNoteOnEachWorkOrder === undefined || 
            CustomWorkOrderIDField === undefined || 
            YardiWorkOrderAttachmentsPath === undefined || 
            CustomIsPetColumn === undefined || 
            IntegrateCommercialProperties === undefined || 
            DontPullOwnerInformation === undefined || 
            UseAvailabilityDateForOptimizedUnitRent === undefined || 
            IgnoreDateRangeForOptimizedUnitRent === undefined || 
            UnitAmenityCustomDescColumn === undefined || 
            CustomUnitTypeRentColumn === undefined || 
            CustomUnitRankingColumn === undefined || 
            CustomUnitRentColumn === undefined || 
            CustomUnitDescriptionTable === undefined || 
            CustomUnitDescriptionColumn === undefined || 
            FloorPlanNameField === undefined || 
            PullFloorInfoFromUnitTable === undefined || 
            RetrieveHistoricalUnitOccupancyData === undefined || 
            PullUnitStatusFromLeaseStatus === undefined || 
            PullEvictedUnitAsOccupied === undefined || 
            DontPullMaxUnitHoldDaysWithProperties === undefined || 
            IncludeUnitStatusInOptimizedPricing === undefined || 
            CustomMarketingDescriptionColumn === undefined || 
            CustomUnitTargetPriceTable === undefined || 
            RestoreUnitStatusForCancelledDeniedApplication === undefined || 
            CustomUnitBathroomCountField === undefined || 
            CustomOfficeHoursTable === undefined || 
            IgnoreEndDateForOptimizedPricing === undefined || 
            DoNotPullExcludeFromPortalForUnits === undefined || 
            IgnoreAmenitiesInOptimizedPricing === undefined || 
            PullOccupiedUnitsAsNotice === undefined || 
            DoNotPullWaitlistUnits === undefined || 
            PsIDLoggingType === undefined || 
            PaymentBehaviourLikeYardi === undefined || 
            IncludeHAPTransactionsInResidentLedger === undefined || 
            DontPostPaymentBatches === undefined || 
            Mark0ReceiptAsPrePaymentForPaymentAllocations === undefined || 
            DisplayUnitNumbersInResidentLedger === undefined || 
            Prepay0ReceiptAllocationPostMonthWindow === undefined || 
            DontCreateDefaultApplicationCharges === undefined || 
            CreateGJEntryForInterCoAccount === undefined || 
            UseChargeCodeARAccountForNewCharges === undefined || 
            PostSaleTaxForCharge === undefined || 
            PullNonSystemChargeCodes === undefined || 
            RentCycleForNextMonthStartsAfterDay === undefined || 
            YardiScannedChequeImagePath === undefined || 
            DontAllocateChargesToPrepayments === undefined || 
            DoNotAcceptApplicationPrepayments === undefined || 
            AppendDepositMemoFieldWithSettlementID === undefined || 
            APPostMonthSameAsARPostmonthInSendPayment === undefined || 
            LowestChargeCodeForAllocationPriority === undefined || 
            GetBankAccountInfoUsingBankXRefTable === undefined || 
            HandleZeroReceiptsInReturnPaymentCallLikeYardi === undefined || 
            CustomWriteoffsField === undefined || 
            CustomWriteoffsValues === undefined) {
              return res.status(400).json({ message: 'Invalid input' });
            }     

        const filePath = path.join(__dirname, '../../config', 'settings.json');
      
        fs.readFile(filePath, 'utf8', (readErr, data) => {
          if (readErr) {
            reject({
              status: false,
              message: "Failed to read existing settings",
            });
            return;           
          }
      
          let configData;
          try {
            configData = JSON.parse(data);
          } catch (parseErr) {
            reject({
              status: false,
              message: "Failed to parse settings file",
            });
            return;           
          }
      
          configData["diagnosticsSettings"] = {
            AllowUpdates,
            RequireSSL,
            UseCustomWSDL,
            EnableDiagnosticsWebService,
            DisableCustomerWebService,
            DisableMaintenanceWebService,
            DisablePaymentsWebService,
            DisablePropertyWebService,
            EnableSqlQueryLogging,
            EnableSelectLogging,
            EnableInsertLogging,
            EnableUpdateLogging,
            EnableDeleteLogging,
            EnableRequestLogging,
            YardiTrackSqlLogging,
            ExecuteBetaChanges,
            NoOfDaysForUtilityCleanup,
            YardiUserName,
            ConsiderTimestampInDifferentialPull,
            CreateZipFileForLogger,
            UseSqliteForLogging
          };
            
          configData["customerSettings"] = {
            DontCreateApplicationShowEvent,
            DobCustomTableNameColumn,
            ScreeningReportType,
            CustomTenantVehicleTableName,
            GuestCardContactType,
            CustomPetTableName,
            CustomInsuranceTableName,
            DontGetUsersByLoadingPropertyLists,
            IgnoreCaseForCompanyUsers,
            DoNotOverrideKnownLeadSource,
            RetrieveHistoricalLeaseCharges,
            SetApplicantAddressFromUnit,
            UseQuotedRentForLeaseRent,
            RetrieveDeniedCancelledApplicantStatus,
            EnsureAgentIsSameAsShowAndSubmitApp,
            IgnoreLeaseDocuments,
            UseRoomTableForPhoneNumber,
            UpdateLeaseStartEndDatesForRenewals,
            DefaultResultCodeForEmailContactType,
            DefaultResultCodeForCallContactType,
            DefaultResultCodeForWalkInContactType,
            DefaultResultCodeForShowContactType,
            DefaultResultCodeForOtherContactType,
            RetrieveResidentNamesWithoutSpecialCharacters,
            DontStoreUnitInfoForGuestCards,
            UseMoveOutDateForRoommates,
            FilterOutInvalidASCIICharactersInCustomersCall,
            CustomGenderField,
            CustomMaritalStatusField,
            CustomIncomeTable,
            DoNotUseFollowUpTypeEvents
          };

          configData["maintenanceSettings"] = {
            DefaultVendorOnlineWorkOrders,
            DontSetTenantRPKOnWorkOrders,
            InsertResidentMaintenanceNoteOnEachWorkOrder,
            CustomWorkOrderIDField,
            YardiWorkOrderAttachmentsPath,
            CustomIsPetColumn
          };

          configData["propertySettings"] = {
            IntegrateCommercialProperties,
            DontPullOwnerInformation,
            UseAvailabilityDateForOptimizedUnitRent,
            IgnoreDateRangeForOptimizedUnitRent,
            UnitAmenityCustomDescColumn,
            CustomUnitTypeRentColumn,
            CustomUnitRankingColumn,
            CustomUnitRentColumn,
            CustomUnitDescriptionTable,
            CustomUnitDescriptionColumn,
            FloorPlanNameField,
            PullFloorInfoFromUnitTable,
            RetrieveHistoricalUnitOccupancyData,
            PullUnitStatusFromLeaseStatus,
            PullEvictedUnitAsOccupied,
            DontPullMaxUnitHoldDaysWithProperties,
            IncludeUnitStatusInOptimizedPricing,
            CustomMarketingDescriptionColumn,
            CustomUnitTargetPriceTable,
            RestoreUnitStatusForCancelledDeniedApplication,
            CustomUnitBathroomCountField,
            CustomOfficeHoursTable,
            IgnoreEndDateForOptimizedPricing,
            DoNotPullExcludeFromPortalForUnits,
            IgnoreAmenitiesInOptimizedPricing,
            PullOccupiedUnitsAsNotice,
            DoNotPullWaitlistUnits
          };

          configData["paymentSettings"] = {
            PsIDLoggingType,
            PaymentBehaviourLikeYardi,
            IncludeHAPTransactionsInResidentLedger,
            DontPostPaymentBatches,
            Mark0ReceiptAsPrePaymentForPaymentAllocations,
            DisplayUnitNumbersInResidentLedger,
            Prepay0ReceiptAllocationPostMonthWindow,
            DontCreateDefaultApplicationCharges,
            CreateGJEntryForInterCoAccount,
            UseChargeCodeARAccountForNewCharges,
            PostSaleTaxForCharge,
            PullNonSystemChargeCodes,
            RentCycleForNextMonthStartsAfterDay,
            YardiScannedChequeImagePath,
            DontAllocateChargesToPrepayments,
            DoNotAcceptApplicationPrepayments,
            AppendDepositMemoFieldWithSettlementID,
            APPostMonthSameAsARPostmonthInSendPayment,
            LowestChargeCodeForAllocationPriority,
            GetBankAccountInfoUsingBankXRefTable,
            HandleZeroReceiptsInReturnPaymentCallLikeYardi,
            CustomWriteoffsField,
            CustomWriteoffsValues
          };
      
          const advanceSettings = configData["advanceSettings"] || {};
            
          fs.writeFile(filePath, JSON.stringify({ ...configData, advanceSettings }, null, 2), (writeErr) => {
            if (writeErr) {
              reject({
                status: false,
                message: "Failed to write settings file",
              });
              return;            
            }
            resolve({
              status: true,
              message: "Configuration saved successfully"})            
          });
       });
      });
    }

    static getSaveAdvanceConfigsDetails(data){
      return new Promise((resolve, reject) => {
        const { QueryTimeout,
          ConnectionTimeout,
          Disable_Connection_Pooling,
          MaximumConnectionPoolSize,
          UpSertQueryTimeout,
          ApplicationConnectionPoolName,
          CacheCustomerInformation,
          CacheArTransactions,
          CacheUnitInformation,
          DontZipCacheObjects,
          DontStorePaymentIdsOnDisk,
          EnableMutex,
          CustomMaxRequestLength } = data;

         if (QueryTimeout === undefined || 
           ConnectionTimeout === undefined || 
           Disable_Connection_Pooling === undefined || 
           MaximumConnectionPoolSize === undefined ||
           UpSertQueryTimeout === undefined ||
           ApplicationConnectionPoolName === undefined ||
           CacheCustomerInformation === undefined ||
           CacheArTransactions === undefined ||
           CacheUnitInformation === undefined ||
           DontZipCacheObjects === undefined ||
           DontStorePaymentIdsOnDisk === undefined ||
           EnableMutex === undefined ||
           CustomMaxRequestLength === undefined) {
           return res.status(400).json({ message: 'Invalid input for advanced settings' });
          }

          const filePath = path.join(__dirname, '../../config', 'settings.json');

          fs.readFile(filePath, 'utf8', (readErr, data) => {
          if (readErr) {
            reject({
              status: false,
              message: "Failed to read existing settings",
            });
            return;         
        }

          let configData;
          try {
         configData = JSON.parse(data);
          } catch (parseErr) {
            reject({
              status: false,
              message: "Failed to parse existing settings",
            });
            return;
        }

      configData["advanceSettings"] = {
        QueryTimeout,
        ConnectionTimeout,
        Disable_Connection_Pooling,
        MaximumConnectionPoolSize,
        UpSertQueryTimeout,
        ApplicationConnectionPoolName,
        CacheCustomerInformation,
        CacheArTransactions,
        CacheUnitInformation,
        DontZipCacheObjects,
        DontStorePaymentIdsOnDisk,
        EnableMutex,
        CustomMaxRequestLength
      };

      fs.writeFile(filePath, JSON.stringify(configData, null, 2), (writeErr) => {
      if (writeErr) {
        reject({
          status: false,
          message: "Failed to save advanced configuration",
        });
        return;    
      }
      resolve({
        status: true,
        message: "Advanced Configuration saved successfully"})      
      });
    });
  });
} 

static getSavedSettings() {
  return new Promise((resolve, reject) => {
      const filePath = path.join(__dirname, '../../config', 'settings.json');
      fs.readFile(filePath, 'utf8', (readErr, data) => {
          if (readErr) {
              return reject(new Error("Failed to read settings file"));
          }
          let configData;
          try {
              configData = JSON.parse(data);
          } catch (parseErr) {
              return reject(new Error("Failed to parse settings file"));
          }
          resolve(configData);
      });
  });
}

  static getProjectRootDir() {
  const currentDir = __dirname;
  console.log('Current directory:', currentDir);
  const projectRoot = path.resolve(currentDir, '../../../..');
  console.log("projectRoot path", projectRoot);
  console.log('Project root directory:', projectRoot);
  

  if (!fs.existsSync(projectRoot)) {
    console.error('Project root directory does not exist:', projectRoot);
    throw new Error('Project root directory not found');
  }
  
  return projectRoot;
}

static createLogDirectoryIfNotExist(logDir) {
  console.log('Creating log directory:', logDir);
  return fs.promises.mkdir(logDir, { recursive: true })
    .then(() => {
      console.log('Successfully created log directory:', logDir);
    })
    .catch(err => {
      console.error('Failed to create log directory:', logDir, 'Error:', err);
      throw new Error('Failed to create log directory');
    });
}

static async handleSqlLogRequest(req) {
  const { filename } = req.query;
  const logDir = path.join(this.getProjectRootDir(), 'logs', 'SQL_logs');

  await this.createLogDirectoryIfNotExist(logDir);
  if (filename) {
    return new Promise((resolve, reject) => {
      const filePath = path.join(logDir, filename);
      fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
          return reject(new Error('File not found'));
        }
        resolve(filePath);
      });
    });
  } else {
    return new Promise((resolve, reject) => {
      fs.readdir(logDir, (err, files) => {
        if (err) {
          return reject({ message: 'Failed to read log directory' });
        }
        const sqlLogFiles = files.filter(file => file.endsWith('.log'));
        resolve(sqlLogFiles);
      });
    });
  }
}

static async handleErrorLogRequest(req) {
  const { filename } = req.query;
  const logDir = path.join(this.getProjectRootDir(), 'logs', 'Error_logs');

  await this.createLogDirectoryIfNotExist(logDir);
  if (filename) {
    return new Promise((resolve, reject) => {
      const filePath = path.join(logDir, filename);
      fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
          return reject(new Error('File not found'));
        }
        resolve(filePath);
      });
    });
  } else {
    return new Promise((resolve, reject) => {
      fs.readdir(logDir, (err, files) => {
        if (err) {
          return reject({ message: 'Failed to read log directory' });
        }
        const errorLogFiles = files.filter(file => file.endsWith('.log'));
        resolve(errorLogFiles);
      });
    });
  }
}

static async handleUpdateLogRequest(req) {
  const { filename } = req.query;
  const logDir = path.join(this.getProjectRootDir(), 'logs', 'Update_logs');

  await this.createLogDirectoryIfNotExist(logDir);
  if (filename) {
    return new Promise((resolve, reject) => {
      const filePath = path.join(logDir, filename);
      fs.access(filePath, fs.constants.F_OK, (err) => {
        if (err) {
          return reject(new Error('File not found'));
        }
        resolve(filePath);
      });
    });
  } else {
    return new Promise((resolve, reject) => {
      fs.readdir(logDir, (err, files) => {
        if (err) {
          return reject({ message: 'Failed to read log directory' });
        }
        const updateLogFiles = files.filter(file => file.endsWith('.log'));
        resolve(updateLogFiles);
      });
    });
  }
}
}
module.exports = SaveConfigServices;