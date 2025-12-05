// Customer DTO classes converted from .NET to Node.js
// Import existing classes from other files
const { authentication, cleanInput, formatDate } = require('../../../utils/common');
const { ResultStatus, PsString } = require('../Payments/CPaymentsWsdlItemsDto');

// Additional utility classes
class CommonMethods {
    static CleanInput(input) {
        if (input === null || input === undefined) return '';
        return input.toString().replace(/[^a-zA-Z0-9\s]/g, '');
    }
}

// Define missing classes
class resultStatus {
    constructor() {
        this.messages = '';
        this.successful = true;
        this.TimeTakenInSecs = '';
    }
}

class PsBool {
    constructor() {
        this.Value = false;
    }
}

class PsInt {
    constructor(value = 0) {
        this.Value = value;
    }
}

class PsFloat {
    constructor(value = 0.0) {
        this.Value = value;
    }
}

class companyCustomer {
    constructor() {
        this.remotePrimaryKey = '';
        this.nameFirst = '';
        this.nameLast = '';
        this.emailAddress = '';
        this.phoneNumber = '';
        this.customerStatus = '';
        this.propertyRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = '';
        this.leaseRemotePrimaryKey = '';
        this.secondaryNumber = '';
        this.birthDate = '';
        this.socialSecurityNumber = '';
        this.moveInDate = '';
        this.moveOutDate = '';
        this.leaseStartDate = '';
        this.leaseEndDate = '';
        this.leaseSignDate = '';
        this.appliedDate = '';
        this.approvedDate = '';
        this.customerStatus = '';
        this.leaseTerm = '';
        this.unitNumber = '';
        this.floorPlanGroupName = '';
        this.floorplanRemotePrimaryKey = '';
        this.noOfOccupants = '';
        this.desiredRentMin = '';
        this.desiredRentMax = '';
        this.LeasingAgentID = '';
        this.isWriteOff = '';
        this.isPaymentTransaction = '';
        this.isAffordable = '';
        this.isConventional = '';
        this.isTaxCredit = '';
        this.ExcludedFromCollections = '';
        this.InCollections = '';
        this.companyCustomerRoommates = [];
        this.leaseIntervals = [];
        this.vehicleInfo = [];
        this.leadContacts = [];
        this.rentableItemsReservation = [];
        this.companyLeaseRecurringCharges = [];
        this.companyLeaseTransactions = [];
        this.petInfo = [];
        this.arrRentersInsurance = [];
        this.arrforwardingAddress = [];
    }

    removeInvalidCharacter() {
        // Implementation for cleaning invalid characters
        const cleanInput = (input) => {
            return CommonMethods.CleanInput(input);
        };

        this.remotePrimaryKey = cleanInput(this.remotePrimaryKey);
        this.nameFirst = cleanInput(this.nameFirst);
        this.nameLast = cleanInput(this.nameLast);
        this.emailAddress = cleanInput(this.emailAddress);
        this.phoneNumber = cleanInput(this.phoneNumber);
        this.customerStatus = cleanInput(this.customerStatus);
        this.propertyRemotePrimaryKey = cleanInput(this.propertyRemotePrimaryKey);
        this.unitRemotePrimaryKey = cleanInput(this.unitRemotePrimaryKey);
        this.leaseRemotePrimaryKey = cleanInput(this.leaseRemotePrimaryKey);
        this.secondaryNumber = cleanInput(this.secondaryNumber);
        this.birthDate = cleanInput(this.birthDate);
        this.socialSecurityNumber = cleanInput(this.socialSecurityNumber);
        this.moveInDate = cleanInput(this.moveInDate);
        this.moveOutDate = cleanInput(this.moveOutDate);
        this.leaseStartDate = cleanInput(this.leaseStartDate);
        this.leaseEndDate = cleanInput(this.leaseEndDate);
        this.leaseSignDate = cleanInput(this.leaseSignDate);
        this.appliedDate = cleanInput(this.appliedDate);
        this.approvedDate = cleanInput(this.approvedDate);
        this.leaseTerm = cleanInput(this.leaseTerm);
        this.unitNumber = cleanInput(this.unitNumber);
        this.floorPlanGroupName = cleanInput(this.floorPlanGroupName);
        this.floorplanRemotePrimaryKey = cleanInput(this.floorplanRemotePrimaryKey);
        this.noOfOccupants = cleanInput(this.noOfOccupants);
        this.desiredRentMin = cleanInput(this.desiredRentMin);
        this.desiredRentMax = cleanInput(this.desiredRentMax);
        this.LeasingAgentID = cleanInput(this.LeasingAgentID);
        this.isWriteOff = cleanInput(this.isWriteOff);
        this.isPaymentTransaction = cleanInput(this.isPaymentTransaction);
        this.isAffordable = cleanInput(this.isAffordable);
        this.isConventional = cleanInput(this.isConventional);
        this.ExcludedFromCollections = cleanInput(this.ExcludedFromCollections);
        this.InCollections = cleanInput(this.InCollections);
    }
}

class companyLeaseTransaction {
    constructor() {
        this.remotePrimaryKey = '';
        this.personRemotePrimaryKey = '';
        this.propertyRemotePrimaryKey = '';
        this.chargeCodeRemotePrimaryKey = '';
        this.recurringChargeRemotePrimaryKey = '';
        this.chargeCodeName = '';
        this.transactionDatetime = '';
        this.postMonth = '';
        this.allocatedAmount = 0;
        this.transactionAmount = '';
        this.transactionAmountApplied = '';
        this.transactionAmountDue = '';
        this.transactionLedgerBalance = 0;
        this.transactionCheckNumber = '';
        this.transactionMemo = '';
        this.isPaymentTransaction = '';
        this.isHoldCharge = false;
        this.isDeposit = '';
        this.transactionPostDate = '';
        this.transactionPostMonth = '';
        this.transactionNotes = '';
        this.chargeCodePsId = 0;
        this.bankDepositRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = '';
        this.isDepositPayment = false;
        this.transactionCategoryName = '';
        this.unitNumber = '';
        this.leaseIntervalRemotePrimaryKey = '';
        this.isAdjustment = false;
        this.residentHouseholdID = '';
        this.isOpen = new PsBool();
        this.isWriteOffChg = '0';
        this.ledgerFilterId = '';
        this.ledgerFilterName = '';
        this.leaseRemotePrimaryKey = '';
        this.leaseTransactionDetail = [];
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
        this.propertyRemotePrimaryKey = CommonMethods.CleanInput(this.propertyRemotePrimaryKey);
        this.chargeCodeRemotePrimaryKey = CommonMethods.CleanInput(this.chargeCodeRemotePrimaryKey);
        this.recurringChargeRemotePrimaryKey = CommonMethods.CleanInput(this.recurringChargeRemotePrimaryKey);
        this.chargeCodeName = CommonMethods.CleanInput(this.chargeCodeName);
        this.transactionDatetime = CommonMethods.CleanInput(this.transactionDatetime);
        this.postMonth = CommonMethods.CleanInput(this.postMonth);
        this.transactionAmount = CommonMethods.CleanInput(this.transactionAmount);
        this.transactionAmountApplied = CommonMethods.CleanInput(this.transactionAmountApplied);
        this.transactionAmountDue = CommonMethods.CleanInput(this.transactionAmountDue);
        this.transactionCheckNumber = CommonMethods.CleanInput(this.transactionCheckNumber);
        this.transactionMemo = CommonMethods.CleanInput(this.transactionMemo);
        this.isPaymentTransaction = CommonMethods.CleanInput(this.isPaymentTransaction);
        this.isDeposit = CommonMethods.CleanInput(this.isDeposit);
        this.transactionPostDate = CommonMethods.CleanInput(this.transactionPostDate);
        this.transactionPostMonth = CommonMethods.CleanInput(this.transactionPostMonth);
        this.transactionNotes = CommonMethods.CleanInput(this.transactionNotes);
        this.bankDepositRemotePrimaryKey = CommonMethods.CleanInput(this.bankDepositRemotePrimaryKey);
        this.unitRemotePrimaryKey = CommonMethods.CleanInput(this.unitRemotePrimaryKey);
        this.transactionCategoryName = CommonMethods.CleanInput(this.transactionCategoryName);
        this.unitNumber = CommonMethods.CleanInput(this.unitNumber);
        this.leaseIntervalRemotePrimaryKey = CommonMethods.CleanInput(this.leaseIntervalRemotePrimaryKey);
        this.residentHouseholdID = CommonMethods.CleanInput(this.residentHouseholdID);
        this.isWriteOffChg = CommonMethods.CleanInput(this.isWriteOffChg);
        this.ledgerFilterId = CommonMethods.CleanInput(this.ledgerFilterId);
        this.ledgerFilterName = CommonMethods.CleanInput(this.ledgerFilterName);
        this.leaseRemotePrimaryKey = CommonMethods.CleanInput(this.leaseRemotePrimaryKey);

        if (this.leaseTransactionDetail && this.leaseTransactionDetail.length > 0) {
            this.leaseTransactionDetail.forEach(leaseTransactionDetail => {
                leaseTransactionDetail.removeInvalidCharacter();
            });
        }
    }
}

class CompanyLeaseRecurringCharge {
    constructor() {
        this.remotePrimaryKey = '';
        this.propertyRemotePrimaryKey = '';
        this.personRemotePrimaryKey = '';
        this.chargeCodeRemotePrimaryKey = '';
        this.rentableItemRemotePrimaryKey = '';
        this.chargeStartDate = '';
        this.chargeCodeName = '';
        this.chargeAmount = '';
        this.chargeEndDate = '';
        this.chargeLastPostedOn = '';
        this.transactionCategoryId = 0;
        this.isActive = '';
        this.inactiveDate = '';
        this.residentHouseholdID = '';
        this.extractType = '';
        this.activeDate = '';
        this.leaseRemotePrimaryKey = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.propertyRemotePrimaryKey = CommonMethods.CleanInput(this.propertyRemotePrimaryKey);
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
        this.chargeCodeRemotePrimaryKey = CommonMethods.CleanInput(this.chargeCodeRemotePrimaryKey);
        this.rentableItemRemotePrimaryKey = CommonMethods.CleanInput(this.rentableItemRemotePrimaryKey);
        this.chargeStartDate = CommonMethods.CleanInput(this.chargeStartDate);
        this.chargeCodeName = CommonMethods.CleanInput(this.chargeCodeName);
        this.chargeAmount = CommonMethods.CleanInput(this.chargeAmount);
        this.chargeEndDate = CommonMethods.CleanInput(this.chargeEndDate);
        this.chargeLastPostedOn = CommonMethods.CleanInput(this.chargeLastPostedOn);
        this.isActive = CommonMethods.CleanInput(this.isActive);
        this.inactiveDate = CommonMethods.CleanInput(this.inactiveDate);
        this.residentHouseholdID = CommonMethods.CleanInput(this.residentHouseholdID);
        this.extractType = CommonMethods.CleanInput(this.extractType);
        this.activeDate = CommonMethods.CleanInput(this.activeDate);
        this.leaseRemotePrimaryKey = CommonMethods.CleanInput(this.leaseRemotePrimaryKey);
    }
}

// Result Classes
class getCustomerLedgerResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyLeaseTransactions = [];
        this.companyLeaseRecurringCharges = [];
        this.openingBalance = 0;
        this.ledgerBalance = '';
        this.ledgerBalanceWithoutSubsidyTrans = '';
        this.nextMonthRentCycleDay = '';
        this.displayUnitNumberInResidentLedger = '';
        this.includeUnpostedPayments = '';
        this.includeHapTransactions = '';
    }

    removeInvalidCharacter() {
        try {
            for (let i = 0; i < this.companyLeaseTransactions.length; i++) {
                const companyLeaseTransaction = this.companyLeaseTransactions[i];
                companyLeaseTransaction.removeInvalidCharacter();
            }
            for (let i = 0; i < this.companyLeaseRecurringCharges.length; i++) {
                const companyLeaseRecurringCharge = this.companyLeaseRecurringCharges[i];
                companyLeaseRecurringCharge.removeInvalidCharacter();
            }

            this.ledgerBalance = CommonMethods.CleanInput(this.ledgerBalance);
            this.ledgerBalanceWithoutSubsidyTrans = CommonMethods.CleanInput(this.ledgerBalanceWithoutSubsidyTrans);
            this.nextMonthRentCycleDay = CommonMethods.CleanInput(this.nextMonthRentCycleDay);
            this.displayUnitNumberInResidentLedger = CommonMethods.CleanInput(this.displayUnitNumberInResidentLedger);
            this.includeUnpostedPayments = CommonMethods.CleanInput(this.includeUnpostedPayments);
            this.includeHapTransactions = CommonMethods.CleanInput(this.includeHapTransactions);
        } catch (error) {
            // Handle error silently
        }
    }
}

class getCustomersAddlDataRequestDto {
    constructor(requestCriteria = null) {
        this.authInfo = new authentication();
        this.customerDataTypes = new customerDataTypes();
        
        if (requestCriteria && requestCriteria.authInfo) {
            requestCriteria.authInfo.isIntegrationModeOff = new PsBool();
            requestCriteria.authInfo.isIntegrationModeOff.Value = true;
        }
        
        if (requestCriteria) {
            this.leaseRemotePrimaryKeys = requestCriteria.leaseRemotePrimaryKeys;
            this.customerDataTypes = new customerDataTypes();
            this.customerDataTypes.documentPropRPKS = requestCriteria.propertyRemotePrimaryKeys;
            this.documentRPKs = requestCriteria.documentRPKs;
        }
    }

