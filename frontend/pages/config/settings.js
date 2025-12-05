import React, { useState, useEffect } from "react";
import Header from "../../components/Header";
import SubTitle from "../../components/common/SubTitle";
import Button from "../../components/common/Button";
import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/router";
import withAuth from "../../utils/withAuth";

function Settings({ token }) {
  const router = useRouter();
  const [dbConnectionData, setDbConnectionData] = useState([]);
  const [error, setError] = useState(null);
  const apiAuthToken = token;
  const [authType, setAuthType] = useState('');

   // Diagnostics Settings state variables
  const [AllowUpdates, setAllowUpdates] = useState(false);
  const [RequireSSL, setRequireSSL] = useState(false);
  const [UseCustomWSDL, setUseCustomWSDL] = useState(false);
  const [EnableDiagnosticsWebService, setEnableDiagnosticsWebService] = useState(false);
  const [DisableCustomerWebService, setDisableCustomerWebService] = useState(false);
  const [DisableMaintenanceWebService, setDisableMaintenanceWebService] = useState(false);
  const [DisablePaymentsWebService, setDisablePaymentsWebService] = useState(false);
  const [DisablePropertyWebService, setDisablePropertyWebService] = useState(false);
  const [EnableSqlQueryLogging, setEnableSqlQueryLogging] = useState(false);
  const [EnableSelectLogging, setEnableSelectLogging] = useState(false);
  const [EnableInsertLogging, setEnableInsertLogging] = useState(false);
  const [EnableUpdateLogging, setEnableUpdateLogging] = useState(false);
  const [EnableDeleteLogging, setEnableDeleteLogging] = useState(false);
  const [EnableRequestLogging, setEnableRequestLogging] = useState(false);
  const [YardiTrackSqlLogging, setYardiTrackSqlLogging] = useState(false);
  const [ExecuteBetaChanges, setExecuteBetaChanges] = useState(false);
  const [NoOfDaysForUtilityCleanup, setNoOfDaysForUtilityCleanup] = useState('');
  const [YardiUserName, setYardiUserName] = useState('');
  const [ConsiderTimestampInDifferentialPull, setConsiderTimestampInDifferentialPull] = useState(false);
  const [CreateZipFileForLogger, setCreateZipFileForLogger] = useState(false);
  const [UseSqliteForLogging, setUseSqliteForLogging] = useState(false);
  
  // Customer Settings state variables
  const [DontCreateApplicationShowEvent, setDontCreateApplicationShowEvent] = useState(false);
  const [DobCustomTableNameColumn, setDobCustomTableNameColumn] = useState('');
  const [ScreeningReportType, setScreeningReportType] = useState('');
  const [CustomTenantVehicleTableName, setCustomTenantVehicleTableName] = useState('');
  const [GuestCardContactType, setGuestCardContactType] = useState('');
  const [CustomPetTableName, setCustomPetTableName] = useState('');
  const [CustomInsuranceTableName, setCustomInsuranceTableName] = useState('');
  const [DontGetUsersByLoadingPropertyLists, setDontGetUsersByLoadingPropertyLists] = useState(false);
  const [IgnoreCaseForCompanyUsers, setIgnoreCaseForCompanyUsers] = useState(false);
  const [DoNotOverrideKnownLeadSource, setDoNotOverrideKnownLeadSource] = useState(false);
  const [RetrieveHistoricalLeaseCharges, setRetrieveHistoricalLeaseCharges] = useState(false);
  const [SetApplicantAddressFromUnit, setSetApplicantAddressFromUnit] = useState(false);
  const [UseQuotedRentForLeaseRent, setUseQuotedRentForLeaseRent] = useState(false);
  const [RetrieveDeniedCancelledApplicantStatus, setRetrieveDeniedCancelledApplicantStatus] = useState(false);
  const [EnsureAgentIsSameAsShowAndSubmitApp, setEnsureAgentIsSameAsShowAndSubmitApp] = useState(false);
  const [IgnoreLeaseDocuments, setIgnoreLeaseDocuments] = useState(false);
  const [UseRoomTableForPhoneNumber, setUseRoomTableForPhoneNumber] = useState(false);
  const [UpdateLeaseStartEndDatesForRenewals, setUpdateLeaseStartEndDatesForRenewals] = useState(false);
  const [DefaultResultCodeForEmailContactType, setDefaultResultCodeForEmailContactType] = useState('');
  const [DefaultResultCodeForCallContactType, setDefaultResultCodeForCallContactType] = useState('');
  const [DefaultResultCodeForWalkInContactType, setDefaultResultCodeForWalkInContactType] = useState('');
  const [DefaultResultCodeForShowContactType, setDefaultResultCodeForShowContactType] = useState('');
  const [DefaultResultCodeForOtherContactType, setDefaultResultCodeForOtherContactType] = useState('');
  const [RetrieveResidentNamesWithoutSpecialCharacters, setRetrieveResidentNamesWithoutSpecialCharacters] = useState(false);
  const [DontStoreUnitInfoForGuestCards, setDontStoreUnitInfoForGuestCards] = useState(false);
  const [UseMoveOutDateForRoommates, setUseMoveOutDateForRoommates] = useState(false);
  const [FilterOutInvalidASCIICharactersInCustomersCall, setFilterOutInvalidASCIICharactersInCustomersCall] = useState(false);
  const [CustomGenderField, setCustomGenderField] = useState('');
  const [CustomMaritalStatusField, setCustomMaritalStatusField] = useState('');
  const [CustomIncomeTable, setCustomIncomeTable] = useState('');
  const [DoNotUseFollowUpTypeEvents, setDoNotUseFollowUpTypeEvents] = useState(false);

  // Maintenance Settings state variables
  const [DefaultVendorOnlineWorkOrders, setDefaultVendorOnlineWorkOrders] = useState('');
  const [DontSetTenantRPKOnWorkOrders, setDontSetTenantRPKOnWorkOrders] = useState(false);
  const [InsertResidentMaintenanceNoteOnEachWorkOrder, setInsertResidentMaintenanceNoteOnEachWorkOrder] = useState(false);
  const [CustomWorkOrderIDField, setCustomWorkOrderIDField] = useState('');
  const [YardiWorkOrderAttachmentsPath, setYardiWorkOrderAttachmentsPath] = useState('');
  const [CustomIsPetColumn, setCustomIsPetColumn] = useState('');

  // Property Settings state variables
  const [IntegrateCommercialProperties, setIntegrateCommercialProperties] = useState(false);
  const [DontPullOwnerInformation, setDontPullOwnerInformation] = useState(false);
  const [UseAvailabilityDateForOptimizedUnitRent, setUseAvailabilityDateForOptimizedUnitRent] = useState(false);
  const [IgnoreDateRangeForOptimizedUnitRent, setIgnoreDateRangeForOptimizedUnitRent] = useState(false);
  const [UnitAmenityCustomDescColumn, setUnitAmenityCustomDescColumn] = useState('');
  const [CustomUnitTypeRentColumn, setCustomUnitTypeRentColumn] = useState('');
  const [CustomUnitRankingColumn, setCustomUnitRankingColumn] = useState('');
  const [CustomUnitRentColumn, setCustomUnitRentColumn] = useState('');
  const [CustomUnitDescriptionTable, setCustomUnitDescriptionTable] = useState('');
  const [CustomUnitDescriptionColumn, setCustomUnitDescriptionColumn] = useState('');
  const [FloorPlanNameField, setFloorPlanNameField] = useState('');
  const [PullFloorInfoFromUnitTable, setPullFloorInfoFromUnitTable] = useState(false);
  const [RetrieveHistoricalUnitOccupancyData, setRetrieveHistoricalUnitOccupancyData] = useState('None');
  const [PullUnitStatusFromLeaseStatus, setPullUnitStatusFromLeaseStatus] = useState(false);
  const [PullEvictedUnitAsOccupied, setPullEvictedUnitAsOccupied] = useState(false);
  const [DontPullMaxUnitHoldDaysWithProperties, setDontPullMaxUnitHoldDaysWithProperties] = useState(false);
  const [IncludeUnitStatusInOptimizedPricing, setIncludeUnitStatusInOptimizedPricing] = useState(false);
  const [CustomMarketingDescriptionColumn, setCustomMarketingDescriptionColumn] = useState('');
  const [CustomUnitTargetPriceTable, setCustomUnitTargetPriceTable] = useState('');
  const [RestoreUnitStatusForCancelledDeniedApplication, setRestoreUnitStatusForCancelledDeniedApplication] = useState(false);
  const [CustomUnitBathroomCountField, setCustomUnitBathroomCountField] = useState('');
  const [CustomOfficeHoursTable, setCustomOfficeHoursTable] = useState('');
  const [IgnoreEndDateForOptimizedPricing, setIgnoreEndDateForOptimizedPricing] = useState(false);
  const [DoNotPullExcludeFromPortalForUnits, setDoNotPullExcludeFromPortalForUnits] = useState(false);
  const [IgnoreAmenitiesInOptimizedPricing, setIgnoreAmenitiesInOptimizedPricing] = useState(false);
  const [PullOccupiedUnitsAsNotice, setPullOccupiedUnitsAsNotice] = useState(false);
  const [DoNotPullWaitlistUnits, setDoNotPullWaitlistUnits] = useState(false);

  // Payment Settings state variables
  const [PsIDLoggingType, setPsIDLoggingType] = useState('PsDatFile');
  const [PaymentBehaviourLikeYardi, setPaymentBehaviourLikeYardi] = useState(false);
  const [IncludeHAPTransactionsInResidentLedger, setIncludeHAPTransactionsInResidentLedger] = useState(false);
  const [DontPostPaymentBatches, setDontPostPaymentBatches] = useState(false);
  const [Mark0ReceiptAsPrePaymentForPaymentAllocations, setMark0ReceiptAsPrePaymentForPaymentAllocations] = useState(false);
  const [DisplayUnitNumbersInResidentLedger, setDisplayUnitNumbersInResidentLedger] = useState(false);
  const [Prepay0ReceiptAllocationPostMonthWindow, setPrepay0ReceiptAllocationPostMonthWindow] = useState('');
  const [DontCreateDefaultApplicationCharges, setDontCreateDefaultApplicationCharges] = useState(false);
  const [CreateGJEntryForInterCoAccount, setCreateGJEntryForInterCoAccount] = useState(false);
  const [UseChargeCodeARAccountForNewCharges, setUseChargeCodeARAccountForNewCharges] = useState(false);
  const [PostSaleTaxForCharge, setPostSaleTaxForCharge] = useState(false);
  const [PullNonSystemChargeCodes, setPullNonSystemChargeCodes] = useState(false);
  const [RentCycleForNextMonthStartsAfterDay, setRentCycleForNextMonthStartsAfterDay] = useState('1');
  const [YardiScannedChequeImagePath, setYardiScannedChequeImagePath] = useState('');
  const [DontAllocateChargesToPrepayments, setDontAllocateChargesToPrepayments] = useState(false);
  const [DoNotAcceptApplicationPrepayments, setDoNotAcceptApplicationPrepayments] = useState(false);
  const [AppendDepositMemoFieldWithSettlementID, setAppendDepositMemoFieldWithSettlementID] = useState(false);
  const [APPostMonthSameAsARPostmonthInSendPayment, setAPPostMonthSameAsARPostmonthInSendPayment] = useState(false);
  const [LowestChargeCodeForAllocationPriority, setLowestChargeCodeForAllocationPriority] = useState('');
  const [GetBankAccountInfoUsingBankXRefTable, setGetBankAccountInfoUsingBankXRefTable] = useState(false);
  const [HandleZeroReceiptsInReturnPaymentCallLikeYardi, setHandleZeroReceiptsInReturnPaymentCallLikeYardi] = useState(false);
  const [CustomWriteoffsField, setCustomWriteoffsField] = useState('');
  const [CustomWriteoffsValues, setCustomWriteoffsValues] = useState('');

  useEffect(() => {
    getDbConnectionDetails();
    getSavedSettings();
    const authType = sessionStorage.getItem('authType');
    setAuthType(authType);  
    console.log(authType);
  }, []);

  const getDbConnectionDetails = async () => {
    setError("");
    try {
      const response = await axios
        .get(`${process.env.API_BASE_URL}/internal/connection-info`, {
          headers: {
            Authorization: `Bearer ${apiAuthToken}`,
          },
        })
        .then((res) => {
          const responseData = res.data;
          return responseData;
        })
        .catch((error) => {
          console.log("Error:", error);
          setError(
            "An error occurred while fetching connection list. Please try again after sometime. "
          );
        });

      if (
        !response.status ||
        undefined == response.status ||
        undefined == response.data
      ) {
        console.error("Error reading data");
        setError("An error occurred while reading the connection list. ");
      } else {
        setDbConnectionData(response.data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const getSavedSettings = async () => {
    try {
      const response = await axios.get(`${process.env.API_BASE_URL}/internal/GetSettings`, {
        headers: { Authorization: `Bearer ${apiAuthToken}` }
      });
      const settings = response.data;     
      // Diagnostics Settings
      setAllowUpdates(settings["diagnosticsSettings"].AllowUpdates);
      setRequireSSL(settings["diagnosticsSettings"].RequireSSL);
      setUseCustomWSDL(settings["diagnosticsSettings"].UseCustomWSDL);
      setEnableDiagnosticsWebService(settings["diagnosticsSettings"].EnableDiagnosticsWebService);
      setDisableCustomerWebService(settings["diagnosticsSettings"].DisableCustomerWebService);
      setDisableMaintenanceWebService(settings["diagnosticsSettings"].DisableMaintenanceWebService);
      setDisablePaymentsWebService(settings["diagnosticsSettings"].DisablePaymentsWebService);
      setDisablePropertyWebService(settings["diagnosticsSettings"].DisablePropertyWebService);
      setEnableSqlQueryLogging(settings["diagnosticsSettings"].EnableSqlQueryLogging);
      setEnableSelectLogging(settings["diagnosticsSettings"].EnableSelectLogging);
      setEnableInsertLogging(settings["diagnosticsSettings"].EnableInsertLogging);
      setEnableUpdateLogging(settings["diagnosticsSettings"].EnableUpdateLogging);
      setEnableDeleteLogging(settings["diagnosticsSettings"].EnableDeleteLogging);
      setEnableRequestLogging(settings["diagnosticsSettings"].EnableRequestLogging);
      setYardiTrackSqlLogging(settings["diagnosticsSettings"].YardiTrackSqlLogging);
      setExecuteBetaChanges(settings["diagnosticsSettings"].ExecuteBetaChanges);
      setNoOfDaysForUtilityCleanup(settings["diagnosticsSettings"].NoOfDaysForUtilityCleanup);
      setYardiUserName(settings["diagnosticsSettings"].YardiUserName);
      setConsiderTimestampInDifferentialPull(settings["diagnosticsSettings"].ConsiderTimestampInDifferentialPull);
      setCreateZipFileForLogger(settings["diagnosticsSettings"].CreateZipFileForLogger);
      setUseSqliteForLogging(settings["diagnosticsSettings"].UseSqliteForLogging);

      // Customer Settings
      setDontCreateApplicationShowEvent(settings["customerSettings"].DontCreateApplicationShowEvent);
      setDobCustomTableNameColumn(settings["customerSettings"].DobCustomTableNameColumn);
      setScreeningReportType(settings["customerSettings"].ScreeningReportType);
      setCustomTenantVehicleTableName(settings["customerSettings"].CustomTenantVehicleTableName);
      setGuestCardContactType(settings["customerSettings"].GuestCardContactType);
      setCustomPetTableName(settings["customerSettings"].CustomPetTableName);
      setCustomInsuranceTableName(settings["customerSettings"].CustomInsuranceTableName);
      setDontGetUsersByLoadingPropertyLists(settings["customerSettings"].DontGetUsersByLoadingPropertyLists);
      setIgnoreCaseForCompanyUsers(settings["customerSettings"].IgnoreCaseForCompanyUsers);
      setDoNotOverrideKnownLeadSource(settings["customerSettings"].DoNotOverrideKnownLeadSource);
      setRetrieveHistoricalLeaseCharges(settings["customerSettings"].RetrieveHistoricalLeaseCharges);
      setSetApplicantAddressFromUnit(settings["customerSettings"].SetApplicantAddressFromUnit);
      setUseQuotedRentForLeaseRent(settings["customerSettings"].UseQuotedRentForLeaseRent);
      setRetrieveDeniedCancelledApplicantStatus(settings["customerSettings"].RetrieveDeniedCancelledApplicantStatus);
      setEnsureAgentIsSameAsShowAndSubmitApp(settings["customerSettings"].EnsureAgentIsSameAsShowAndSubmitApp);
      setIgnoreLeaseDocuments(settings["customerSettings"].IgnoreLeaseDocuments);
      setUseRoomTableForPhoneNumber(settings["customerSettings"].UseRoomTableForPhoneNumber);
      setUpdateLeaseStartEndDatesForRenewals(settings["customerSettings"].UpdateLeaseStartEndDatesForRenewals);
      setDefaultResultCodeForEmailContactType(settings["customerSettings"].DefaultResultCodeForEmailContactType);
      setDefaultResultCodeForCallContactType(settings["customerSettings"].DefaultResultCodeForCallContactType);
      setDefaultResultCodeForWalkInContactType(settings["customerSettings"].DefaultResultCodeForWalkInContactType);
      setDefaultResultCodeForShowContactType(settings["customerSettings"].DefaultResultCodeForShowContactType);
      setDefaultResultCodeForOtherContactType(settings["customerSettings"].DefaultResultCodeForOtherContactType);
      setRetrieveResidentNamesWithoutSpecialCharacters(settings["customerSettings"].RetrieveResidentNamesWithoutSpecialCharacters);
      setDontStoreUnitInfoForGuestCards(settings["customerSettings"].DontStoreUnitInfoForGuestCards);
      setUseMoveOutDateForRoommates(settings["customerSettings"].UseMoveOutDateForRoommates);
      setFilterOutInvalidASCIICharactersInCustomersCall(settings["customerSettings"].FilterOutInvalidASCIICharactersInCustomersCall);
      setCustomGenderField(settings["customerSettings"].CustomGenderField);
      setCustomMaritalStatusField(settings["customerSettings"].CustomMaritalStatusField);
      setCustomIncomeTable(settings["customerSettings"].CustomIncomeTable);
      setDoNotUseFollowUpTypeEvents(settings["customerSettings"].DoNotUseFollowUpTypeEvents);

      // Maintenance Settings
      setDefaultVendorOnlineWorkOrders(settings["maintenanceSettings"].DefaultVendorOnlineWorkOrders);
      setDontSetTenantRPKOnWorkOrders(settings["maintenanceSettings"].DontSetTenantRPKOnWorkOrders);
      setInsertResidentMaintenanceNoteOnEachWorkOrder(settings["maintenanceSettings"].InsertResidentMaintenanceNoteOnEachWorkOrder);
      setCustomWorkOrderIDField(settings["maintenanceSettings"].CustomWorkOrderIDField);
      setYardiWorkOrderAttachmentsPath(settings["maintenanceSettings"].YardiWorkOrderAttachmentsPath);
      setCustomIsPetColumn(settings["maintenanceSettings"].CustomIsPetColumn);

      // Property Settings
      setIntegrateCommercialProperties(settings["propertySettings"].IntegrateCommercialProperties);
      setDontPullOwnerInformation(settings["propertySettings"].DontPullOwnerInformation);
      setUseAvailabilityDateForOptimizedUnitRent(settings["propertySettings"].UseAvailabilityDateForOptimizedUnitRent);
      setIgnoreDateRangeForOptimizedUnitRent(settings["propertySettings"].IgnoreDateRangeForOptimizedUnitRent);
      setUnitAmenityCustomDescColumn(settings["propertySettings"].UnitAmenityCustomDescColumn);
      setCustomUnitTypeRentColumn(settings["propertySettings"].CustomUnitTypeRentColumn);
      setCustomUnitRankingColumn(settings["propertySettings"].CustomUnitRankingColumn);
      setCustomUnitRentColumn(settings["propertySettings"].CustomUnitRentColumn);
      setCustomUnitDescriptionTable(settings["propertySettings"].CustomUnitDescriptionTable);
      setCustomUnitDescriptionColumn(settings["propertySettings"].CustomUnitDescriptionColumn);
      setFloorPlanNameField(settings["propertySettings"].FloorPlanNameField);
      setPullFloorInfoFromUnitTable(settings["propertySettings"].PullFloorInfoFromUnitTable);
      setRetrieveHistoricalUnitOccupancyData(settings["propertySettings"].RetrieveHistoricalUnitOccupancyData);
      setPullUnitStatusFromLeaseStatus(settings["propertySettings"].PullUnitStatusFromLeaseStatus);
      setPullEvictedUnitAsOccupied(settings["propertySettings"].PullEvictedUnitAsOccupied);
      setDontPullMaxUnitHoldDaysWithProperties(settings["propertySettings"].DontPullMaxUnitHoldDaysWithProperties);
      setIncludeUnitStatusInOptimizedPricing(settings["propertySettings"].IncludeUnitStatusInOptimizedPricing);
      setCustomMarketingDescriptionColumn(settings["propertySettings"].CustomMarketingDescriptionColumn);
      setCustomUnitTargetPriceTable(settings["propertySettings"].CustomUnitTargetPriceTable);
      setRestoreUnitStatusForCancelledDeniedApplication(settings["propertySettings"].RestoreUnitStatusForCancelledDeniedApplication);
      setCustomUnitBathroomCountField(settings["propertySettings"].CustomUnitBathroomCountField);
      setCustomOfficeHoursTable(settings["propertySettings"].CustomOfficeHoursTable);
      setIgnoreEndDateForOptimizedPricing(settings["propertySettings"].IgnoreEndDateForOptimizedPricing);
      setDoNotPullExcludeFromPortalForUnits(settings["propertySettings"].DoNotPullExcludeFromPortalForUnits);
      setIgnoreAmenitiesInOptimizedPricing(settings["propertySettings"].IgnoreAmenitiesInOptimizedPricing);
      setPullOccupiedUnitsAsNotice(settings["propertySettings"].PullOccupiedUnitsAsNotice);
      setDoNotPullWaitlistUnits(settings["propertySettings"].DoNotPullWaitlistUnits);

      // Payment Settings
      setPsIDLoggingType(settings["paymentSettings"].PsIDLoggingType);
      setPaymentBehaviourLikeYardi(settings["paymentSettings"].PaymentBehaviourLikeYardi);
      setIncludeHAPTransactionsInResidentLedger(settings["paymentSettings"].IncludeHAPTransactionsInResidentLedger);
      setDontPostPaymentBatches(settings["paymentSettings"].DontPostPaymentBatches);
      setMark0ReceiptAsPrePaymentForPaymentAllocations(settings["paymentSettings"].Mark0ReceiptAsPrePaymentForPaymentAllocations);
      setDisplayUnitNumbersInResidentLedger(settings["paymentSettings"].DisplayUnitNumbersInResidentLedger);
      setPrepay0ReceiptAllocationPostMonthWindow(settings["paymentSettings"].Prepay0ReceiptAllocationPostMonthWindow);
      setDontCreateDefaultApplicationCharges(settings["paymentSettings"].DontCreateDefaultApplicationCharges);
      setCreateGJEntryForInterCoAccount(settings["paymentSettings"].CreateGJEntryForInterCoAccount);
      setUseChargeCodeARAccountForNewCharges(settings["paymentSettings"].UseChargeCodeARAccountForNewCharges);
      setPostSaleTaxForCharge(settings["paymentSettings"].PostSaleTaxForCharge);
      setPullNonSystemChargeCodes(settings["paymentSettings"].PullNonSystemChargeCodes);
      setRentCycleForNextMonthStartsAfterDay(settings["paymentSettings"].RentCycleForNextMonthStartsAfterDay);
      setYardiScannedChequeImagePath(settings["paymentSettings"].YardiScannedChequeImagePath);
      setDontAllocateChargesToPrepayments(settings["paymentSettings"].DontAllocateChargesToPrepayments);
      setDoNotAcceptApplicationPrepayments(settings["paymentSettings"].DoNotAcceptApplicationPrepayments);
      setAppendDepositMemoFieldWithSettlementID(settings["paymentSettings"].AppendDepositMemoFieldWithSettlementID);
      setAPPostMonthSameAsARPostmonthInSendPayment(settings["paymentSettings"].APPostMonthSameAsARPostmonthInSendPayment);
      setLowestChargeCodeForAllocationPriority(settings["paymentSettings"].LowestChargeCodeForAllocationPriority);
      setGetBankAccountInfoUsingBankXRefTable(settings["paymentSettings"].GetBankAccountInfoUsingBankXRefTable);
      setHandleZeroReceiptsInReturnPaymentCallLikeYardi(settings["paymentSettings"].HandleZeroReceiptsInReturnPaymentCallLikeYardi);
      setCustomWriteoffsField(settings["paymentSettings"].CustomWriteoffsField);
      setCustomWriteoffsValues(settings["paymentSettings"].CustomWriteoffsValues);

    } catch (error) {
      console.error('Error fetching saved settings:', error);
      setError('Failed to load saved settings');
    }
  };
  
  const viewEditConnectionInfoForm = (id) => {
    if (id) {
      router.push(`/config/connection_info?id=${id}`);
    }
  };

  const viewEditAccountForm = (id) => {
    if (id) {
      router.push(`/config/edit_account_info?id=${id}`);
    }
  };

  const handleSave = async () => {
    try {
      const response = await axios.post(`${process.env.API_BASE_URL}/internal/SaveConfig`, {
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
          CustomWriteoffsValues
      },
      {
        headers: {
          Authorization: `Bearer ${apiAuthToken}`,
        },
      }
    );
      
    } catch (error) {
      console.error('Error saving configuration:', error);
      //alert('Failed to save configuration');
    }
  };
  
  const handleDeleteConnectionDetails = async (id) => {
    if (
      window.confirm(
        `Are you sure you want to delete this connection Id:${id}?`
      )
    ) {
      try {
        const response = await axios
          .delete(
            `${process.env.API_BASE_URL}/internal/connection-info/${id}`,
            {
              headers: {
                Authorization: `Bearer ${apiAuthToken}`,
              },
            }
          )
          .then((res) => {
            const responseData = res.data;
            return responseData;
          })
          .catch((error) => {
            console.error("Error:", error);
            setError("An error occurred. Please try again.");
          });

        if (!response.status || undefined == response.status) {
          setError(response.message);
        } else {
          setDbConnectionData(response.data);
        }
      } catch (err) {
        console.log(err);
        setError("An error occurred. Please try again.");
      }
    }
  };

  const viewAddConnectionInfoForm = () => {
    router.push("/config/connection_info");
  };

  return (
    <div className="content content-width-550">
      <Header titleText="Settings" />
      <main className="mainComponent">
        <div style={{ textAlign: "right" }}>
          <Link href="/config/logout">Logout</Link>
        </div>       
        <Link href="/config/Diagnose">Diagnose</Link>
        {authType !== "auth" && (
      <div>
        <SubTitle extraClass="subTitleLeft" titleText="Connection List View" />
        <p>
          Please enter information of all the required connections so the web
          services can connect to those respective databases.
        </p>
        {error && <div className="error_message">{error}</div>}
        <table className="table">
          <thead>
            <tr>
              <th>Server</th>
              <th>Type</th>
              <th>Database Id</th>
              <th></th>
              <th></th>
              <th>Preferences</th>
            </tr>
          </thead>
          <tbody>
            {dbConnectionData.length > 0 ? (
              dbConnectionData.map((item, index) => (
                <tr key={index}>
                  <td>{item.DatabaseServer}</td>
                  <td>{item.DbType}</td> <td>{item.DatabaseName}</td>{" "}
                  <td>
                    <Button
                      type="button"
                      name="edit_db_connection"
                      value="Edit"
                      classes="form_input_button_bar text_align_center bg-none"
                      onClick={() => viewEditConnectionInfoForm(item.Id)}
                    />
                  </td>
                  <td>
                    <Button
                      type="button"
                      name="delete_db_connection"
                      value="Delete"
                      classes="form_input_button_bar text_align_center bg-none"
                      onClick={() => handleDeleteConnectionDetails(item.Id)}
                    />
                  </td>
                  <td>
                    <Button
                      type="button"
                      name="edit_db_preferences"
                      value="Edit"
                      classes="form_input_button_bar text_align_center bg-none"
                    />
                  </td>
                </tr>
              ))
            ) : (
              <tr key="0">
                <td className="text_align_center" colSpan="6">
                  No data found
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <br />
        <Button
          type="button"
          name="add_db_connection"
          value="Add new connection"
          classes="form_input_button_bar text_align_right bg-none"
          onClick={viewAddConnectionInfoForm}
        />
        <br />
        <SubTitle extraClass="subTitleLeft" titleText="Account Settings" />
        <p>
          Click on the Edit button to update your account settings.
        </p>
        <Button
          type="button"
          name="edit_db_preferences"
          value="Edit"
          classes="form_input_button_bar text_align_right bg-none"
          onClick={() => router.push(`/config/edit_account_info?id=1`)}
        />
        </div>
        )}
        <SubTitle extraClass="subTitleLeft" titleText="Advanced" />
        <SubTitle extraClass="subTitleLeft noBorder" titleText="Diagnostics Settings" />      
        <div style={{ textAlign: "right" }}>
          <div>
            <label htmlFor="Allow Updates:">Allow Updates:</label>
            <input
              type="checkbox"
              id="Allow Updates:"
              name="Allow Updates:"
              checked={AllowUpdates}
              onChange={(e) => setAllowUpdates(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Require SSL:">Require SSL:</label>
            <input
              type="checkbox"
              id="Require SSL:"
              name="Require SSL:"
              checked={RequireSSL}
              onChange={(e) => setRequireSSL(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Use Custom WSDL:">Use Custom WSDL:</label>
            <input
              type="checkbox"
              id="Use Custom WSDL:"
              name="Use Custom WSDL:"
              checked={UseCustomWSDL}
              onChange={(e) => setUseCustomWSDL(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable Diagnostics Web Service:">Enable Diagnostics Web Service:</label>
            <input
              type="checkbox"
              id="Enable Diagnostics Web Service:"
              name="Enable Diagnostics Web Service:"
              checked={EnableDiagnosticsWebService}
              onChange={(e) => setEnableDiagnosticsWebService(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Disable Customer Web Service:">Disable Customer Web Service:</label>
            <input
              type="checkbox"
              id="Disable Customer Web Service:"
              name="Disable Customer Web Service:"
              checked={DisableCustomerWebService}
              onChange={(e) => setDisableCustomerWebService(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Disable Maintenance Web Service:">Disable Maintenance Web Service:</label>
            <input
              type="checkbox"
              id="Disable Maintenance Web Service:"
              name="Disable Maintenance Web Service:"
              checked={DisableMaintenanceWebService}
              onChange={(e) => setDisableMaintenanceWebService(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Disable Payments Web Service:">Disable Payments Web Service:</label>
            <input
              type="checkbox"
              id="Disable Payments Web Service:"
              name="Disable Payments Web Service:"
              checked={DisablePaymentsWebService}
              onChange={(e) => setDisablePaymentsWebService(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Disable Property Web Service:">Disable Property Web Service:</label>
            <input
              type="checkbox"
              id="Disable Property Web Service:"
              name="Disable Property Web Service:"
              checked={DisablePropertyWebService}
              onChange={(e) => setDisablePropertyWebService(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable Sql Query Logging:">Enable Sql Query Logging:</label>
            <input
              type="checkbox"
              id="Enable Sql Query Logging:"
              name="Enable Sql Query Logging:"
              checked={EnableSqlQueryLogging}
              onChange={(e) => setEnableSqlQueryLogging(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable Select Logging:">Enable Select Logging:</label>
            <input
              type="checkbox"
              id="Enable Select Logging:"
              name="Enable Select Logging:"
              checked={EnableSelectLogging}
              onChange={(e) => setEnableSelectLogging(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable Insert Logging:">Enable Insert Logging:</label>
            <input
              type="checkbox"
              id="Enable Insert Logging:"
              name="Enable Insert Logging:"
              checked={EnableInsertLogging}
              onChange={(e) => setEnableInsertLogging(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable Update Logging:">Enable Update Logging:</label>
            <input
              type="checkbox"
              id="Enable Update Logging:"
              name="Enable Update Logging:"
              checked={EnableUpdateLogging}
              onChange={(e) => setEnableUpdateLogging(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable Delete Logging:">Enable Delete Logging:</label>
            <input
              type="checkbox"
              id="Enable Delete Logging:"
              name="Enable Delete Logging:"
              checked={EnableDeleteLogging}
              onChange={(e) => setEnableDeleteLogging(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable Request Logging:">Enable Request Logging:</label>
            <input
              type="checkbox"
              id="Enable Request Logging:"
              name="Enable Request Logging:"
              checked={EnableRequestLogging}
              onChange={(e) => setEnableRequestLogging(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Yardi Track SQL Logging:">Yardi Track SQL Logging:</label>
            <input
              type="checkbox"
              id="Yardi Track SQL Logging:"
              name="Yardi Track SQL Logging:"
              checked={YardiTrackSqlLogging}
              onChange={(e) => setYardiTrackSqlLogging(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Execute Beta Changes:">Execute Beta Changes:</label>
            <input
              type="checkbox"
              id="Execute Beta Changes:"
              name="Execute Beta Changes:"
              checked={ExecuteBetaChanges}
              onChange={(e) => setExecuteBetaChanges(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="No Of Days For Utility Cleanup:">No Of Days For Utility Cleanup:</label>
            <input
              type="text"
              id="No Of Days For Utility Cleanup:"
              name="No Of Days For Utility Cleanup:"
              value={NoOfDaysForUtilityCleanup}
              onChange={(e) => setNoOfDaysForUtilityCleanup(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Yardi UserName:">Yardi UserName:</label>
            <input
              type="text"
              id="Yardi UserName:"
              name="Yardi UserName:"
              value={YardiUserName}
              onChange={(e) => setYardiUserName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Consider timestamp in differential pull:">Consider timestamp in differential pull:</label>
            <input
              type="checkbox"
              id="Consider timestamp in differential pull:"
              name="Consider timestamp in differential pull:"
              checked={ConsiderTimestampInDifferentialPull}
              onChange={(e) => setConsiderTimestampInDifferentialPull(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Create Zip File for Logger:">Create Zip File for Logger:</label>
            <input
              type="checkbox"
              id="Create Zip File for Logger:"
              name="Create Zip File for Logger:"
              checked={CreateZipFileForLogger}
              onChange={(e) => setCreateZipFileForLogger(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Use SQLite for Logging:">Use SQLite for Logging:</label>
            <input
              type="checkbox"
              id="Use SQLite for Logging:"
              name="Use SQLite for Logging:"
              checked={UseSqliteForLogging}
              onChange={(e) => setUseSqliteForLogging(e.target.checked)}
            />
          </div>
        </div>

        <SubTitle extraClass="subTitleLeft" titleText="Customer Settings" />
        <div style={{ textAlign: "right" }}>
          <div>
            <label htmlFor="Don't Create Application Show Event:">Don't Create Application Show Event:</label>
            <input
              type="checkbox"
              id="Don't Create Application Show Event:"
              name="Don't Create Application Show Event:"
              checked={DontCreateApplicationShowEvent}
              onChange={(e) => setDontCreateApplicationShowEvent(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Dob custom table name column:">Dob custom table name column:</label>
            <input
              type="text"
              id="Dob custom table name column:"
              name="Dob custom table name column:"
              value={DobCustomTableNameColumn}
              onChange={(e) => setDobCustomTableNameColumn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Screening Report Type:">Screening Report Type:</label>
            <input
              type="text"
              id="Screening Report Type:"
              name="Screening Report Type:"
              value={ScreeningReportType}
              onChange={(e) => setScreeningReportType(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom tenant vehicle table name:">Custom tenant vehicle table name:</label>
            <input
              type="text"
              id="Custom tenant vehicle table name:"
              name="Custom tenant vehicle table name:"
              value={CustomTenantVehicleTableName}
              onChange={(e) => setCustomTenantVehicleTableName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Guest Card Contact Type:">Guest Card Contact Type:</label>
            <input
              type="text"
              id="Guest Card Contact Type:"
              name="Guest Card Contact Type:"
              value={GuestCardContactType}
              onChange={(e) => setGuestCardContactType(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom pet table name:">Custom pet table name:</label>
            <input
              type="text"
              id="Custom pet table name:"
              name="Custom pet table name:"
              value={CustomPetTableName}
              onChange={(e) => setCustomPetTableName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom insurance table name:">Custom insurance table name:</label>
            <input
              type="text"
              id="Custom insurance table name:"
              name="Custom insurance table name:"
              value={CustomInsuranceTableName}
              onChange={(e) => setCustomInsuranceTableName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Don't Get Users By Loading Property Lists:">Don't Get Users By Loading Property Lists:</label>
            <input
              type="checkbox"
              id="Don't Get Users By Loading Property Lists:"
              name="Don't Get Users By Loading Property Lists:"
              checked={DontGetUsersByLoadingPropertyLists}
              onChange={(e) => setDontGetUsersByLoadingPropertyLists(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Ignore case for Company Users:">Ignore case for Company Users:</label>
            <input
              type="checkbox"
              id="Ignore case for Company Users:"
              name="Ignore case for Company Users:"
              checked={IgnoreCaseForCompanyUsers}
              onChange={(e) => setIgnoreCaseForCompanyUsers(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Do Not Override Known Lead Source:">Do Not Override Known Lead Source:</label>
            <input
              type="checkbox"
              id="Do Not Override Known Lead Source:"
              name="Do Not Override Known Lead Source:"
              checked={DoNotOverrideKnownLeadSource}
              onChange={(e) => setDoNotOverrideKnownLeadSource(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Retrieve Historical Lease Charges:">Retrieve Historical Lease Charges:</label>
            <input
              type="checkbox"
              id="Retrieve Historical Lease Charges:"
              name="Retrieve Historical Lease Charges:"
              checked={RetrieveHistoricalLeaseCharges}
              onChange={(e) => setRetrieveHistoricalLeaseCharges(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Set Applicant Address from Unit:">Set Applicant Address from Unit:</label>
            <input
              type="checkbox"
              id="Set Applicant Address from Unit:"
              name="Set Applicant Address from Unit:"
              checked={SetApplicantAddressFromUnit}
              onChange={(e) => setSetApplicantAddressFromUnit(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Use Quoted Rent for LeaseRent:">Use Quoted Rent for LeaseRent:</label>
            <input
              type="checkbox"
              id="Use Quoted Rent for LeaseRent:"
              name="Use Quoted Rent for LeaseRent:"
              checked={UseQuotedRentForLeaseRent}
              onChange={(e) => setUseQuotedRentForLeaseRent(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Retrieve denied & cancelled applicant status records for last 30 days:">Retrieve denied & cancelled applicant status records for last 30 days:</label>
            <input
              type="checkbox"
              id="Retrieve denied & cancelled applicant status records for last 30 days:"
              name="Retrieve denied & cancelled applicant status records for last 30 days:"
              checked={RetrieveDeniedCancelledApplicantStatus}
              onChange={(e) => setRetrieveDeniedCancelledApplicantStatus(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Ensure agent is the same as show and submit app:">Ensure agent is the same as show and submit app:</label>
            <input
              type="checkbox"
              id="Ensure agent is the same as show and submit app:"
              name="Ensure agent is the same as show and submit app:"
              checked={EnsureAgentIsSameAsShowAndSubmitApp}
              onChange={(e) => setEnsureAgentIsSameAsShowAndSubmitApp(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Ignore Lease Documents(ExecuteLease):">Ignore Lease Documents(ExecuteLease):</label>
            <input
              type="checkbox"
              id="Ignore Lease Documents(ExecuteLease):"
              name="Ignore Lease Documents(ExecuteLease):"
              checked={IgnoreLeaseDocuments}
              onChange={(e) => setIgnoreLeaseDocuments(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Use Room Table for Phone Number:">Use Room Table for Phone Number:</label>
            <input
              type="checkbox"
              id="Use Room Table for Phone Number:"
              name="Use Room Table for Phone Number:"
              checked={UseRoomTableForPhoneNumber}
              onChange={(e) => setUseRoomTableForPhoneNumber(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Update lease start/end dates for renewals:">Update lease start/end dates for renewals:</label>
            <input
              type="checkbox"
              id="Update lease start/end dates for renewals:"
              name="Update lease start/end dates for renewals:"
              checked={UpdateLeaseStartEndDatesForRenewals}
              onChange={(e) => setUpdateLeaseStartEndDatesForRenewals(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Default Result Code for Email Contact Type:">Default Result Code for Email Contact Type:</label>
            <input
              type="text"
              id="Default Result Code for Email Contact Type:"
              name="Default Result Code for Email Contact Type:"
              value={DefaultResultCodeForEmailContactType}
              onChange={(e) => setDefaultResultCodeForEmailContactType(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Default Result Code for Call Contact Type:">Default Result Code for Call Contact Type:</label>
            <input
              type="text"
              id="Default Result Code for Call Contact Type:"
              name="Default Result Code for Call Contact Type:"
              value={DefaultResultCodeForCallContactType}
              onChange={(e) => setDefaultResultCodeForCallContactType(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Default Result Code for Walk-In Contact Type:">Default Result Code for Walk-In Contact Type:</label>
            <input
              type="text"
              id="Default Result Code for Walk-In Contact Type:"
              name="Default Result Code for Walk-In Contact Type:"
              value={DefaultResultCodeForWalkInContactType}
              onChange={(e) => setDefaultResultCodeForWalkInContactType(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Default Result Code for Show Contact Type:">Default Result Code for Show Contact Type:</label>
            <input
              type="text"
              id="Default Result Code for Show Contact Type:"
              name="Default Result Code for Show Contact Type:"
              value={DefaultResultCodeForShowContactType}
              onChange={(e) => setDefaultResultCodeForShowContactType(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Default Result Code for Other Contact Type:">Default Result Code for Other Contact Type:</label>
            <input
              type="text"
              id="Default Result Code for Other Contact Type:"
              name="Default Result Code for Other Contact Type:"
              value={DefaultResultCodeForOtherContactType}
              onChange={(e) => setDefaultResultCodeForOtherContactType(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Retrieve Resident Names without Special Characters:">Retrieve Resident Names without Special Characters:</label>
            <input
              type="checkbox"
              id="Retrieve Resident Names without Special Characters:"
              name="Retrieve Resident Names without Special Characters:"
              checked={RetrieveResidentNamesWithoutSpecialCharacters}
              onChange={(e) => setRetrieveResidentNamesWithoutSpecialCharacters(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Don't Store Unit Info For Guest Cards:">Don't Store Unit Info For Guest Cards:</label>
            <input
              type="checkbox"
              id="Don't Store Unit Info For Guest Cards:"
              name="Don't Store Unit Info For Guest Cards:"
              checked={DontStoreUnitInfoForGuestCards}
              onChange={(e) => setDontStoreUnitInfoForGuestCards(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Use Move Out Date for Roommates:">Use Move Out Date for Roommates:</label>
            <input
              type="checkbox"
              id="Use Move Out Date for Roommates:"
              name="Use Move Out Date for Roommates:"
              checked={UseMoveOutDateForRoommates}
              onChange={(e) => setUseMoveOutDateForRoommates(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Filter out Invalid ASCII characters in customers call:">Filter out Invalid ASCII characters in customers call:</label>
            <input
              type="checkbox"
              id="Filter out Invalid ASCII characters in customers call:"
              name="Filter out Invalid ASCII characters in customers call:"
              checked={FilterOutInvalidASCIICharactersInCustomersCall}
              onChange={(e) => setFilterOutInvalidASCIICharactersInCustomersCall(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Custom Gender field:">Custom Gender field:</label>
            <input
              type="text"
              id="Custom Gender field:"
              name="Custom Gender field:"
              value={CustomGenderField}
              onChange={(e) => setCustomGenderField(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom MaritalStatus field:">Custom MaritalStatus field:</label>
            <input
              type="text"
              id="Custom MaritalStatus field:"
              name="Custom MaritalStatus field:"
              value={CustomMaritalStatusField}
              onChange={(e) => setCustomMaritalStatusField(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Income table:">Custom Income table:</label>
            <input
              type="text"
              id="Custom Income table:"
              name="Custom Income table:"
              value={CustomIncomeTable}
              onChange={(e) => setCustomIncomeTable(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Do Not Use 'Follow-Up' Type Events:">Do Not Use 'Follow-Up' Type Events:</label>
            <input
              type="checkbox"
              id="Do Not Use 'Follow-Up' Type Events:"
              name="Do Not Use 'Follow-Up' Type Events:"
              checked={DoNotUseFollowUpTypeEvents}
              onChange={(e) => setDoNotUseFollowUpTypeEvents(e.target.checked)}
            />
          </div>
        </div>

        <SubTitle extraClass="subTitleLeft" titleText="Maintenance Settings" />
        <div style={{ textAlign: "right" }}>
          <div>
            <label htmlFor="Default Vendor (Online Work Orders):">Default Vendor (Online Work Orders):</label>
            <input
              type="text"
              id="Default Vendor (Online Work Orders):"
              name="Default Vendor (Online Work Orders):"
              value={DefaultVendorOnlineWorkOrders}
              onChange={(e) => setDefaultVendorOnlineWorkOrders(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Don't Set Tenant RPK on Work Orders:">Don't Set Tenant RPK on Work Orders:</label>
            <input
              type="checkbox"
              id="Don't Set Tenant RPK on Work Orders:"
              name="Don't Set Tenant RPK on Work Orders:"
              checked={DontSetTenantRPKOnWorkOrders}
              onChange={(e) => setDontSetTenantRPKOnWorkOrders(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Insert resident maintenance note on each work order:">Insert resident maintenance note on each work order:</label>
            <input
              type="checkbox"
              id="Insert resident maintenance note on each work order:"
              name="Insert resident maintenance note on each work order:"
              checked={InsertResidentMaintenanceNoteOnEachWorkOrder}
              onChange={(e) => setInsertResidentMaintenanceNoteOnEachWorkOrder(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Custom Work Order ID Field (MM2WO table):">Custom Work Order ID Field (MM2WO table):</label>
            <input
              type="text"
              id="Custom Work Order ID Field (MM2WO table):"
              name="Custom Work Order ID Field (MM2WO table):"
              value={CustomWorkOrderIDField}
              onChange={(e) => setCustomWorkOrderIDField(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Yardi work order attachments path:">Yardi work order attachments path:</label>
            <input
              type="text"
              id="Yardi work order attachments path:"
              name="Yardi work order attachments path:"
              value={YardiWorkOrderAttachmentsPath}
              onChange={(e) => setYardiWorkOrderAttachmentsPath(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom isPet column:">Custom isPet column:</label>
            <input
              type="text"
              id="Custom isPet column:"
              name="Custom isPet column:"
              value={CustomIsPetColumn}
              onChange={(e) => setCustomIsPetColumn(e.target.value)}
            />
          </div>
        </div>

        <SubTitle extraClass="subTitleLeft" titleText="Property Settings" />
        <div style={{ textAlign: "right" }}>
          <div>
            <label htmlFor="Integrate Commercial Properties:">Integrate Commercial Properties:</label>
            <input
              type="checkbox"
              id="Integrate Commercial Properties:"
              name="Integrate Commercial Properties:"
              checked={IntegrateCommercialProperties}
              onChange={(e) => setIntegrateCommercialProperties(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Don't Pull Owner Information:">Don't Pull Owner Information:</label>
            <input
              type="checkbox"
              id="Don't Pull Owner Information:"
              name="Don't Pull Owner Information:"
              checked={DontPullOwnerInformation}
              onChange={(e) => setDontPullOwnerInformation(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Use Availability Date For Optimized Unit Rent:">Use Availability Date For Optimized Unit Rent:</label>
            <input
              type="checkbox"
              id="Use Availability Date For Optimized Unit Rent:"
              name="Use Availability Date For Optimized Unit Rent:"
              checked={UseAvailabilityDateForOptimizedUnitRent}
              onChange={(e) => setUseAvailabilityDateForOptimizedUnitRent(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Ignore Date Range For Optimized Unit Rent:">Ignore Date Range For Optimized Unit Rent:</label>
            <input
              type="checkbox"
              id="Ignore Date Range For Optimized Unit Rent:"
              name="Ignore Date Range For Optimized Unit Rent:"
              checked={IgnoreDateRangeForOptimizedUnitRent}
              onChange={(e) => setIgnoreDateRangeForOptimizedUnitRent(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Unit Amenity Custom Desc Column:">Unit Amenity Custom Desc Column:</label>
            <input
              type="text"
              id="Unit Amenity Custom Desc Column:"
              name="Unit Amenity Custom Desc Column:"
              value={UnitAmenityCustomDescColumn}
              onChange={(e) => setUnitAmenityCustomDescColumn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Unit Type Rent Column (UnitType table):">Custom Unit Type Rent Column (UnitType table):</label>
            <input
              type="text"
              id="Custom Unit Type Rent Column (UnitType table):"
              name="Custom Unit Type Rent Column (UnitType table):"
              value={CustomUnitTypeRentColumn}
              onChange={(e) => setCustomUnitTypeRentColumn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Unit Ranking Column (Unit table):">Custom Unit Ranking Column (Unit table):</label>
            <input
              type="text"
              id="Custom Unit Ranking Column (Unit table):"
              name="Custom Unit Ranking Column (Unit table):"
              value={CustomUnitRankingColumn}
              onChange={(e) => setCustomUnitRankingColumn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Unit Rent Column (Unit table):">Custom Unit Rent Column (Unit table):</label>
            <input
              type="text"
              id="Custom Unit Rent Column (Unit table):"
              name="Custom Unit Rent Column (Unit table):"
              value={CustomUnitRentColumn}
              onChange={(e) => setCustomUnitRentColumn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Unit Description Table (Unit table):">Custom Unit Description Table (Unit table):</label>
            <input
              type="text"
              id="Custom Unit Description Table (Unit table):"
              name="Custom Unit Description Table (Unit table):"
              value={CustomUnitDescriptionTable}
              onChange={(e) => setCustomUnitDescriptionTable(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Unit Description Column (Unit table):">Custom Unit Description Column (Unit table):</label>
            <input
              type="text"
              id="Custom Unit Description Column (Unit table):"
              name="Custom Unit Description Column (Unit table):"
              value={CustomUnitDescriptionColumn}
              onChange={(e) => setCustomUnitDescriptionColumn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Floor plan name field:">Floor plan name field:</label>
            <input
              type="text"
              id="Floor plan name field:"
              name="Floor plan name field:"
              value={FloorPlanNameField}
              onChange={(e) => setFloorPlanNameField(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Pull Floor Info From Unit Table:">Pull Floor Info From Unit Table:</label>
            <input
              type="checkbox"
              id="Pull Floor Info From Unit Table:"
              name="Pull Floor Info From Unit Table:"
              checked={PullFloorInfoFromUnitTable}
              onChange={(e) => setPullFloorInfoFromUnitTable(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Retrieve Historical Unit Occupancy Data:">Retrieve Historical Unit Occupancy Data:</label>
            <select
              id="Retrieve Historical Unit Occupancy Data:"
              name="Retrieve Historical Unit Occupancy Data:"
              value={RetrieveHistoricalUnitOccupancyData}
              onChange={(e) => setRetrieveHistoricalUnitOccupancyData(e.target.value)}
            >
              <option value="None">None</option>
              <option value="Delta">Delta</option>
              <option value="All">All</option>
            </select>
          </div>
          <div>
            <label htmlFor="Pull Unit Status From Lease Status:">Pull Unit Status From Lease Status:</label>
            <input
              type="checkbox"
              id="Pull Unit Status From Lease Status:"
              name="Pull Unit Status From Lease Status:"
              checked={PullUnitStatusFromLeaseStatus}
              onChange={(e) => setPullUnitStatusFromLeaseStatus(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Pull Evicted Unit As Occupied:">Pull Evicted Unit As Occupied:</label>
            <input
              type="checkbox"
              id="Pull Evicted Unit As Occupied:"
              name="Pull Evicted Unit As Occupied:"
              checked={PullEvictedUnitAsOccupied}
              onChange={(e) => setPullEvictedUnitAsOccupied(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Don't Pull 'MaxUnitHoldDays' with Properties:">Don't Pull 'MaxUnitHoldDays' with Properties:</label>
            <input
              type="checkbox"
              id="Don't Pull 'MaxUnitHoldDays' with Properties:"
              name="Don't Pull 'MaxUnitHoldDays' with Properties:"
              checked={DontPullMaxUnitHoldDaysWithProperties}
              onChange={(e) => setDontPullMaxUnitHoldDaysWithProperties(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Include Unit Status In Optimized Pricing:">Include Unit Status In Optimized Pricing:</label>
            <input
              type="checkbox"
              id="Include Unit Status In Optimized Pricing:"
              name="Include Unit Status In Optimized Pricing:"
              checked={IncludeUnitStatusInOptimizedPricing}
              onChange={(e) => setIncludeUnitStatusInOptimizedPricing(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Custom Marketing Description Column (UnitType table):">Custom Marketing Description Column (UnitType table):</label>
            <input
              type="text"
              id="Custom Marketing Description Column (UnitType table):"
              name="Custom Marketing Description Column (UnitType table):"
              value={CustomMarketingDescriptionColumn}
              onChange={(e) => setCustomMarketingDescriptionColumn(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Unit Target Price Table:">Custom Unit Target Price Table:</label>
            <input
              type="text"
              id="Custom Unit Target Price Table:"
              name="Custom Unit Target Price Table:"
              value={CustomUnitTargetPriceTable}
              onChange={(e) => setCustomUnitTargetPriceTable(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Restore unit status for cancelled / denied application:">Restore unit status for cancelled / denied application:</label>
            <input
              type="checkbox"
              id="Restore unit status for cancelled / denied application:"
              name="Restore unit status for cancelled / denied application:"
              checked={RestoreUnitStatusForCancelledDeniedApplication}
              onChange={(e) => setRestoreUnitStatusForCancelledDeniedApplication(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Custom Unit Bathroom Count Field:">Custom Unit Bathroom Count Field:</label>
            <input
              type="text"
              id="Custom Unit Bathroom Count Field:"
              name="Custom Unit Bathroom Count Field:"
              value={CustomUnitBathroomCountField}
              onChange={(e) => setCustomUnitBathroomCountField(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Office Hours Table:">Custom Office Hours Table:</label>
            <input
              type="text"
              id="Custom Office Hours Table:"
              name="Custom Office Hours Table:"
              value={CustomOfficeHoursTable}
              onChange={(e) => setCustomOfficeHoursTable(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Ignore End Date For Optimized Pricing:">Ignore End Date For Optimized Pricing:</label>
            <input
              type="checkbox"
              id="Ignore End Date For Optimized Pricing:"
              name="Ignore End Date For Optimized Pricing:"
              checked={IgnoreEndDateForOptimizedPricing}
              onChange={(e) => setIgnoreEndDateForOptimizedPricing(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Do Not Pull 'exclude From Portal' for Units:">Do Not Pull 'exclude From Portal' for Units:</label>
            <input
              type="checkbox"
              id="Do Not Pull 'exclude From Portal' for Units:"
              name="Do Not Pull 'exclude From Portal' for Units:"
              checked={DoNotPullExcludeFromPortalForUnits}
              onChange={(e) => setDoNotPullExcludeFromPortalForUnits(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Ignore Amenities In Optimized Pricing:">Ignore Amenities In Optimized Pricing:</label>
            <input
              type="checkbox"
              id="Ignore Amenities In Optimized Pricing:"
              name="Ignore Amenities In Optimized Pricing:"
              checked={IgnoreAmenitiesInOptimizedPricing}
              onChange={(e) => setIgnoreAmenitiesInOptimizedPricing(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Pull Occupied Units As Notice:">Pull Occupied Units As Notice:</label>
            <input
              type="checkbox"
              id="Pull Occupied Units As Notice:"
              name="Pull Occupied Units As Notice:"
              checked={PullOccupiedUnitsAsNotice}
              onChange={(e) => setPullOccupiedUnitsAsNotice(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Do Not Pull Waitlist units:">Do Not Pull Waitlist units:</label>
            <input
              type="checkbox"
              id="Do Not Pull Waitlist units:"
              name="Do Not Pull Waitlist units:"
              checked={DoNotPullWaitlistUnits}
              onChange={(e) => setDoNotPullWaitlistUnits(e.target.checked)}
            />
          </div>
        </div>

        <SubTitle extraClass="subTitleLeft" titleText="Payments Settings" />
        
        <div style={{ textAlign: "right" }}>
          <div>
            <label htmlFor="PsID Logging Type:">PsID Logging Type:</label>
            <select
              id="PsID Logging Type:"
              name="PsID Logging Type:"
              value={PsIDLoggingType}
              onChange={(e) => setPsIDLoggingType(e.target.value)}
            >
              <option value="PsDatFile">PsDatFile</option>
              <option value="PsSqlServer">PsSqlServer</option>
              <option value="PsSqlite">PsSqlite</option>
            </select>
          </div>
          <div>
            <label htmlFor="Payment behaviour like Yardi:">Payment behaviour like Yardi:</label>
            <input
              type="checkbox"
              id="Payment behaviour like Yardi:"
              name="Payment behaviour like Yardi:"
              checked={PaymentBehaviourLikeYardi}
              onChange={(e) => setPaymentBehaviourLikeYardi(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Include HAP Transactions in Resident Ledger:">Include HAP Transactions in Resident Ledger:</label>
            <input
              type="checkbox"
              id="Include HAP Transactions in Resident Ledger:"
              name="Include HAP Transactions in Resident Ledger:"
              checked={IncludeHAPTransactionsInResidentLedger}
              onChange={(e) => setIncludeHAPTransactionsInResidentLedger(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Don't Post Payment Batches:">Don't Post Payment Batches:</label>
            <input
              type="checkbox"
              id="Don't Post Payment Batches:"
              name="Don't Post Payment Batches:"
              checked={DontPostPaymentBatches}
              onChange={(e) => setDontPostPaymentBatches(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Mark 0 receipt as pre payment for payment allocations:">Mark 0 receipt as pre payment for payment allocations:</label>
            <input
              type="checkbox"
              id="Mark 0 receipt as pre payment for payment allocations:"
              name="Mark 0 receipt as pre payment for payment allocations:"
              checked={Mark0ReceiptAsPrePaymentForPaymentAllocations}
              onChange={(e) => setMark0ReceiptAsPrePaymentForPaymentAllocations(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Display unit numbers in resident ledger:">Display unit numbers in resident ledger:</label>
            <input
              type="checkbox"
              id="Display unit numbers in resident ledger:"
              name="Display unit numbers in resident ledger:"
              checked={DisplayUnitNumbersInResidentLedger}
              onChange={(e) => setDisplayUnitNumbersInResidentLedger(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Prepay 0 receipt allocation post month window (months):">Prepay 0 receipt allocation post month window (months):</label>
            <input
              type="text"
              id="Prepay 0 receipt allocation post month window (months):"
              name="Prepay 0 receipt allocation post month window (months):"
              value={Prepay0ReceiptAllocationPostMonthWindow}
              onChange={(e) => setPrepay0ReceiptAllocationPostMonthWindow(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Don't Create Default Application Charges:">Don't Create Default Application Charges:</label>
            <input
              type="checkbox"
              id="Don't Create Default Application Charges:"
              name="Don't Create Default Application Charges:"
              checked={DontCreateDefaultApplicationCharges}
              onChange={(e) => setDontCreateDefaultApplicationCharges(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Create GJ Entry For InterCo Account:">Create GJ Entry For InterCo Account:</label>
            <input
              type="checkbox"
              id="Create GJ Entry For InterCo Account:"
              name="Create GJ Entry For InterCo Account:"
              checked={CreateGJEntryForInterCoAccount}
              onChange={(e) => setCreateGJEntryForInterCoAccount(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Use Charge Code AR Account For New Charges:">Use Charge Code AR Account For New Charges:</label>
            <input
              type="checkbox"
              id="Use Charge Code AR Account For New Charges:"
              name="Use Charge Code AR Account For New Charges:"
              checked={UseChargeCodeARAccountForNewCharges}
              onChange={(e) => setUseChargeCodeARAccountForNewCharges(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Post Sale Tax For Charge:">Post Sale Tax For Charge:</label>
            <input
              type="checkbox"
              id="Post Sale Tax For Charge:"
              name="Post Sale Tax For Charge:"
              checked={PostSaleTaxForCharge}
              onChange={(e) => setPostSaleTaxForCharge(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Pull Non System Charge Codes:">Pull Non System Charge Codes:</label>
            <input
              type="checkbox"
              id="Pull Non System Charge Codes:"
              name="Pull Non System Charge Codes:"
              checked={PullNonSystemChargeCodes}
              onChange={(e) => setPullNonSystemChargeCodes(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Rent cycle for next month starts after day:">Rent cycle for next month starts after day:</label>
            <select
              id="Rent cycle for next month starts after day:"
              name="Rent cycle for next month starts after day:"
              value={RentCycleForNextMonthStartsAfterDay}
              onChange={(e) => setRentCycleForNextMonthStartsAfterDay(e.target.value)}
            >
              {[...Array(31)].map((_, i) => (
                <option key={i + 1} value={String(i + 1)}>{i + 1}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="Yardi scanned cheque image Path:">Yardi scanned cheque image Path:</label>
            <input
              type="text"
              id="Yardi scanned cheque image Path:"
              name="Yardi scanned cheque image Path:"
              value={YardiScannedChequeImagePath}
              onChange={(e) => setYardiScannedChequeImagePath(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Donot Allocate Charges to Prepayments:">Donot Allocate Charges to Prepayments:</label>
            <input
              type="checkbox"
              id="Donot Allocate Charges to Prepayments:"
              name="Donot Allocate Charges to Prepayments:"
              checked={DontAllocateChargesToPrepayments}
              onChange={(e) => setDontAllocateChargesToPrepayments(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Do Not Accept Application Prepayments:">Do Not Accept Application Prepayments:</label>
            <input
              type="checkbox"
              id="Do Not Accept Application Prepayments:"
              name="Do Not Accept Application Prepayments:"
              checked={DoNotAcceptApplicationPrepayments}
              onChange={(e) => setDoNotAcceptApplicationPrepayments(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Append deposit memo field with Settlement ID:">Append deposit memo field with Settlement ID:</label>
            <input
              type="checkbox"
              id="Append deposit memo field with Settlement ID:"
              name="Append deposit memo field with Settlement ID:"
              checked={AppendDepositMemoFieldWithSettlementID}
              onChange={(e) => setAppendDepositMemoFieldWithSettlementID(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="AP PostMonth same as AR Postmonth in SendPayment:">AP PostMonth same as AR Postmonth in SendPayment:</label>
            <input
              type="checkbox"
              id="AP PostMonth same as AR Postmonth in SendPayment:"
              name="AP PostMonth same as AR Postmonth in SendPayment:"
              checked={APPostMonthSameAsARPostmonthInSendPayment}
              onChange={(e) => setAPPostMonthSameAsARPostmonthInSendPayment(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Lowest Charge Code for Allocation Priority:">Lowest Charge Code for Allocation Priority:</label>
            <input
              type="text"
              id="Lowest Charge Code for Allocation Priority:"
              name="Lowest Charge Code for Allocation Priority:"
              value={LowestChargeCodeForAllocationPriority}
              onChange={(e) => setLowestChargeCodeForAllocationPriority(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Get Bank Account Info Using BankXRef Table:">Get Bank Account Info Using BankXRef Table:</label>
            <input
              type="checkbox"
              id="Get Bank Account Info Using BankXRef Table:"
              name="Get Bank Account Info Using BankXRef Table:"
              checked={GetBankAccountInfoUsingBankXRefTable}
              onChange={(e) => setGetBankAccountInfoUsingBankXRefTable(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Handle zero receipts in return payment call like Yardi:">Handle zero receipts in return payment call like Yardi:</label>
            <input
              type="checkbox"
              id="Handle zero receipts in return payment call like Yardi:"
              name="Handle zero receipts in return payment call like Yardi:"
              checked={HandleZeroReceiptsInReturnPaymentCallLikeYardi}
              onChange={(e) => setHandleZeroReceiptsInReturnPaymentCallLikeYardi(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Custom Writeoffs field:">Custom Writeoffs field:</label>
            <input
              type="text"
              id="Custom Writeoffs field:"
              name="Custom Writeoffs field:"
              value={CustomWriteoffsField}
              onChange={(e) => setCustomWriteoffsField(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Custom Writeoffs values:">Custom Writeoffs values:</label>
            <input
              type="text"
              id="Custom Writeoffs values:"
              name="Custom Writeoffs values:"
              value={CustomWriteoffsValues}
              onChange={(e) => setCustomWriteoffsValues(e.target.value)}
            />
          </div>
        </div>

        <Button
          type="button"
          name="saveImageButton"
          value="Save"
          classes="form_input_button_bar text_align_right bg-none"
          onClick={handleSave}
        />
      </main>
    </div>
  );
}
export default withAuth(Settings);