    static createFromCustomerDataTypes(customerDataTypes, personRemotePrimaryKey, excludeDocumentRemotePrimaryKeys) {
        const dto = new getCustomersAddlDataRequestDto();
        dto.customerDataTypes = customerDataTypes;
        dto.personRemotePrimaryKey = personRemotePrimaryKey;
        dto.excludeDocumentRemotePrimaryKeys = excludeDocumentRemotePrimaryKeys;
        return dto;
    }
}

class documentDetails {
    constructor() {
        this.personRemotePrimaryKey = '';
        this.documentRPK = '';
        this.documentPath = '';
        this.documentName = '';
        this.documentDate = '';
        this.attachmentTypeName = '';
    }
}

class updateCustomerResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.arrRentersInsurance = [];
        this.customerVehicles = [];
        this.customerMemos = [];
        this.personRemotePrimaryKey = '';
        this.prospectRemotePrimaryKey = '';
    }
}

class updateLeadResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyOccupants = [];
        this.nameFirst = '';
        this.nameLast = '';
        this.applicantRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = 0;
    }
}

class getCustomersResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyCustomers = [];
        this.containsHistoricalData = false;
    }

    removeInvalidCharacter() {
        try {
            for (let i = 0; i < this.companyCustomers.length; i++) {
                const companyCustomer = this.companyCustomers[i];
                companyCustomer.removeInvalidCharacter();
            }
        } catch (error) {
            // Handle error silently
        }
    }
}

class getCustomerWithOpenLedgerResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyCustomers = [];
        this.companyLeaseTransactions = [];
    }
}

class customerWithBalanceDue {
    constructor() {
        this.remotePrimaryKey = '';
        this.nameFirst = '';
        this.nameLast = '';
        this.secondaryNumber = '';
        this.propertyRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = '';
        this.unitNumber = '';
        this.balanceDue = 0;
        this.leaseStartDate = '';
        this.leaseEndDate = '';
        this.customerStatus = '';
    }
}

class getCustomersWithBalanceDueResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.customersWithBalanceDue = [];
        this.newCustomers = [];
        this.ledgerBalance = '';
        this.ledgerBalanceWithoutSubsidyTrans = '';
        this.nextMonthRentCycleDay = '';
        this.displayUnitNumberInResidentLedger = '';
        this.includeUnpostedPayments = '';
        this.includeHapTransactions = '';
    }
}

class sendProspectResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.nameLast = '';
        this.nameFirst = '';
        this.secondaryNumber = '';
        this.prospectRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = 0;
    }
}

class sendLeadContactResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.remotePrimaryKey = '';
    }
}

class updateLeadContactResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.remotePrimaryKey = '';
    }
}

class sendApplicantResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyOccupants = [];
        this.nameFirst = '';
        this.nameLast = '';
        this.secondaryNumber = '';
        this.unitRemotePrimaryKey = 0;
        this.unitNumber = '';
        this.applicantRemotePrimaryKey = 0;
        this.prospectRemotePrimaryKey = '';
    }
}

class renewingCustomer {
    constructor() {
        this.leaseProposals = [];
        this.customerRemotePrimaryKey = '';
        this.customerSecondaryNumber = '';
        this.customerFirstName = '';
        this.customerLastName = '';
    }
}

class leaseProposal {
    constructor() {
        this.leaseCharges = [];
        this.remotePrimaryKey = '';
        this.offerDate = '';
        this.proposedRent = '';
        this.minLeaseTerm = '';
        this.maxLeaseTerm = '';
        this.leasingAgent = '';
    }
}

class leaseCharge {
    constructor() {
        this.remotePrimaryKey = '';
        this.existingScheduledChargeRemotePrimaryKey = '';
        this.chargeCodeRemotePrimaryKey = '';
        this.chargeStartDate = '';
        this.chargeEndDate = '';
        this.proposedAmount = '';
        this.proposedIncrease = '';
        this.isPercentageIncrease = false;
    }
}

class leaseRenewal {
    constructor() {
        this.renewedLeaseCharges = [];
        this.leaseRemotePrimaryKey = '';
        this.leaseRenewalDate = '';
        this.leaseRenewalAgent = '';
        this.renewedLeaseStartDate = '';
        this.renewedLeaseEndDate = '';
        this.renewedLeaseTerm = '';
        this.renewedRent = '';
    }
}

class renewedLeaseCharge {
    constructor() {
        this.chargeCodeRemotePrimaryKey = '';
        this.proposedAmount = '';
    }
}

class getRenewingCustomersResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.renewingCustomers = [];
    }

    assignRenewingCustomerFromDataReader(objDataReader) {
        const _renewingCustomers = [];
        const _oRenewingCustomers = new Map();
        const _oleaseProposals = new Map();
        const _oRenewingProposals = new Map();

        try {
            while (objDataReader.read()) {
                const _renewingCustomer = new renewingCustomer();
                const _leaseCharge = new leaseCharge();
                const _leaseProposal = new leaseProposal();

                if (objDataReader["remotePrimaryKey"] != null && objDataReader["remotePrimaryKey"] !== undefined && objDataReader["remotePrimaryKey"].toString().trim() !== '') {
                    if (!_oRenewingProposals.has(objDataReader["remotePrimaryKey"])) {
                        if (objDataReader["remotePrimaryKey"] != null && objDataReader["remotePrimaryKey"] !== undefined && objDataReader["remotePrimaryKey"].toString().trim() !== '') {
                            _leaseProposal.remotePrimaryKey = objDataReader["remotePrimaryKey"].toString();
                        }

                        if (objDataReader["offerDate"] != null && objDataReader["offerDate"] !== undefined && objDataReader["offerDate"].toString().trim() !== '') {
                            _leaseProposal.offerDate = objDataReader["offerDate"].toString();
                        }

                        if (objDataReader["proposedRent"] != null && objDataReader["proposedRent"] !== undefined && objDataReader["proposedRent"].toString().trim() !== '') {
                            _leaseProposal.proposedRent = objDataReader["proposedRent"].toString();
                        }

                        if (objDataReader["minLeaseTerm"] != null && objDataReader["minLeaseTerm"] !== undefined && objDataReader["minLeaseTerm"].toString().trim() !== '') {
                            _leaseProposal.minLeaseTerm = objDataReader["minLeaseTerm"].toString();
                        }

                        if (objDataReader["maxLeaseTerm"] != null && objDataReader["maxLeaseTerm"] !== undefined && objDataReader["maxLeaseTerm"].toString().trim() !== '') {
                            _leaseProposal.maxLeaseTerm = objDataReader["maxLeaseTerm"].toString();
                        }

                        if (objDataReader["leasingAgent"] != null && objDataReader["leasingAgent"] !== undefined && objDataReader["leasingAgent"].toString().trim() !== '') {
                            _leaseProposal.leasingAgent = objDataReader["leasingAgent"].toString();
                        }

                        if (!_oRenewingProposals.has(_leaseProposal.remotePrimaryKey)) {
                            _oRenewingProposals.set(_leaseProposal.remotePrimaryKey, _leaseProposal);
                        }
                    }
                }

                // Adding Leasing Charges
                if (objDataReader["chargeCodeRemotePrimaryKey"] != null && objDataReader["chargeCodeRemotePrimaryKey"] !== undefined && objDataReader["chargeCodeRemotePrimaryKey"].toString().trim() !== '') {
                    if (_oRenewingProposals.has(_leaseProposal.remotePrimaryKey)) {
                        let _tmpLeaseProposal = new leaseProposal();
                        let _blnUpdate = false;

                        _tmpLeaseProposal = _oRenewingProposals.get(_leaseProposal.remotePrimaryKey);

                        if (_tmpLeaseProposal != null) {
                            if (_tmpLeaseProposal.leaseCharges != null) {
                                const _leaseCharge = new leaseCharge();

                                if (objDataReader["chargeRemotePrimaryKey"] != null && objDataReader["chargeRemotePrimaryKey"] !== undefined && objDataReader["chargeRemotePrimaryKey"].toString().trim() !== '') {
                                    _leaseCharge.remotePrimaryKey = objDataReader["chargeRemotePrimaryKey"].toString();
                                }

                                if (objDataReader["existScheduledChargeRPK"] != null && objDataReader["existScheduledChargeRPK"] !== undefined && objDataReader["existScheduledChargeRPK"].toString().trim() !== '') {
                                    _leaseCharge.existingScheduledChargeRemotePrimaryKey = objDataReader["existScheduledChargeRPK"].toString();
                                }

                                if (objDataReader["chargeCodeRemotePrimaryKey"] != null && objDataReader["chargeCodeRemotePrimaryKey"] !== undefined && objDataReader["chargeCodeRemotePrimaryKey"].toString().trim() !== '') {
                                    _leaseCharge.chargeCodeRemotePrimaryKey = objDataReader["chargeCodeRemotePrimaryKey"].toString();
                                }

                                if (objDataReader["chargeStartDate"] != null && objDataReader["chargeStartDate"] !== undefined && objDataReader["chargeStartDate"].toString().trim() !== '') {
                                    _leaseCharge.chargeStartDate = objDataReader["chargeStartDate"].toString();
                                }

                                if (objDataReader["chargeEndDate"] != null && objDataReader["chargeEndDate"] !== undefined && objDataReader["chargeEndDate"].toString().trim() !== '') {
                                    _leaseCharge.chargeEndDate = objDataReader["chargeEndDate"].toString();
                                }

                                if (objDataReader["proposedAmount"] != null && objDataReader["proposedAmount"] !== undefined && objDataReader["proposedAmount"].toString().trim() !== '') {
                                    _leaseCharge.proposedAmount = objDataReader["proposedAmount"].toString();
                                }

                                if (objDataReader["proposedIncrease"] != null && objDataReader["proposedIncrease"] !== undefined && objDataReader["proposedIncrease"].toString().trim() !== '') {
                                    _leaseCharge.proposedIncrease = objDataReader["proposedIncrease"].toString();
                                }

                                if (objDataReader["isPercentageIncrease"] != null) {
                                    _leaseCharge.isPercentageIncrease = parseInt(objDataReader["isPercentageIncrease"]) === 1;
                                }

                                _tmpLeaseProposal.leaseCharges.push(_leaseCharge);
                                _blnUpdate = true;
                            }

                            if (_blnUpdate) {
                                _oRenewingProposals.delete(_leaseProposal.remotePrimaryKey);
                                _oRenewingProposals.set(_leaseProposal.remotePrimaryKey, _tmpLeaseProposal);
                            }
                        }
                    }
                }

                if (objDataReader["customerSecondaryNumber"] != null && objDataReader["customerSecondaryNumber"] !== undefined && objDataReader["customerSecondaryNumber"].toString().trim() !== '') {
                    _renewingCustomer.customerSecondaryNumber = objDataReader["customerSecondaryNumber"].toString();
                }

                if (objDataReader["customerRemotePrimaryKey"] != null && objDataReader["customerRemotePrimaryKey"] !== undefined && objDataReader["customerRemotePrimaryKey"].toString().trim() !== '') {
                    _renewingCustomer.customerRemotePrimaryKey = objDataReader["customerRemotePrimaryKey"].toString();
                }

                if (objDataReader["customerFirstName"] != null && objDataReader["customerFirstName"] !== undefined && objDataReader["customerFirstName"].toString().trim() !== '') {
                    _renewingCustomer.customerFirstName = objDataReader["customerFirstName"].toString();
                }

                if (objDataReader["customerLastName"] != null && objDataReader["customerLastName"] !== undefined && objDataReader["customerLastName"].toString().trim() !== '') {
                    _renewingCustomer.customerLastName = objDataReader["customerLastName"].toString();
                }

                if (objDataReader["remotePrimaryKey"] != null && objDataReader["remotePrimaryKey"] !== undefined && objDataReader["remotePrimaryKey"].toString().trim() !== '') {
                    if (!_oRenewingCustomers.has(_renewingCustomer.customerRemotePrimaryKey)) {
                        _renewingCustomer.leaseProposals.push(_oRenewingProposals.get(_leaseProposal.remotePrimaryKey));
                        _oRenewingCustomers.set(_renewingCustomer.customerRemotePrimaryKey, _renewingCustomer);
                    } else {
                        if (!_oRenewingCustomers.get(_renewingCustomer.customerRemotePrimaryKey).leaseProposals.includes(_oRenewingProposals.get(_leaseProposal.remotePrimaryKey))) {
                            _oRenewingCustomers.get(_renewingCustomer.customerRemotePrimaryKey).leaseProposals.push(_oRenewingProposals.get(_leaseProposal.remotePrimaryKey));
                        }
                    }
                }
            }
        } catch (ex) {
            throw new Error("Error While retrieving RenewingCustomer:" + ex.stack);
        } finally {
            if (!objDataReader.isClosed) {
                objDataReader.close();
            }
        }

        try {
            for (const [key, value] of _oRenewingCustomers) {
                this.renewingCustomers.push(value);
            }
        } catch (e) {
            throw new Error("Error While Generating Renewing Customer List:" + e.stack);
        }
    }
}

class executeLeaseResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyLeaseRecurringCharges = [];
        this.leaseDocuments = [];
        this.personRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = 0;
    }
}

class sendDocumentsResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.leaseDocuments = [];
        this.leaseRemotePrimaryKey = '';
    }
}

class customerDataTypes {
    constructor() {
        this.documentPropRPKS = '';
    }
}

class leaseDocument {
    constructor() {
        this.leaseDocumentExtension = '';
        this.leaseDocumentInBase64String = '';
        this.residentVisible = false;
        this.documentId = '';
        this.customerDocumentRPK = '';
        this.documentType = '';
        this.documentName = '';
        this.isUploaded = '';
    }
}

class customerDocument {
    constructor() {
        this.customerDocumentRPK = '';
        this.customerDocumentName = '';
        this.customerDocumentExtension = '';
        this.customerDocumentInBase64String = '';
        this.customerDocumentDate = '';
        this.attachmentTypeName = '';
    }
}

class customerAddlData {
    constructor() {
        this.customerDocuments = [];
        this.roommatesDocuments = [];
        this.personRemotePrimayKey = '';
    }
}

class getLeadsRequestDto {
    constructor(requestCriteria = null) {
        if (requestCriteria && requestCriteria.authInfo) {
            requestCriteria.authInfo.isIntegrationModeOff = new PsBool();
            requestCriteria.authInfo.isIntegrationModeOff.Value = true;
        }
        
        if (requestCriteria) {
            this.propertyRemotePrimaryKey = requestCriteria.propertyRemotePrimaryKey;
            this.guestCardStatus = requestCriteria.guestCardStatus;
            this.fromDate = requestCriteria.fromDate;
            this.leadHistoryFromDate = requestCriteria.leadHistoryFromDate;
            this.differentialQueue = requestCriteria.differentialQueue;
            this.differentialExtension = requestCriteria.differentialExtension;
        }
    }
}

class getLeadsResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyCustomers = [];
    }
}

class getLeadsCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.propertyRemotePrimaryKey = new PsString();
        this.guestCardStatus = new PsString();
        this.fromDate = new PsString();
        this.leadHistoryFromDate = new PsString();
        this.dbBackupFromDate = new PsString();
        this.differentialQueue = new PsString();
        this.differentialExtension = new PsString();
    }
}

class getScreeningInfoRequestDto {
    constructor(requestCriteria = null) {
        if (requestCriteria && requestCriteria.authInfo) {
            requestCriteria.authInfo.isIntegrationModeOff = new PsBool();
            requestCriteria.authInfo.isIntegrationModeOff.Value = true;
        }
        
        if (requestCriteria) {
            this.propertyRemotePrimaryKeyService = requestCriteria.propertyRemotePrimaryKey;
        }
    }

    static createFromParams(remotePrimaryKey, residentRemotePrimaryKey, secondaryNumber, propertyRemotePrimaryKey, isSingleInfo, nameFirst, nameLast) {
        const dto = new getScreeningInfoRequestDto();
        dto.remotePrimaryKey = remotePrimaryKey;
        dto.residentRemotePrimaryKey = residentRemotePrimaryKey;
        dto.secondaryNumber = secondaryNumber;
        dto.propertyRemotePrimaryKey = propertyRemotePrimaryKey;
        dto.isSingleInfo = isSingleInfo;
        dto.nameFirst = nameFirst;
        dto.nameLast = nameLast;
        return dto;
    }
}

class getScreeningInfoCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.propertyRemotePrimaryKey = new PsString();
    }
}

class getCustomerDocumentsResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.customerDocuments = [];
    }
}

class getCustomersAddlDataResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.customersAddlData = [];
    }
}

class getUsersResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.users = [];
        this.userGroups = [];
    }
}

class getUserGroupsResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.userGroups = [];
    }
}

class user {
    constructor() {
        this.nameLast = '';
        this.nameFirst = '';
        this.groupRemotePrimaryKey = '';
        this.propertyRemotePrimaryKey = '';
        this.userRemotePrimaryKey = 0;
        this.sCode = '';
        this.userId = '';
        this.email = '';
    }
}

class userGroup {
    constructor() {
        this.users = [];
        this.groupRemotePrimaryKey = '';
        this.groupCode = '';
        this.groupDescription = '';
    }
}

class OccupantList {
    constructor() {
        this.objOccupant = [];
    }
}

class companyOccupant {
    constructor() {
        this.isOwned = new PsBool();
        this.primaryAddressRent = new PsFloat();
        this.monthlyOtherIncome = new PsFloat();
        this.previousAddressRent = new PsFloat();
        
        this.parentRemotePrimaryKey = '';
        this.remotePrimaryKey = '';
        this.prospectRemotePrimaryKey = '';
        this.nameFirst = '';
        this.nameMiddle = '';
        this.nameLast = '';
        this.nameMaiden = '';
        this.hParentID = 0;
        this.monthlyIncome = '';
        this.primaryStreetLine1 = '';
        this.primaryStreetLine2 = '';
        this.primaryCity = '';
        this.primaryStateCode = '';
        this.primaryPostalCode = '';
        this.primaryAddressResidencyLength = '';
        this.primaryAddressStartDate = '';
        this.primaryAddressReasonForMoving = '';
        this.primaryAddressResidencyType = '';
        this.occupantRelationship = '';
        this.workNumber = '';
        this.phoneNumber = '';
        this.mobileNumber = '';
        this.faxNumber = '';
        this.birthDate = '';
        this.dlNumber = '';
        this.dlStateCode = '';
        this.emailAddress = '';
        this.socialSecurityNumber = '';
        this.notes = '';
        this.previousStreetLine1 = '';
        this.previousStreetLine2 = '';
        this.previousCity = '';
        this.previousStateCode = '';
        this.previousPostalCode = '';
        this.previousAddressResidencyLength = '';
        this.previousAddressStartDate = '';
        this.previousAddressReasonForMoving = '';
        this.employerName = '';
        this.employeeJobTitle = '';
        this.employmentStartDate = '';
        this.employerAddressLine1 = '';
        this.employerAddressLine2 = '';
        this.employerCity = '';
        this.employerStateCode = '';
        this.employerPostalCode = '';
        this.employerPhoneNumber = '';
        this.monthlyOtherIncomeType = '';
        this.emergencyContactName = '';
        this.emergencyContactRelationship = '';
        this.emergencyContactPhoneNumber = '';
        this.emergencyContactFaxNumber = '';
        this.emergencyContactEmail = '';
        this.emergencyContactStreetLine1 = '';
        this.emergencyContactStreetLine2 = '';
        this.emergencyContactCity = '';
        this.emergencyContactStateCode = '';
        this.emergencyContactPostalCode = '';
        this.primaryVehicleType = '';
        this.primaryVehicleColor = '';
        this.primaryVehicleLicensePlateNumber = '';
        this.primaryVehicleStateCode = '';
        this.primaryVehicleModel = '';
        this.primaryVehicleYear = '';
        this.secondaryVehicleType = '';
        this.secondaryVehicleColor = '';
        this.secondaryVehicleLicensePlateNumber = '';
        this.secondaryVehicleStateCode = '';
        this.secondaryVehicleModel = '';
        this.secondaryVehicleYear = '';
        this.salutation = '';
        this.isDeleted = false;
        this.customerStatus = '';
        this.isRentResponsible = '';
    }
}

class reverseCustomerChargeResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.reverseCustomerCharges = [];
    }
}

class customerCharge {
    constructor() {
        this.chargeRemotePrimaryKey = 0;
        this.reverseDate = '';
        this.postMonth = '';
    }
}

class reverseCustomerCharge {
    constructor() {
        this.chargeRemotePrimaryKey = 0;
        this.chargeReverseRemotePrimaryKey = 0;
    }
}

class writeOffCustomerChargeResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.writeOffCustomerCharges = [];
    }
}

class customerChargeToWriteOff {
    constructor() {
        this.chargeRemotePrimaryKey = 0;
        this.writeOffDate = '';
        this.postMonth = '';
        this.writeOffChargeCode = '';
    }
}

class writeOffCustomerCharge {
    constructor() {
        this.chargeRemotePrimaryKey = 0;
        this.chargeWriteOffRemotePrimaryKey = 0;
    }
}

class sendCompanyLeaseTransactionResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyLeaseTransactions = [];
    }
}

class sendScreeningInfoResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.occupantsScreeningInfo = [];
        this.customerRemotePrimaryKey = '';
        this.screeningInfoRemotePrimaryKey = '';
    }
}

class getScreeningInfoResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.screeningInfo = [];
    }
}

class getCustomersRequestDto {
    constructor(requestCriteria = null) {
        this.authInfo = new authentication();
        
        if (requestCriteria && requestCriteria.authInfo) {
            requestCriteria.authInfo.isIntegrationModeOff = new PsBool();
            requestCriteria.authInfo.isIntegrationModeOff.Value = true;
        }
        
        if (requestCriteria) {
            this.authInfo = requestCriteria.authInfo;
            this.propertyRemotePrimaryKeyService = requestCriteria.propertyRemotePrimaryKey;
            this.getSingleCustomer = requestCriteria.getSingleCustomer;
            this.nameFirst = requestCriteria.nameFirst;
            this.nameLast = requestCriteria.nameLast;
            this.emailAddress = requestCriteria.emailAddress;
            this.birthDate = requestCriteria.birthDate;
            this.secondaryNumber = requestCriteria.secondaryNumber;
            this.socialSecurityNumber = requestCriteria.socialSecurityNumber;
            this.customerStatus = requestCriteria.customerStatus;
            this.dobFieldName = requestCriteria.dobFieldName;
            this.dobTableName = requestCriteria.dobTableName;
            this.isSsnTruncated = requestCriteria.isSsnTruncated;
            this.remotePrimaryKeys = requestCriteria.remotePrimaryKeys;
            this.leaseRemotePrimaryKeys = requestCriteria.leaseRemotePrimaryKeys;
            this.beginningBalancesOnly = requestCriteria.beginningBalancesOnly;
            this.includeLedger = requestCriteria.includeLedger;
            this.openItemsOnly = requestCriteria.openItemsOnly;
            this.dbBackupFromDate = requestCriteria.dbBackupFromDate;
            this.propertyRemotePrimaryKeys = requestCriteria.propertyRemotePrimaryKey;
            this.ledgerRetrievalDate = requestCriteria.ledgerRetrievalDate;
            this.differentialQueue = requestCriteria.differentialQueue;
            this.differentialExtension = requestCriteria.differentialExtension;
            this.pullActivityLog = requestCriteria.pullActivityLog;
        }
    }

    static createFromParams(remotePrimaryKey, secondaryNumber, propertyRemotePrimaryKey, propertyRemotePrimaryKeys, getSingleCustomer, nameFirst, nameLast, companyName, emailAddress, birthDate, socialSecurityNumber, customerStatus, dobFieldName, dobTableName, isSsnTruncated, phoneNumber, isDifferential, includeRentersInsurance, getCustomerMemo, isCommercialProperty, pastResidentsDaysLimit, pullActivityLog) {
        const dto = new getCustomersRequestDto();
        dto.remotePrimaryKey = remotePrimaryKey;
        dto.secondaryNumber = secondaryNumber;
        dto.propertyRemotePrimaryKey = propertyRemotePrimaryKey;
        dto.propertyRemotePrimaryKeys = propertyRemotePrimaryKeys;
        dto.getSingleCustomer = getSingleCustomer;
        dto.nameFirst = nameFirst;
        dto.nameLast = nameLast;
        dto.emailAddress = emailAddress;
        dto.birthDate = birthDate;
        dto.socialSecurityNumber = socialSecurityNumber;
        dto.remotePrimaryKey = remotePrimaryKey;
        dto.isSsnTruncated = isSsnTruncated;
        dto.customerStatus = customerStatus;
        dto.dobFieldName = dobFieldName;
        dto.dobTableName = dobTableName;
        dto.phoneNumber = phoneNumber;
        dto.isDifferential = isDifferential;
        dto.includeRentersInsurance = includeRentersInsurance;
        dto.getCustomerMemo = getCustomerMemo;
        dto.isCommercialProperty = isCommercialProperty;
        dto.pastResidentsDaysLimit = pastResidentsDaysLimit;
        dto.pullActivityLog = pullActivityLog;
        return dto;
    }
}

class getCustomersCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.remotePrimaryKeys = new PsString();
        this.leaseRemotePrimaryKeys = new PsString();
        this.secondaryNumber = new PsString();
        this.propertyRemotePrimaryKey = new PsString();
        this.customerStatus = new PsString();
        this.dobFieldName = new PsString();
        this.dobTableName = new PsString();
        this.includeLedger = new PsBool();
        this.beginningBalancesOnly = new PsBool();
        this.openItemsOnly = new PsBool();
        this.getSingleCustomer = new PsBool();
        this.nameFirst = new PsString();
        this.nameLast = new PsString();
        this.emailAddress = new PsString();
        this.birthDate = new PsString();
        this.socialSecurityNumber = new PsString();
        this.isSsnTruncated = new PsBool();
        this.dbBackupFromDate = new PsString();
        this.ledgerRetrievalDate = new PsString();
        this.differentialQueue = new PsString();
        this.differentialExtension = new PsString();
        this.pullActivityLog = new PsBool();
    }
}

class getCustomersAddlDataCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.leaseRemotePrimaryKeys = '';
        this.propertyRemotePrimaryKeys = '';
        this.documentRPKs = '';
    }
}

class updateLeaseResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.applicantRemotePrimaryKey = new PsString();
        this.propertyRemotePrimaryKey = new PsInt();
        this.unitRemotePrimaryKey = new PsInt();
        this.companyOccupants = [];
    }
}

// Additional classes that might be referenced
class rentersInsurance {
    constructor() {
        this.remotePrimaryKey = '';
        this.policyNumber = '';
        this.insuranceCompany = '';
        this.coverageAmount = 0;
        this.effectiveDate = '';
        this.expirationDate = '';
    }
}

class customerMemo {
    constructor() {
        this.remotePrimaryKey = '';
        this.memoText = '';
        this.memoDate = '';
        this.memoType = '';
    }
}

class leaseTransaction {
    constructor() {
        this.remotePrimaryKey = '';
        this.transactionAmount = 0;
        this.transactionDate = '';
        this.transactionType = '';
    }
}

class coOccupantScreeningInfo {
    constructor() {
        this.remotePrimaryKey = '';
        this.screeningInfo = '';
        this.screeningDate = '';
    }
}

class screeningInfo {
    constructor() {
        this.remotePrimaryKey = '';
        this.screeningType = '';
        this.screeningResult = '';
        this.screeningDate = '';
    }
}

// Basic Types classes converted from .NET
class screeningInfo {
    constructor() {
        this.remotePrimaryKey = '';
        this.TenantApplicantId = 0;
        this.secondaryNumber = '';
        this.MitsId = 0;
        this.PersonId = 0;
        this.Active = '';
        this.Title = '';
        this.FirstName = '';
        this.LastName = '';
        this.Spouse = '';
        this.MaidenName = '';
        this.MiddleName = '';
        this.NameSuffix = '';
        this.Birthdate = '';
        this.SocSecNumber = '';
        this.ApplicantType = '';
        this.ApplicantIdentifier = '';
        this.CurrentRent = 0.0;
        this.ConsentObtained = '';
        this.EmploymentStatus = '';
        this.EmploymentType = '';
        this.EmployerName = '';
        this.EmploymentGrossIncome = 0.0;
        this.EmploymentStartDate = '';
        this.EmploymentEndDate = '';
        this.OtherIncomeAmount = 0.0;
        this.OtherIncomeType = '';
        this.Assets = 0.0;
        this.TotalLiabilities = 0.0;
        this.NetWorth = 0.0;
        this.PrimaryAddressType = '';
        this.PreviousAddressType1 = '';
        this.PreviousAddressType2 = '';
        this.PrimaryUnparsedAddress = '';
        this.PreviousUnparsedAddress1 = '';
        this.PreviousUnparsedAddress2 = '';
        this.PrimaryStreetNumber = '';
        this.PreviousStreetNumber1 = '';
        this.PreviousStreetNumber2 = '';
        this.PrimaryStreetName = '';
        this.PreviousStreetName1 = '';
        this.PreviousStreetName2 = '';
        this.PrimaryStreetType = '';
        this.PreviousStreetType1 = '';
        this.PreviousStreetType2 = '';
        this.PrimaryApartmentNumber = '';
        this.PreviousApartmentNumber1 = '';
        this.PreviousApartmentNumber2 = '';
        this.PrimaryCity = '';
        this.PreviousCity1 = '';
        this.PreviousCity2 = '';
        this.PrimaryState = '';
        this.PreviousState1 = '';
        this.PreviousState2 = '';
        this.PrimaryZipcode = '';
        this.PreviousZipcode1 = '';
        this.PreviousZipcode2 = '';
        this.PrimaryDateMoveIn = '';
        this.PreviousDateMoveIn1 = '';
        this.PreviousDateMoveIn2 = '';
        this.PrimaryDateMoveOut = '';
        this.PreviousDateMoveOut1 = '';
        this.PreviousDateMoveOut2 = '';
        this.DriversLicenseId = '';
        this.DriversLicenseState = '';
        this.Guarantor = '';
        this.ReportID = '';
        this.ReportDate = '';
        this.Recommendation = '';
        this.ApplicationDecision = '';
        this.isConsentObtained = false;
        this.personRemotePrimaryKey = '';
        this.reportRemotePrimaryKey = '';
        this.reportDate = '';
        this.recommendation = '';
        this.applicationDecision = '';
    }
}

class coOccupantScreeningInfo {
    constructor() {
        this.customerRemotePrimaryKey = '';
        this.screeningInfoRemotePrimaryKey = '';
        this.monthlyIncome = '';
        this.monthlyOtherIncomeType = '';
        this.monthlyOtherIncome = '';
    }
}

class companyLeaseTransaction {
    constructor() {
        this.depremotePrimaryKey = '';
        this.remotePrimaryKey = -1;
        this.chargeCodePsId = -1;
        this.customerRemotePrimaryKey = '';
        this.propertyRemotePrimaryKey = '';
        this.chargeCodeRemotePrimaryKey = '';
        this.recurringChargeRemotePrimaryKey = '';
        this.transactionDatetime = '';
        this.transactionAmount = '';
        this.transactionAmountApplied = '';
        this.transactionAmountDue = '';
        this.transactionLedgerBalance = '';
        this.transactionCheckNumber = '';
        this.transactionMemo = '';
        this.isPaymentTransaction = false;
        this.isHoldCharge = false;
        this.transactionPostDate = '';
        this.transactionPostMonth = '';
        this.transactionNotes = '';
        this.personRemotePrimaryKey = '';
        this.bankDepositRemotePrimaryKey = '';
        this.chargeCodeName = '';
        this.transactionAmountPaid = '';
        this.isOpen = new PsBool();
        this.isDeposit = '0';
        this.isAdjustment = '0';
        this.isNSF = '0';
        this.isWriteOffChg = '0';
        this.isUnpostedPayment = '';
        this.paymentBatchNumber = '';
        this.additionalNotes = '';
        this.isVoid = '';
    }

    removeInvalidCharacter() {
        this.depremotePrimaryKey = CommonMethods.CleanInput(this.depremotePrimaryKey);
        this.customerRemotePrimaryKey = CommonMethods.CleanInput(this.customerRemotePrimaryKey);
        this.propertyRemotePrimaryKey = CommonMethods.CleanInput(this.propertyRemotePrimaryKey);
        this.chargeCodeRemotePrimaryKey = CommonMethods.CleanInput(this.chargeCodeRemotePrimaryKey);
        this.recurringChargeRemotePrimaryKey = CommonMethods.CleanInput(this.recurringChargeRemotePrimaryKey);
        this.transactionDatetime = CommonMethods.CleanInput(this.transactionDatetime);
        this.transactionAmount = CommonMethods.CleanInput(this.transactionAmount);
        this.transactionAmountApplied = CommonMethods.CleanInput(this.transactionAmountApplied);
        this.transactionAmountDue = CommonMethods.CleanInput(this.transactionAmountDue);
        this.transactionLedgerBalance = CommonMethods.CleanInput(this.transactionLedgerBalance);
        this.transactionCheckNumber = CommonMethods.CleanInput(this.transactionCheckNumber);
        this.transactionMemo = CommonMethods.CleanInput(this.transactionMemo);
        this.transactionPostDate = CommonMethods.CleanInput(this.transactionPostDate);
        this.transactionPostMonth = CommonMethods.CleanInput(this.transactionPostMonth);
        this.transactionNotes = CommonMethods.CleanInput(this.transactionNotes);
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
        this.bankDepositRemotePrimaryKey = CommonMethods.CleanInput(this.bankDepositRemotePrimaryKey);
        this.chargeCodeName = CommonMethods.CleanInput(this.chargeCodeName);
        this.isDeposit = CommonMethods.CleanInput(this.isDeposit);
        this.isAdjustment = CommonMethods.CleanInput(this.isAdjustment);
        this.isNSF = CommonMethods.CleanInput(this.isNSF);
        this.isUnpostedPayment = CommonMethods.CleanInput(this.isUnpostedPayment);
        this.paymentBatchNumber = CommonMethods.CleanInput(this.paymentBatchNumber);
        this.additionalNotes = CommonMethods.CleanInput(this.additionalNotes);
        this.isVoid = CommonMethods.CleanInput(this.isVoid);
        this.transactionAmountPaid = CommonMethods.CleanInput(this.transactionAmountPaid);
        this.isWriteOffChg = CommonMethods.CleanInput(this.isWriteOffChg);
    }
}

class leaseTransaction {
    constructor() {
        this.messages = [];
        this.chargeRemotePrimaryKey = '';
        this.chargeCodeId = 0;
        this.chargeCodePsId = 0;
    }
}

class companyLeaseRecurringCharge {
    constructor() {
        this.remotePrimaryKey = '';
        this.propertyRemotePrimaryKey = '';
        this.chargeCodeRemotePrimaryKey = '';
        this.rentableItemRemotePrimaryKey = '';
        this.chargeMemo = '';
        this.chargeStartDate = '';
        this.chargeLastDate = '';
        this.chargeAmount = 0.0;
        this.chargeFrequency = '';
        this.chargeBeginMonth = '';
        this.chargeLastBill = '';
        this.chargeEndDate = '';
        this.chargeLastPostedOn = '';
        this.chargeInEffect = '';
        this.chargeProposed = '';
        this.isHoldCharge = false;
        this.personRemotePrimaryKey = '';
        this.chargeCodeName = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.propertyRemotePrimaryKey = CommonMethods.CleanInput(this.propertyRemotePrimaryKey);
        this.chargeCodeRemotePrimaryKey = CommonMethods.CleanInput(this.chargeCodeRemotePrimaryKey);
        this.rentableItemRemotePrimaryKey = CommonMethods.CleanInput(this.rentableItemRemotePrimaryKey);
        this.chargeMemo = CommonMethods.CleanInput(this.chargeMemo);
        this.chargeStartDate = CommonMethods.CleanInput(this.chargeStartDate);
        this.chargeLastDate = CommonMethods.CleanInput(this.chargeLastDate);
        this.chargeFrequency = CommonMethods.CleanInput(this.chargeFrequency);
        this.chargeBeginMonth = CommonMethods.CleanInput(this.chargeBeginMonth);
        this.chargeLastBill = CommonMethods.CleanInput(this.chargeLastBill);
        this.chargeEndDate = CommonMethods.CleanInput(this.chargeEndDate);
        this.chargeLastPostedOn = CommonMethods.CleanInput(this.chargeLastPostedOn);
        this.chargeInEffect = CommonMethods.CleanInput(this.chargeInEffect);
        this.chargeProposed = CommonMethods.CleanInput(this.chargeProposed);
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
        this.chargeCodeName = CommonMethods.CleanInput(this.chargeCodeName);
    }
}

class personAddress {
    constructor() {
        this.primaryStreetLine1 = '';
        this.primaryStreetLine2 = '';
        this.primaryStreetLine3 = '';
        this.primaryCity = '';
        this.primaryStateCode = '';
        this.primaryPostalCode = '';
    }
}

class rentersInsurance {
    constructor() {
        this.remotePrimaryKey = '';
        this.customerRemotePrimaryKey = '';
        this.leaseRemotePrimaryKey = '';
        this.insurer = '';
        this.policyNumber = '';
        this.policyTitle = '';
        this.liabilityAmount = 0.0;
        this.dateEffective = '';
        this.dateExpire = '';
        this.dateCancel = '';
        this.notes = '';
        this.renewal = new PsBool();
        this.requiredForMoveIn = new PsBool();
        this.isPmInterestedParty = new PsBool();
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.customerRemotePrimaryKey = CommonMethods.CleanInput(this.customerRemotePrimaryKey);
        this.leaseRemotePrimaryKey = CommonMethods.CleanInput(this.leaseRemotePrimaryKey);
        this.insurer = CommonMethods.CleanInput(this.insurer);
        this.policyNumber = CommonMethods.CleanInput(this.policyNumber);
        this.policyTitle = CommonMethods.CleanInput(this.policyTitle);
        this.dateEffective = CommonMethods.CleanInput(this.dateEffective);
        this.dateExpire = CommonMethods.CleanInput(this.dateExpire);
        this.dateCancel = CommonMethods.CleanInput(this.dateCancel);
        this.notes = CommonMethods.CleanInput(this.notes);
    }
}

class leadContact {
    constructor() {
        this.remotePrimaryKey = '';
        this.applicantRemotePrimaryKey = '';
        this.prospectRemotePrimaryKey = '';
        this.propertyRemotePrimaryKey = '';
        this.contactDate = '';
        this.contactType = '';
        this.eventType = '';
        this.contactResult = '';
        this.resultCode = '';
        this.leasingAgentRemotePrimaryKey = '';
        this.notes = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.applicantRemotePrimaryKey = CommonMethods.CleanInput(this.applicantRemotePrimaryKey);
        this.prospectRemotePrimaryKey = CommonMethods.CleanInput(this.prospectRemotePrimaryKey);
        this.propertyRemotePrimaryKey = CommonMethods.CleanInput(this.propertyRemotePrimaryKey);
        this.contactDate = CommonMethods.CleanInput(this.contactDate);
        this.contactType = CommonMethods.CleanInput(this.contactType);
        this.eventType = CommonMethods.CleanInput(this.eventType);
        this.contactResult = CommonMethods.CleanInput(this.contactResult);
        this.resultCode = CommonMethods.CleanInput(this.resultCode);
        this.leasingAgentRemotePrimaryKey = CommonMethods.CleanInput(this.leasingAgentRemotePrimaryKey);
        this.notes = CommonMethods.CleanInput(this.notes);
    }
}

class leaseInterval {
    constructor() {
        this.remotePrimaryKey = '';
        this.leaseRemotePrimaryKey = '';
        this.leaseStartDate = '';
        this.leaseEndDate = '';
        this.leaseStatus = '';
        this.approvedDate = '';
        this.appliedDate = '';
        this.leaseSignDate = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.leaseRemotePrimaryKey = CommonMethods.CleanInput(this.leaseRemotePrimaryKey);
        this.leaseStartDate = CommonMethods.CleanInput(this.leaseStartDate);
        this.leaseEndDate = CommonMethods.CleanInput(this.leaseEndDate);
        this.leaseStatus = CommonMethods.CleanInput(this.leaseStatus);
        this.approvedDate = CommonMethods.CleanInput(this.approvedDate);
        this.appliedDate = CommonMethods.CleanInput(this.appliedDate);
        this.leaseSignDate = CommonMethods.CleanInput(this.leaseSignDate);
    }
}

class rentableItem {
    constructor() {
        this.remotePrimaryKey = '';
        this.lookupCode = '';
        this.description = '';
        this.rentAmount = '';
        this.reservedDate = '';
        this.startDate = '';
        this.endDate = '';
        this.prospectRemotePrimaryKey = '';
        this.personRemotePrimaryKey = '';
    }
}

class rentableItemReservation extends rentableItem {
    constructor() {
        super();
        this.rentableItemRemotePrimaryKey = '';
    }

    removeInvalidCharacter() {
        this.rentableItemRemotePrimaryKey = CommonMethods.CleanInput(this.rentableItemRemotePrimaryKey);
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.lookupCode = CommonMethods.CleanInput(this.lookupCode);
        this.description = CommonMethods.CleanInput(this.description);
        this.rentAmount = CommonMethods.CleanInput(this.rentAmount);
        this.reservedDate = CommonMethods.CleanInput(this.reservedDate);
        this.startDate = CommonMethods.CleanInput(this.startDate);
        this.endDate = CommonMethods.CleanInput(this.endDate);
        this.prospectRemotePrimaryKey = CommonMethods.CleanInput(this.prospectRemotePrimaryKey);
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
    }
}

class companyCustomer {
    constructor() {
        this.companyCustomerRoommates = [];
        this.leaseIntervals = [];
        this.customerVehicles = [];
        this.leadContacts = [];
        this.companyLeaseRecurringCharges = [];
        this.customerMemos = [];
        this.companyLeaseTransactions = [];
        this.arrRentersInsurance = [];
        this.vehicleInfo = [];
        this.petInfo = [];
        this.transactionAmountDue = '0';
        
        this.remotePrimaryKey = '';
        this.secondaryNumber = '';
        this.propertyRemotePrimaryKey = '';
        this.leaseRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = '';
        this.unitNumber = '';
        this.prospectRemotePrimaryKey = '';
        this.applicantRemotePrimaryKey = '';
        this.nameLast = '';
        this.nameMiddle = '';
        this.nameFirst = '';
        this.companyName = '';
        this.returnedPaymentsCount = 0;
        this.primaryStreetLine1 = '';
        this.primaryStreetLine2 = '';
        this.primaryCity = '';
        this.primaryStateCode = '';
        this.primaryPostalCode = '';
        this.previousStreetLine1 = '';
        this.previousStreetLine2 = '';
        this.previousCity = '';
        this.previousStateCode = '';
        this.previousPostalCode = '';
        this.taxNumber = '';
        this.leaseStartDate = '';
        this.leadCreatedDate = '';
        this.leaseEndDate = '';
        this.moveInDate = '';
        this.moveOutDate = '';
        this.leaseSignDate = '';
        this.approvedDate = '';
        this.lastRenewalDate = '';
        this.dlNumber = '';
        this.workNumber = '';
        this.faxNumber = '';
        this.phoneNumber = '';
        this.mobileNumber = '';
        this.paymentAcceptanceType = '';
        this.emailAddress = '';
        this.birthDate = '';
        this.customerStatus = '';
        this.isEnroll = false;
        this.isApplicationCompleted = '';
        this.isMonthToMonth = false;
        this.leaseTerm = '';
        this.dLState = '';
        this.primaryVehicleType = '';
        this.primaryVehicleColor = '';
        this.primaryVehicleLicensePlateNumber = '';
        this.primaryVehicleStateCode = '';
        this.secondaryVehicleType = '';
        this.secondaryVehicleColor = '';
        this.secondaryVehicleLicensePlateNumber = '';
        this.secondaryVehicleStateCode = '';
        this.emergencyContactName = '';
        this.emergencyRelationship = '';
        this.emergencyPhoneHome = '';
        this.emergencyPhone = '';
        this.emergencyStreetLine1 = '';
        this.emergencyStreetLine2 = '';
        this.emergencyCity = '';
        this.emergencyStateCode = '';
        this.emergencyPostalCode = '';
        this.primaryVehicleModel = '';
        this.primaryVehicleYear = '';
        this.secondaryVehicleModel = '';
        this.secondaryVehicleYear = '';
        this.leasingAgentRemotePrimaryKey = '';
        this.referenceSourceRemotePrimaryKey = '';
        this.idType = '';
        this.dlState = '';
        this.quotedRent = '';
        this.securityDepositCharge = 0.0;
        this.petDepositCharge = 0.0;
        this.lastMonthRentCharge = 0.0;
        this.rentalDepositCharge = 0.0;
        this.preRecDepositCharge = 0.0;
        this.cleaningCharge = 0.0;
        this.cableCharge = 0.0;
        this.furnitureCharge = 0.0;
        this.miscDepositCharge = 0.0;
        this.garageCharge = 0.0;
        this.gender = '';
        this.salutation = '';
        this.notes = '';
        this.isDenied = false;
        this.referenceSourceName = '';
        this.isTransferUnit = false;
        this.username = '';
        this.unitTypeRemotePrimaryKey = '';
        this.applicationStatus = '';
        this.totalDepositHeld = 0;
        this.onNoticeDate = '';
        this.isSodaNotProcessed = false;
        this.moveOutReasonRemotePrimaryKey = '';
        this.roommateStatus = '';
        this.beginningDepositBalance = 0;
        this.beginningLedgerBalance = 0;
        this.maxDepositDateTime = new Date();
        this.totalDepositHeldFromTrans = 0;
        this.annualIncome = '';
        this.annualOtherIncome = '';
        this.previousLeaseRemotePrimaryKey = '';
        this.nextLeaseRemotePrimaryKey = '';
        this.moveOutReasonText = '';
        this.maritalStatus = '';
        this.emergencyContactFirstName = '';
        this.emergencyContactLastName = '';
        this.emergencyContactPhone = '';
        this.emergencyContactMobilePhone = '';
        this.noOfBedrooms = '';
        this.noOfBathrooms = '';
        this.employerName = '';
        this.employeeJobTitle = '';
        this.annualSalary = '';
        this.jobStartDate = '';
        this.jobEndDate = '';
        this.supervisor = '';
        this.employerAddressLine1 = '';
        this.employerAddressLine2 = '';
        this.employerCity = '';
        this.employerStateCode = '';
        this.employerPostalCode = '';
        this.employerPhoneNumber = '';
        this.employerEmail = '';
        this.depositDispositionStatus = '';
        this.isLeaseSigner = false;
        this.residentHouseholdID = '';
        this.prospectNotes = '';
        this.isMiscellaneousIncome = '';
        this.appliedDate = '';
        this.isWriteOff = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.secondaryNumber = CommonMethods.CleanInput(this.secondaryNumber);
        this.propertyRemotePrimaryKey = CommonMethods.CleanInput(this.propertyRemotePrimaryKey);
        this.leaseRemotePrimaryKey = CommonMethods.CleanInput(this.leaseRemotePrimaryKey);
        this.unitRemotePrimaryKey = CommonMethods.CleanInput(this.unitRemotePrimaryKey);
        this.unitNumber = CommonMethods.CleanInput(this.unitNumber);
        this.prospectRemotePrimaryKey = CommonMethods.CleanInput(this.prospectRemotePrimaryKey);
        this.applicantRemotePrimaryKey = CommonMethods.CleanInput(this.applicantRemotePrimaryKey);
        this.nameLast = CommonMethods.CleanInput(this.nameLast);
        this.nameMiddle = CommonMethods.CleanInput(this.nameMiddle);
        this.nameFirst = CommonMethods.CleanInput(this.nameFirst);
        this.companyName = CommonMethods.CleanInput(this.companyName);
        this.primaryStreetLine1 = CommonMethods.CleanInput(this.primaryStreetLine1);
        this.primaryStreetLine2 = CommonMethods.CleanInput(this.primaryStreetLine2);
        this.primaryCity = CommonMethods.CleanInput(this.primaryCity);
        this.primaryStateCode = CommonMethods.CleanInput(this.primaryStateCode);
        this.primaryPostalCode = CommonMethods.CleanInput(this.primaryPostalCode);
        this.taxNumber = CommonMethods.CleanInput(this.taxNumber);
        this.leaseStartDate = CommonMethods.CleanInput(this.leaseStartDate);
        this.leadCreatedDate = CommonMethods.CleanInput(this.leadCreatedDate);
        this.leaseEndDate = CommonMethods.CleanInput(this.leaseEndDate);
        this.moveInDate = CommonMethods.CleanInput(this.moveInDate);
        this.moveOutDate = CommonMethods.CleanInput(this.moveOutDate);
        this.leaseSignDate = CommonMethods.CleanInput(this.leaseSignDate);
        this.lastRenewalDate = CommonMethods.CleanInput(this.lastRenewalDate);
        this.dlNumber = CommonMethods.CleanInput(this.dlNumber);
        this.workNumber = CommonMethods.CleanInput(this.workNumber);
        this.faxNumber = CommonMethods.CleanInput(this.faxNumber);
        this.phoneNumber = CommonMethods.CleanInput(this.phoneNumber);
        this.mobileNumber = CommonMethods.CleanInput(this.mobileNumber);
        this.paymentAcceptanceType = CommonMethods.CleanInput(this.paymentAcceptanceType);
        this.emailAddress = CommonMethods.CleanInput(this.emailAddress);
        this.birthDate = CommonMethods.CleanInput(this.birthDate);
        this.customerStatus = CommonMethods.CleanInput(this.customerStatus);
        this.isApplicationCompleted = CommonMethods.CleanInput(this.isApplicationCompleted);
        this.leaseTerm = CommonMethods.CleanInput(this.leaseTerm);
        this.dLState = CommonMethods.CleanInput(this.dLState);
        this.primaryVehicleType = CommonMethods.CleanInput(this.primaryVehicleType);
        this.primaryVehicleColor = CommonMethods.CleanInput(this.primaryVehicleColor);
        this.primaryVehicleLicensePlateNumber = CommonMethods.CleanInput(this.primaryVehicleLicensePlateNumber);
        this.primaryVehicleStateCode = CommonMethods.CleanInput(this.primaryVehicleStateCode);
        this.secondaryVehicleType = CommonMethods.CleanInput(this.secondaryVehicleType);
        this.secondaryVehicleColor = CommonMethods.CleanInput(this.secondaryVehicleColor);
        this.secondaryVehicleLicensePlateNumber = CommonMethods.CleanInput(this.secondaryVehicleLicensePlateNumber);
        this.secondaryVehicleStateCode = CommonMethods.CleanInput(this.secondaryVehicleStateCode);
        this.emergencyContactName = CommonMethods.CleanInput(this.emergencyContactName);
        this.emergencyRelationship = CommonMethods.CleanInput(this.emergencyRelationship);
        this.emergencyPhoneHome = CommonMethods.CleanInput(this.emergencyPhoneHome);
        this.emergencyPhone = CommonMethods.CleanInput(this.emergencyPhone);
        this.emergencyStreetLine1 = CommonMethods.CleanInput(this.emergencyStreetLine1);
        this.emergencyStreetLine2 = CommonMethods.CleanInput(this.emergencyStreetLine2);
        this.emergencyCity = CommonMethods.CleanInput(this.emergencyCity);
        this.emergencyStateCode = CommonMethods.CleanInput(this.emergencyStateCode);
        this.emergencyPostalCode = CommonMethods.CleanInput(this.emergencyPostalCode);
        this.primaryVehicleModel = CommonMethods.CleanInput(this.primaryVehicleModel);
        this.primaryVehicleYear = CommonMethods.CleanInput(this.primaryVehicleYear);
        this.secondaryVehicleModel = CommonMethods.CleanInput(this.secondaryVehicleModel);
        this.secondaryVehicleYear = CommonMethods.CleanInput(this.secondaryVehicleYear);
        this.leasingAgentRemotePrimaryKey = CommonMethods.CleanInput(this.leasingAgentRemotePrimaryKey);
        this.referenceSourceRemotePrimaryKey = CommonMethods.CleanInput(this.referenceSourceRemotePrimaryKey);
        this.idType = CommonMethods.CleanInput(this.idType);
        this.dlState = CommonMethods.CleanInput(this.dlState);
        this.quotedRent = CommonMethods.CleanInput(this.quotedRent);
        this.gender = CommonMethods.CleanInput(this.gender);
        this.salutation = CommonMethods.CleanInput(this.salutation);
        this.notes = CommonMethods.CleanInput(this.notes);
        this.referenceSourceName = CommonMethods.CleanInput(this.referenceSourceName);
        this.username = CommonMethods.CleanInput(this.username);
        this.unitTypeRemotePrimaryKey = CommonMethods.CleanInput(this.unitTypeRemotePrimaryKey);
        this.applicationStatus = CommonMethods.CleanInput(this.applicationStatus);
        this.onNoticeDate = CommonMethods.CleanInput(this.onNoticeDate);
        this.moveOutReasonRemotePrimaryKey = CommonMethods.CleanInput(this.moveOutReasonRemotePrimaryKey);
        this.roommateStatus = CommonMethods.CleanInput(this.roommateStatus);
        this.annualIncome = CommonMethods.CleanInput(this.annualIncome);
        this.annualOtherIncome = CommonMethods.CleanInput(this.annualOtherIncome);
        this.previousLeaseRemotePrimaryKey = CommonMethods.CleanInput(this.previousLeaseRemotePrimaryKey);
        this.nextLeaseRemotePrimaryKey = CommonMethods.CleanInput(this.nextLeaseRemotePrimaryKey);
        this.moveOutReasonText = CommonMethods.CleanInput(this.moveOutReasonText);
        this.maritalStatus = CommonMethods.CleanInput(this.maritalStatus);
        this.emergencyContactFirstName = CommonMethods.CleanInput(this.emergencyContactFirstName);
        this.emergencyContactLastName = CommonMethods.CleanInput(this.emergencyContactLastName);
        this.emergencyContactPhone = CommonMethods.CleanInput(this.emergencyContactPhone);
        this.emergencyContactMobilePhone = CommonMethods.CleanInput(this.emergencyContactMobilePhone);
        this.noOfBedrooms = CommonMethods.CleanInput(this.noOfBedrooms);
        this.noOfBathrooms = CommonMethods.CleanInput(this.noOfBathrooms);
        this.employerName = CommonMethods.CleanInput(this.employerName);
        this.employeeJobTitle = CommonMethods.CleanInput(this.employeeJobTitle);
        this.annualSalary = CommonMethods.CleanInput(this.annualSalary);
        this.jobStartDate = CommonMethods.CleanInput(this.jobStartDate);
        this.jobEndDate = CommonMethods.CleanInput(this.jobEndDate);
        this.supervisor = CommonMethods.CleanInput(this.supervisor);
        this.employerAddressLine1 = CommonMethods.CleanInput(this.employerAddressLine1);
        this.employerAddressLine2 = CommonMethods.CleanInput(this.employerAddressLine2);
        this.employerCity = CommonMethods.CleanInput(this.employerCity);
        this.employerStateCode = CommonMethods.CleanInput(this.employerStateCode);
        this.employerPostalCode = CommonMethods.CleanInput(this.employerPostalCode);
        this.employerPhoneNumber = CommonMethods.CleanInput(this.employerPhoneNumber);
        this.employerEmail = CommonMethods.CleanInput(this.employerEmail);
        this.depositDispositionStatus = CommonMethods.CleanInput(this.depositDispositionStatus);
        this.residentHouseholdID = CommonMethods.CleanInput(this.residentHouseholdID);
        this.transactionAmountDue = CommonMethods.CleanInput(this.transactionAmountDue);
        this.prospectNotes = CommonMethods.CleanInput(this.prospectNotes);
        this.isMiscellaneousIncome = CommonMethods.CleanInput(this.isMiscellaneousIncome);
        this.appliedDate = CommonMethods.CleanInput(this.appliedDate);
        this.isWriteOff = CommonMethods.CleanInput(this.isWriteOff);

        if (this.companyCustomerRoommates && this.companyCustomerRoommates.length > 0) {
            for (let i = 0; i < this.companyCustomerRoommates.length; i++) {
                const companyCustomerRoommate = this.companyCustomerRoommates[i];
                companyCustomerRoommate.removeInvalidCharacter();
            }
        }
        if (this.leaseIntervals && this.leaseIntervals.length > 0) {
            for (let i = 0; i < this.leaseIntervals.length; i++) {
                const leaseInterval = this.leaseIntervals[i];
                leaseInterval.removeInvalidCharacter();
            }
        }
        if (this.customerVehicles && this.customerVehicles.length > 0) {
            for (let i = 0; i < this.customerVehicles.length; i++) {
                const customerVehicle = this.customerVehicles[i];
                customerVehicle.removeInvalidCharacter();
            }
        }
        if (this.leadContacts && this.leadContacts.length > 0) {
            for (let i = 0; i < this.leadContacts.length; i++) {
                const leadContact = this.leadContacts[i];
                leadContact.removeInvalidCharacter();
            }
        }
        if (this.companyLeaseRecurringCharges && this.companyLeaseRecurringCharges.length > 0) {
            for (let i = 0; i < this.companyLeaseRecurringCharges.length; i++) {
                const companyLeaseRecurringCharge = this.companyLeaseRecurringCharges[i];
                companyLeaseRecurringCharge.removeInvalidCharacter();
            }
        }
        if (this.customerMemos && this.customerMemos.length > 0) {
            for (let i = 0; i < this.customerMemos.length; i++) {
                const customerMemo = this.customerMemos[i];
                customerMemo.removeInvalidCharacter();
            }
        }
        if (this.companyLeaseTransactions && this.companyLeaseTransactions.length > 0) {
            for (let i = 0; i < this.companyLeaseTransactions.length; i++) {
                const companyLeaseTransaction = this.companyLeaseTransactions[i];
                companyLeaseTransaction.removeInvalidCharacter();
            }
        }
        if (this.arrRentersInsurance && this.arrRentersInsurance.length > 0) {
            for (let i = 0; i < this.arrRentersInsurance.length; i++) {
                const rentersInsurance = this.arrRentersInsurance[i];
                rentersInsurance.removeInvalidCharacter();
            }
        }
        if (this.vehicleInfo && this.vehicleInfo.length > 0) {
            for (let i = 0; i < this.vehicleInfo.length; i++) {
                const customerVehicle = this.vehicleInfo[i];
                customerVehicle.removeInvalidCharacter();
            }
        }
        if (this.petInfo && this.petInfo.length > 0) {
            for (let i = 0; i < this.petInfo.length; i++) {
                const customerPetInfo = this.petInfo[i];
                customerPetInfo.removeInvalidCharacter();
            }
        }
    }

    assignCustomerRoommatesFromDataReader(objDataReader) {
        this.companyCustomerRoommates = [];
        try {
            while (objDataReader.read()) {
                const newCompanyCustomerRoommates = new companyCustomerRoommates();

                newCompanyCustomerRoommates.remotePrimaryKey = objDataReader["remotePrimaryKey"].toString();
                newCompanyCustomerRoommates.secondaryNumber = objDataReader["secondaryNumber"].toString();
                newCompanyCustomerRoommates.customerStatus = objDataReader["customerStatus"].toString();
                newCompanyCustomerRoommates.nameLast = objDataReader["nameLast"].toString();
                newCompanyCustomerRoommates.nameFirst = objDataReader["nameFirst"].toString();
                newCompanyCustomerRoommates.primaryStreetLine1 = objDataReader["primaryStreetLine1"].toString();
                newCompanyCustomerRoommates.primaryStreetLine2 = objDataReader["primaryStreetLine2"].toString();
                newCompanyCustomerRoommates.primaryCity = objDataReader["primaryCity"].toString();
                newCompanyCustomerRoommates.primaryStateCode = objDataReader["primaryStateCode"].toString();
                newCompanyCustomerRoommates.primaryPostalCode = objDataReader["primaryPostalCode"].toString();
                newCompanyCustomerRoommates.taxNumber = objDataReader["taxNumber"].toString();
                newCompanyCustomerRoommates.moveInDate = objDataReader["moveInDate"].toString();
                newCompanyCustomerRoommates.moveOutDate = objDataReader["moveOutDate"].toString();
                newCompanyCustomerRoommates.workNumber = objDataReader["workNumber"].toString();
                newCompanyCustomerRoommates.emailAddress = objDataReader["emailAddress"].toString();
                
                let tempInt = 0;
                const birthDateStr = objDataReader["birthDate"].toString();
                if (parseInt(birthDateStr) && birthDateStr.length === 4) {
                    newCompanyCustomerRoommates.birthDate = "01/01/" + birthDateStr;
                } else {
                    const tempDateTime = new Date(birthDateStr);
                    if (!isNaN(tempDateTime.getTime())) {
                        newCompanyCustomerRoommates.birthDate = formatDate(tempDateTime);
                    }
                }
                
                newCompanyCustomerRoommates.dlNumber = objDataReader["dlNumber"].toString();
                newCompanyCustomerRoommates.isEnroll = Boolean(objDataReader["isEnroll"]);
                this.companyCustomerRoommates.push(newCompanyCustomerRoommates);
            }
        } finally {
            if (!objDataReader.isClosed) {
                objDataReader.close();
            }
        }
    }
}

class customerWithBalanceDue {
    constructor() {
        this.customer = new companyCustomer();
        this.companyLeaseTransactions = [];
        this.companyLeaseRecurringCharges = [];
        this.personRemotePrimaryKey = '';
        this.amountDue = 0.0;
        this.customerStatus = '';
        this.paymentAcceptanceType = '';
        this.openingBalance = 0.0;
    }
}

class companyCustomerRoommates {
    constructor() {
        this.remotePrimaryKey = '';
        this.secondaryNumber = '';
        this.applicantRemotePrimaryKey = '';
        this.nameLast = '';
        this.nameMiddle = '';
        this.nameFirst = '';
        this.username = '';
        this.primaryStreetLine1 = '';
        this.primaryStreetLine2 = '';
        this.primaryCity = '';
        this.primaryStateCode = '';
        this.primaryPostalCode = '';
        this.taxNumber = '';
        this.moveInDate = '';
        this.moveOutDate = '';
        this.dlNumber = '';
        this.workNumber = '';
        this.phoneNumber = '';
        this.mobileNumber = '';
        this.emailAddress = '';
        this.birthDate = '';
        this.customerStatus = '';
        this.customerRelationship = '';
        this.isEnroll = false;
        this.isRentResponsible = false;
        this.salutation = '';
        this.prospectRemotePrimaryKey = '';
        this.leaseSignDate = '';
        this.leaseRemotePrimaryKey = '';
        this.roommateStatus = '';
        this.parentProspectRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = '';
        this.unitNumber = '';
        this.isDeleted = '';
        this.ioccupanttype = '';
        this.gender = '';
        this.maritalStatus = '';
        this.previousStreetLine1 = '';
        this.previousStreetLine2 = '';
        this.previousCity = '';
        this.previousStateCode = '';
        this.previousPostalCode = '';
        this.employerName = '';
        this.employeeJobTitle = '';
        this.annualSalary = '';
        this.jobStartDate = '';
        this.jobEndDate = '';
        this.supervisor = '';
        this.employerAddressLine1 = '';
        this.employerAddressLine2 = '';
        this.employerCity = '';
        this.employerStateCode = '';
        this.employerPostalCode = '';
        this.employerPhoneNumber = '';
        this.employerEmail = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.secondaryNumber = CommonMethods.CleanInput(this.secondaryNumber);
        this.applicantRemotePrimaryKey = CommonMethods.CleanInput(this.applicantRemotePrimaryKey);
        this.nameLast = CommonMethods.CleanInput(this.nameLast);
        this.nameMiddle = CommonMethods.CleanInput(this.nameMiddle);
        this.nameFirst = CommonMethods.CleanInput(this.nameFirst);
        this.username = CommonMethods.CleanInput(this.username);
        this.primaryStreetLine1 = CommonMethods.CleanInput(this.primaryStreetLine1);
        this.primaryStreetLine2 = CommonMethods.CleanInput(this.primaryStreetLine2);
        this.primaryCity = CommonMethods.CleanInput(this.primaryCity);
        this.primaryStateCode = CommonMethods.CleanInput(this.primaryStateCode);
        this.primaryPostalCode = CommonMethods.CleanInput(this.primaryPostalCode);
        this.taxNumber = CommonMethods.CleanInput(this.taxNumber);
        this.moveInDate = CommonMethods.CleanInput(this.moveInDate);
        this.moveOutDate = CommonMethods.CleanInput(this.moveOutDate);
        this.dlNumber = CommonMethods.CleanInput(this.dlNumber);
        this.workNumber = CommonMethods.CleanInput(this.workNumber);
        this.phoneNumber = CommonMethods.CleanInput(this.phoneNumber);
        this.mobileNumber = CommonMethods.CleanInput(this.mobileNumber);
        this.emailAddress = CommonMethods.CleanInput(this.emailAddress);
        this.birthDate = CommonMethods.CleanInput(this.birthDate);
        this.customerStatus = CommonMethods.CleanInput(this.customerStatus);
        this.customerRelationship = CommonMethods.CleanInput(this.customerRelationship);
        this.salutation = CommonMethods.CleanInput(this.salutation);
        this.prospectRemotePrimaryKey = CommonMethods.CleanInput(this.prospectRemotePrimaryKey);
        this.leaseSignDate = CommonMethods.CleanInput(this.leaseSignDate);
        this.leaseRemotePrimaryKey = CommonMethods.CleanInput(this.leaseRemotePrimaryKey);
        this.roommateStatus = CommonMethods.CleanInput(this.roommateStatus);
        this.parentProspectRemotePrimaryKey = CommonMethods.CleanInput(this.parentProspectRemotePrimaryKey);
        this.unitRemotePrimaryKey = CommonMethods.CleanInput(this.unitRemotePrimaryKey);
        this.unitNumber = CommonMethods.CleanInput(this.unitNumber);
        this.ioccupanttype = CommonMethods.CleanInput(this.ioccupanttype);
        this.gender = CommonMethods.CleanInput(this.gender);
        this.maritalStatus = CommonMethods.CleanInput(this.maritalStatus);
        this.previousStreetLine1 = CommonMethods.CleanInput(this.previousStreetLine1);
        this.previousStreetLine2 = CommonMethods.CleanInput(this.previousStreetLine2);
        this.previousCity = CommonMethods.CleanInput(this.previousCity);
        this.previousPostalCode = CommonMethods.CleanInput(this.previousPostalCode);
        this.previousStateCode = CommonMethods.CleanInput(this.previousStateCode);
        this.employerName = CommonMethods.CleanInput(this.employerName);
        this.employeeJobTitle = CommonMethods.CleanInput(this.employeeJobTitle);
        this.annualSalary = CommonMethods.CleanInput(this.annualSalary);
        this.jobStartDate = CommonMethods.CleanInput(this.jobStartDate);
        this.jobEndDate = CommonMethods.CleanInput(this.jobEndDate);
        this.supervisor = CommonMethods.CleanInput(this.supervisor);
        this.employerAddressLine1 = CommonMethods.CleanInput(this.employerAddressLine1);
        this.employerCity = CommonMethods.CleanInput(this.employerCity);
        this.employerAddressLine2 = CommonMethods.CleanInput(this.employerAddressLine2);
        this.employerStateCode = CommonMethods.CleanInput(this.employerStateCode);
        this.employerPostalCode = CommonMethods.CleanInput(this.employerPostalCode);
        this.employerPhoneNumber = CommonMethods.CleanInput(this.employerPhoneNumber);
        this.employerEmail = CommonMethods.CleanInput(this.employerEmail);
    }
}

// Additional classes from the latest .NET code
class customerVehicle {
    constructor() {
        this.remotePrimaryKey = '';
        this.personRemotePrimaryKey = '';
        this.sequenceId = '';
        this.personName = '';
        this.vehicleLicensePlateNumber = '';
        this.vehicleYear = '';
        this.vehicleMake = '';
        this.vehicleType = '';
        this.vehicleModel = '';
        this.vehicleStateCode = '';
        this.primaryCity = '';
        this.vehicleColor = '';
        this.sspace = '';
        this.sgarage = '';
        this.spermit = '';
        this.sstorage = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
        this.sequenceId = CommonMethods.CleanInput(this.sequenceId);
        this.personName = CommonMethods.CleanInput(this.personName);
        this.vehicleLicensePlateNumber = CommonMethods.CleanInput(this.vehicleLicensePlateNumber);
        this.vehicleYear = CommonMethods.CleanInput(this.vehicleYear);
        this.vehicleMake = CommonMethods.CleanInput(this.vehicleMake);
        this.vehicleType = CommonMethods.CleanInput(this.vehicleType);
        this.vehicleModel = CommonMethods.CleanInput(this.vehicleModel);
        this.vehicleStateCode = CommonMethods.CleanInput(this.vehicleStateCode);
        this.primaryCity = CommonMethods.CleanInput(this.primaryCity);
        this.vehicleColor = CommonMethods.CleanInput(this.vehicleColor);
        this.sspace = CommonMethods.CleanInput(this.sspace);
        this.sgarage = CommonMethods.CleanInput(this.sgarage);
        this.spermit = CommonMethods.CleanInput(this.spermit);
        this.sstorage = CommonMethods.CleanInput(this.sstorage);
    }
}

class customerPhoneLables {
    constructor() {
        this.strWorkLabel = '';
        this.strFaxLabel = '';
        this.strHomeLabel = '';
        this.strMobileLabel = '';
    }

    assignCustomerPhoneLabelsFromDataReader(PhoneLabelRows) {
        while (PhoneLabelRows.read()) {
            const strPhoneLable = PhoneLabelRows["text"].toString().toLowerCase();
            const element = parseInt(PhoneLabelRows["element"]);
            
            switch (strPhoneLable) {
                case "work":
                case "office":
                    switch (element) {
                        case 0:
                            this.strWorkLabel = "SPHONENUM0";
                            break;
                        case 1:
                            this.strWorkLabel = "SPHONENUM1";
                            break;
                        case 2:
                            this.strWorkLabel = "SPHONENUM2";
                            break;
                        case 3:
                            this.strWorkLabel = "SPHONENUM3";
                            break;
                    }
                    break;

                case "home":
                    switch (element) {
                        case 0:
                            this.strHomeLabel = "SPHONENUM0";
                            break;
                        case 1:
                            this.strHomeLabel = "SPHONENUM1";
                            break;
                        case 2:
                            this.strHomeLabel = "SPHONENUM2";
                            break;
                        case 3:
                            this.strHomeLabel = "SPHONENUM3";
                            break;
                    }
                    break;

                case "fax":
                    switch (element) {
                        case 0:
                            this.strFaxLabel = "SPHONENUM0";
                            break;
                        case 1:
                            this.strFaxLabel = "SPHONENUM1";
                            break;
                        case 2:
                            this.strFaxLabel = "SPHONENUM2";
                            break;
                        case 3:
                            this.strFaxLabel = "SPHONENUM3";
                            break;
                    }
                    break;

                case "mobile":
                case "cell":
                    switch (element) {
                        case 0:
                            this.strMobileLabel = "SPHONENUM0";
                            break;
                        case 1:
                            this.strMobileLabel = "SPHONENUM1";
                            break;
                        case 2:
                            this.strMobileLabel = "SPHONENUM2";
                            break;
                        case 3:
                            this.strMobileLabel = "SPHONENUM3";
                            break;
                    }
                    break;
            }
        }
        PhoneLabelRows.close();
    }
}

class customerMemo {
    constructor() {
        this.remotePrimaryKey = '';
        this.personRemotePrimaryKey = '';
        this.field = '';
        this.fileType = '';
        this.note = '';
        this.memoStatus = '';
        this.dateCreated = '';
        this.endDate = '';
        this.eventTypeKey = '';
        this.eventType = '';
        this.eventResult = '';
        this.hStatus = '';
        this.propertyRemotePrimaryKey = '';
        this.unitRemotePrimaryKey = '';
        this.unitTypeRemotePrimaryKey = '';
        this.leasingAgentName = '';
        this.subject = '';
        this.time = '';
        this.employeeRemotePrimaryKey = '';
        this.calendar = '';
        this.notification = '';
        this.action = '';
        this.actionStatus = '';
        this.actionDate = '';
        this.noteType = '';
        this.noteDesp = '';
        this.psId = '';
        this.unitNumber = '';
    }

    removeInvalidCharacter() {
        this.remotePrimaryKey = CommonMethods.CleanInput(this.remotePrimaryKey);
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
        this.field = CommonMethods.CleanInput(this.field);
        this.fileType = CommonMethods.CleanInput(this.fileType);
        this.note = CommonMethods.CleanInput(this.note);
        this.memoStatus = CommonMethods.CleanInput(this.memoStatus);
        this.dateCreated = CommonMethods.CleanInput(this.dateCreated);
        this.endDate = CommonMethods.CleanInput(this.endDate);
        this.eventTypeKey = CommonMethods.CleanInput(this.eventTypeKey);
        this.eventType = CommonMethods.CleanInput(this.eventType);
        this.eventResult = CommonMethods.CleanInput(this.eventResult);
        this.hStatus = CommonMethods.CleanInput(this.hStatus);
        this.propertyRemotePrimaryKey = CommonMethods.CleanInput(this.propertyRemotePrimaryKey);
        this.unitRemotePrimaryKey = CommonMethods.CleanInput(this.unitRemotePrimaryKey);
        this.unitTypeRemotePrimaryKey = CommonMethods.CleanInput(this.unitTypeRemotePrimaryKey);
        this.leasingAgentName = CommonMethods.CleanInput(this.leasingAgentName);
        this.subject = CommonMethods.CleanInput(this.subject);
        this.time = CommonMethods.CleanInput(this.time);
        this.employeeRemotePrimaryKey = CommonMethods.CleanInput(this.employeeRemotePrimaryKey);
        this.calendar = CommonMethods.CleanInput(this.calendar);
        this.notification = CommonMethods.CleanInput(this.notification);
        this.action = CommonMethods.CleanInput(this.action);
        this.actionStatus = CommonMethods.CleanInput(this.actionStatus);
        this.actionDate = CommonMethods.CleanInput(this.actionDate);
        this.noteType = CommonMethods.CleanInput(this.noteType);
        this.noteDesp = CommonMethods.CleanInput(this.noteDesp);
        this.psId = CommonMethods.CleanInput(this.psId);
        this.unitNumber = CommonMethods.CleanInput(this.unitNumber);
    }
}

class customerDepositeCharges {
    constructor() {
        this.securityDepositCharge = '';
        this.petDepositCharge = '';
        this.lastMonthRentCharge = '';
        this.rentalDepositCharge = '';
        this.preRecDepositCharge = '';
        this.cleaningCharge = '';
        this.cableCharge = '';
        this.furnitureCharge = '';
        this.miscDepositCharge = '';
        this.garageCharge = '';
    }

    assignCustomerDepositeChargeLabelsFromDataReader(DepositeChargeLabelRows) {
        while (DepositeChargeLabelRows.read()) {
            const strDepositeChargeLable = DepositeChargeLabelRows["text"].toString().toLowerCase();
            const element = parseInt(DepositeChargeLabelRows["element"]);
            
            switch (strDepositeChargeLable) {
                case "deposit":
                    this.securityDepositCharge = this.getChargeLable(element);
                    break;
                case "pet":
                case "pet deposit":
                    this.petDepositCharge = this.getChargeLable(element);
                    break;
                case "last month rent":
                    this.lastMonthRentCharge = this.getChargeLable(element);
                    break;
                case "retail deposit":
                case "rental deposit":
                    this.rentalDepositCharge = this.getChargeLable(element);
                    break;
                case "pre-rec deposit":
                    this.preRecDepositCharge = this.getChargeLable(element);
                    break;
                case "cleaning":
                    this.cleaningCharge = this.getChargeLable(element);
                    break;
                case "cable":
                    this.cableCharge = this.getChargeLable(element);
                    break;
                case "furniture":
                    this.furnitureCharge = this.getChargeLable(element);
                    break;
                case "misc deposit":
                    this.miscDepositCharge = this.getChargeLable(element);
                    break;
                case "garage":
                    this.garageCharge = this.getChargeLable(element);
                    break;
            }
        }
        DepositeChargeLabelRows.close();
    }

    getChargeLable(rowNumber) {
        let depositChargeLable = '';
        switch (rowNumber) {
            case 0:
                depositChargeLable = "SDEPOSIT0";
                break;
            case 1:
                depositChargeLable = "SDEPOSIT1";
                break;
            case 2:
                depositChargeLable = "SDEPOSIT2";
                break;
            case 3:
                depositChargeLable = "SDEPOSIT3";
                break;
            case 4:
                depositChargeLable = "SDEPOSIT4";
                break;
            case 5:
                depositChargeLable = "SDEPOSIT5";
                break;
            case 6:
                depositChargeLable = "SDEPOSIT6";
                break;
            case 7:
                depositChargeLable = "SDEPOSIT7";
                break;
            case 8:
                depositChargeLable = "SDEPOSIT8";
                break;
            case 9:
                depositChargeLable = "SDEPOSIT9";
                break;
        }
        return depositChargeLable;
    }
}

class getUsersRequestDto {
    constructor(requestCriteria = null) {
        if (requestCriteria && requestCriteria.authInfo) {
            requestCriteria.authInfo.isIntegrationModeOff = new PsBool();
            requestCriteria.authInfo.isIntegrationModeOff.Value = true;
        }
        
        if (requestCriteria) {
            this.propertyRemotePrimaryKeys = requestCriteria.propertyRemotePrimaryKeys;
        }
    }

    static createFromParams(userRemotePrimaryKey, userName, groupRemotePrimaryKey, propertyRemotePrimaryKeys) {
        const dto = new getUsersRequestDto();
        dto.userRemotePrimaryKey = userRemotePrimaryKey;
        dto.userName = userName;
        dto.groupRemotePrimaryKey = groupRemotePrimaryKey;
        dto.propertyRemotePrimaryKeys = propertyRemotePrimaryKeys;
        return dto;
    }
}

class getUsersCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.propertyRemotePrimaryKeys = '';
    }
}

class customerTenantLables {
    constructor() {
        this.strBirthDateField = null;
        this.strGenderField = null;
    }

    assignCustomerTenantLabelsFromDataReader(TenantLabelRows) {
        let isYOB = false;
        while (TenantLabelRows.read()) {
            const strBirthDateLable = TenantLabelRows["text"].toString().toLowerCase();
            const element = parseInt(TenantLabelRows["element"]);
            
            switch (strBirthDateLable) {
                case "year of birth":
                case "primary resident yob":
                case "birthday":
                case "birth day":
                case "birthday (mm/dd)":
                case "birthdate (mm/dd/yyyy)":
                case "birthday (mm/dd/yyyy)":
                case "birthdate":
                case "date of birth":
                case "birth date":
                case "dob (mm/dd/yyyy)":
                case "dob":
                    if (strBirthDateLable === "year of birth" || strBirthDateLable === "primary resident yob") {
                        isYOB = true;
                    }
                    this.strBirthDateField = this.getFieldLabel(element);
                    break;

                case "gender":
                    this.strGenderField = this.getFieldLabel(element);
                    break;
            }
        }
        TenantLabelRows.close();
        return isYOB;
    }

    getFieldLabel(element) {
        switch (element) {
            case 0: return "SFIELDS0";
            case 1: return "SFIELDS1";
            case 2: return "SFIELDS2";
            case 3: return "SFIELDS3";
            case 4: return "SFIELDS4";
            case 5: return "SFIELDS5";
            case 6: return "SFIELDS6";
            case 7: return "SFIELDS7";
            case 8: return "SFIELDS8";
            case 9: return "SFIELDS9";
            case 10: return "SFIELDS10";
            case 11: return "SFIELDS11";
            case 12: return "SFIELDS12";
            case 13: return "SFIELDS13";
            default: return "";
        }
    }
}

class sendApplicantCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.applicantInfo = new ApplicantInfo();
        this.applicantCurrentAddress = new ApplicantAddress();
        this.applicantPreviousAddresses = new ApplicantAddress();
        this.applicantEmergencyContacts = new ApplicantEmergencyContacts();
        this.applicantEmploymentInfo = new ApplicantEmploymentInfo();
        this.customerVehicles = [];
        this.customerPetInfo = [];
        this.companyOccupants = [];
        this.rentableItemSelections = [];
        this.propertyleasingSpecials = [];
        this.leadFirstContact = new leadContact();
    }
}

class ApplicantInfo {
    constructor() {
        this.nameFirst = '';
        this.nameMiddle = '';
        this.nameLast = '';
        this.salutation = '';
        this.nameMaiden = '';
        this.phoneHome = '';
        this.phoneOffice = '';
        this.phoneCell = '';
        this.faxNumber = '';
        this.email = '';
        this.desiredMoveInDate = '';
        this.desiredMoveOutDate = '';
        this.leaseTerm = new PsInt();
        this.referenceSourceRemotePrimaryKey = '';
        this.leasingAgentRemotePrimaryKey = '';
        this.prospectRemotePrimaryKey = '';
        this.havePets = new PsBool();
        this.birthDate = '';
        this.socialSecurityNumber = '';
        this.dlNumber = '';
        this.dlStateCode = '';
        this.desiredRentPriceLow = new PsFloat();
        this.desiredRentPriceHigh = new PsFloat();
        this.desiredBedrooms = new PsFloat();
        this.desiredBathrooms = new PsFloat();
        this.isQuotedRentChanged = new PsBool();
        this.quotedRent = new PsFloat();
        this.notes = '';
        this.resultCode = '';
        this.deDupingDays = new PsInt();
        this.addLeasingSpecialAsConc = new PsBool();
        this.postCharge = new PsBool();
        this.unitHoldUntilDate = '';
        this.gender = '';
    }
}

class ApplicantAddress {
    constructor() {
        this.isOwned = new PsBool();
        this.addressStreetLine1 = '';
        this.addressStreetLine2 = '';
        this.addressStreetLine3 = '';
        this.addressCity = '';
        this.addressStateCode = '';
        this.addressPostalCode = '';
        this.addressStartDate = '';
        this.addressEndDate = '';
        this.addressResidencyLength = '';
        this.addressReasonForMoving = '';
        this.addressRent = new PsFloat();
        this.addressResidencyType = '';
    }
}

class ApplicantEmergencyContacts {
    constructor() {
        this.emergencyContactName = '';
        this.emergencyContactRelationship = '';
        this.emergencyContactPhoneNumber = '';
        this.emergencyContactFaxNumber = '';
        this.emergencyContactEmail = '';
        this.emergencyContactStreetLine1 = '';
        this.emergencyContactStreetLine2 = '';
        this.emergencyContactCity = '';
        this.emergencyContactStateCode = '';
        this.emergencyContactPostalCode = '';
    }
}

class ApplicantEmploymentInfo {
    constructor() {
        this.employerName = '';
        this.employerAddressLine1 = '';
        this.employerAddressLine2 = '';
        this.employerCity = '';
        this.employerStateCode = '';
        this.employerPostalCode = '';
        this.employerPhoneNumber = '';
        this.employerFaxNumber = '';
        this.employerWebAddress = '';
        this.employeeSupervisor = '';
        this.employeeJobTitle = '';
        this.employmentStartDate = '';
        this.employmentEndDate = '';
        this.monthlyIncome = new PsDouble();
        this.monthlyOtherIncome = new PsDouble();
        this.monthlyOtherIncomeType = '';
    }
}

class customerPetInfo {
    constructor() {
        this.isAssistanceAnimal = "0";
        this.personRemotePrimaryKey = '';
        this.sequenceId = '';
        this.personName = '';
        this.petType = '';
        this.petBreed = '';
        this.petName = '';
        this.petSex = '';
        this.petAge = '';
        this.petWeight = '';
        this.petColor = '';
        this.petNotes = '';
        this.petGender = '';
    }

    removeInvalidCharacter() {
        this.personRemotePrimaryKey = CommonMethods.CleanInput(this.personRemotePrimaryKey);
        this.sequenceId = CommonMethods.CleanInput(this.sequenceId);
        this.personName = CommonMethods.CleanInput(this.personName);
        this.petType = CommonMethods.CleanInput(this.petType);
        this.petBreed = CommonMethods.CleanInput(this.petBreed);
        this.petName = CommonMethods.CleanInput(this.petName);
        this.petSex = CommonMethods.CleanInput(this.petSex);
        this.petAge = CommonMethods.CleanInput(this.petAge);
        this.petWeight = CommonMethods.CleanInput(this.petWeight);
        this.petColor = CommonMethods.CleanInput(this.petColor);
        this.petNotes = CommonMethods.CleanInput(this.petNotes);
        this.isAssistanceAnimal = CommonMethods.CleanInput(this.isAssistanceAnimal);
        this.petGender = CommonMethods.CleanInput(this.petGender);
    }
}

class customerRoommatesLabels {
    constructor() {
        this.strMoveInLabel = '';
        this.strMoveOutLabel = '';
        this.strHomeLabel = '';
        this.strCellLabel = '';
        this.strWorkLabel = '';
        this.strBirthDateLabel = '';
        this.strBirthYearLabel = '';
        this.strParkingPermitLabel = '';
        this.strFederalIdLabel = '';
    }

    assignCustomerRoommatesLabelsFromDataReader(PhoneLabelRows) {
        let strRoommateLable = '';
        while (PhoneLabelRows.read()) {
            strRoommateLable = PhoneLabelRows["text"].toString().toLowerCase();
            const element = parseInt(PhoneLabelRows["element"]);
            
            switch (strRoommateLable) {
                case "move-in":
                    this.strMoveInLabel = this.getRoommateLabel(element);
                    break;
                case "move-out":
                    this.strMoveOutLabel = this.getRoommateLabel(element);
                    break;
                case "soc. sec. #":
                case "federal id":
                    this.strFederalIdLabel = this.getRoommateLabel(element);
                    break;
                case "phone number":
                case "home phone":
                    this.strHomeLabel = this.getRoommateLabel(element);
                    break;
                case "cell phone":
                    this.strCellLabel = this.getRoommateLabel(element);
                    break;
                case "work phone":
                    this.strWorkLabel = this.getWorkLabel(element);
                    break;
                case "year of birth":
                case "year of birth (yyyy)":
                case "birthday":
                case "birth day":
                case "birthday (mm/dd)":
                case "birthdate (mm/dd/yyyy)":
                case "birthday (mm/dd/yyyy)":
                case "birthdate":
                case "date of birth":
                case "birth date":
                case "dob (mm/dd/yyyy)":
                case "dob":
                case "dob (mm/dd/yy)":
                    if (strRoommateLable.startsWith("year of birth")) {
                        this.strBirthYearLabel = this.getBirthLabel(element);
                    } else {
                        this.strBirthDateLabel = this.getBirthLabel(element);
                    }
                    break;
                case "parking permit #":
                    this.strParkingPermitLabel = this.getRoommateLabel(element);
                    break;
            }
        }
        PhoneLabelRows.close();
    }

    getRoommateLabel(element) {
        switch (element) {
            case 0: return "DTMOVEIN";
            case 1: return "DTMOVEOUT";
            case 2: return "SPHONENUM0";
            case 3: return "SPHONENUM1";
            case 4: return "SPHONENUM2";
            case 5: return "SPHONENUM3";
            case 6: return "SPHONENUM4";
            case 7: return "SPHONENUM5";
            case 8: return "SPHONENUM6";
            case 9: return "SPHONENUM7";
            case 10: return "SPHONENUM8";
            case 11: return "SPHONENUM9";
            default: return "";
        }
    }

    getWorkLabel(element) {
        switch (element) {
            case 0: return "";
            case 1: return "";
            case 2: return "SPHONENUM0";
            case 3: return "SPHONENUM1";
            case 4: return "SPHONENUM2";
            case 5: return "SPHONENUM3";
            case 6: return "SPHONENUM4";
            case 7: return "SPHONENUM5";
            case 8: return "SPHONENUM6";
            case 9: return "SPHONENUM7";
            case 10: return "SPHONENUM8";
            case 11: return "SPHONENUM9";
            default: return "";
        }
    }

    getBirthLabel(element) {
        switch (element) {
            case 0: return "";
            case 1: return "";
            case 2: return "SPHONENUM0";
            case 3: return "SPHONENUM1";
            case 4: return "SPHONENUM2";
            case 5: return "SPHONENUM3";
            case 6: return "SPHONENUM4";
            case 7: return "SPHONENUM5";
            case 8: return "SPHONENUM6";
            case 9: return "SPHONENUM7";
            case 10: return "SPHONENUM8";
            case 11: return "SPHONENUM9";
            default: return "";
        }
    }
}

class updateLeaseRequestDto {
    constructor() {
        this.authInfo = new authentication();
        this.companyOccupants = [];
    }
}

// Additional utility classes
class PsDouble {
    constructor(value = 0.0) {
        this.Value = value;
    }
}

module.exports = {
    // Result Classes
    getCustomerLedgerResult,
    getCustomersAddlDataRequestDto,
    documentDetails,
    updateCustomerResult,
    updateLeadResult,
    getCustomersResult,
    getCustomerWithOpenLedgerResult,
    customerWithBalanceDue,
    getCustomersWithBalanceDueResult,
    sendProspectResult,
    sendLeadContactResult,
    updateLeadContactResult,
    sendApplicantResult,
    renewingCustomer,
    leaseProposal,
    leaseCharge,
    leaseRenewal,
    renewedLeaseCharge,
    getRenewingCustomersResult,
    executeLeaseResult,
    sendDocumentsResult,
    customerDataTypes,
    leaseDocument,
    customerDocument,
    customerAddlData,
    getLeadsRequestDto,
    getLeadsResult,
    getLeadsCriteria,
    getScreeningInfoRequestDto,
    getScreeningInfoCriteria,
    getCustomerDocumentsResult,
    getCustomersAddlDataResult,
    getUsersResult,
    getUserGroupsResult,
    user,
    userGroup,
    OccupantList,
    companyOccupant,
    reverseCustomerChargeResult,
    customerCharge,
    reverseCustomerCharge,
    writeOffCustomerChargeResult,
    customerChargeToWriteOff,
    writeOffCustomerCharge,
    sendCompanyLeaseTransactionResult,
    sendScreeningInfoResult,
    getScreeningInfoResult,
    getCustomersRequestDto,
    getCustomersCriteria,
    getCustomersAddlDataCriteria,
    updateLeaseResult,
    
    // Basic Types classes
    screeningInfo,
    coOccupantScreeningInfo,
    companyLeaseTransaction,
    leaseTransaction,
    companyLeaseRecurringCharge,
    personAddress,
    rentersInsurance,
    leadContact,
    leaseInterval,
    rentableItem,
    rentableItemReservation,
    companyCustomer,
    customerWithBalanceDue,
    companyCustomerRoommates,
    
    // Additional classes
    customerMemo,
    customerVehicle,
    customerPhoneLables,
    customerDepositeCharges,
    getUsersRequestDto,
    getUsersCriteria,
    customerTenantLables,
    sendApplicantCriteria,
    ApplicantInfo,
    ApplicantAddress,
    ApplicantEmergencyContacts,
    ApplicantEmploymentInfo,
    customerPetInfo,
    customerRoommatesLabels,
    updateLeaseRequestDto,
    
    // Utility classes
    CommonMethods,
    resultStatus,
    PsBool,
    PsInt,
    PsFloat,
    PsDouble,
    PsString
};
