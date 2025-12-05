const { authentication, formatDate } = require('../../../utils/common');

class resultStatus {
    constructor() {
      this.messages = "";
      this.successful = true;
      this.TimeTakenInSecs = "";
    }
  }


class getPropertiesCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.isSimpleSearch = false;
        this.remotePrimaryKeys = "";
        this.pullSelectedEntities = "";
        this.lookupCodes = "";
    }
}

class getPropertiesRequestDto {
    constructor(requestCriteria = null, isSimpleSearch = null, remotePrimaryKeys = null, pullAmenities = null, lookupCodes = null) {
        if (requestCriteria === null && isSimpleSearch === null && remotePrimaryKeys === null && pullAmenities === null && lookupCodes === null) {
            this.isSimpleSearch = false;
            this.remotePrimaryKeys = "";
            this.pullSelectedEntities = "";
            this.pullAmenities = false;
            this.lookupCodes = "";
            return;
        }

        if (requestCriteria !== null && isSimpleSearch === null && remotePrimaryKeys === null && pullAmenities === null && lookupCodes === null) {
            if (requestCriteria && requestCriteria.authInfo) {
                requestCriteria.authInfo.isIntegrationModeOff = new PsBool();
                requestCriteria.authInfo.isIntegrationModeOff.Value = true;
            }
            this.isSimpleSearch = requestCriteria ? requestCriteria.isSimpleSearch : false;
            this.remotePrimaryKeys = requestCriteria ? requestCriteria.remotePrimaryKeys : "";
            this.pullSelectedEntities = requestCriteria ? requestCriteria.pullSelectedEntities : "";
            this.lookupCodes = requestCriteria ? requestCriteria.lookupCodes : "";
            return;
        }

        this.isSimpleSearch = isSimpleSearch !== null ? isSimpleSearch : false;
        this.remotePrimaryKeys = remotePrimaryKeys !== null ? remotePrimaryKeys : "";
        this.pullAmenities = pullAmenities !== null ? pullAmenities : false;
        this.lookupCodes = lookupCodes !== null ? lookupCodes : "";
    }
}

class reasonForLeaving {
    constructor() {
        this.remotePrimaryKey = "";
        this.name = "";
        this.description = "";
    }
}

class leaseTerm {
    constructor() {
        this.name = "";
        this.termMonth = "";
    }
}

class pet {
    constructor() {
        this.remotePrimaryKey = "";
        this.name = "";
        this.code = "";
        this.description = "";
    }
}

class defaultAccount {
    constructor() {
        this.remotePrimaryKey = "";
        this.number = "";
        this.name = "";
        this.description = "";
        this.accountType = "";
    }
}

class utilityResponsibility {
    constructor() {
        this.remotePrimaryKey = "";
        this.name = "";
        this.code = "";
        this.description = "";
    }
}

class companyProperty {
    constructor(isIntegrationModeOff) {
        this.isIntegrationModeOff = isIntegrationModeOff;
        this.initValues();
    }

    initValues() {
        this.remotePrimaryKey = "";
        this.propertyName = "";
        this.name = "";
        this.lookupCode = "";
        this.streetLine1 = "";
        this.streetLine2 = "";
        this.city = "";
        this.state = "";
        this.zipCode = "";
        this.isProrateRent = false;
        this.is30DayMonth = false;
        this.isChargeMoveInDay = false;
        this.isChargeMoveOutDay = false;
        this.roundingLeaseTerm = "";
        this.roundtoPrevEOMifDateOn = "";
        this.isSalesTax = false;
        this.salesTaxRemotePrimaryKey = "";
        this.saleTaxChargeCode = "";
        this.saleTaxRate = "";
        this.salesTaxChargeCodeName = "";
        this.taxName = "";
        this.moveInChargeNextMonthDate = "";
        this.rentChargeCode = "";
        this.maxUnitHoldDays = "";
        this.mtmFlatFee = "";
        this.mtmRentPercentage = "";
        this.mtmChargeCodeRemotePrimaryKey = "";
        this.earlyTermFee = "";
        this.earlyTermFeeType = "";
        this.earlyTermChargeCodeRemotePrimaryKey = "";
        this.percentInterestOnDeposit = "";
        this.minimumDaysNotice = "";
        this.payableCashAcct = "";
        this.receiptCashAcct = "";
        this.secDepCashAcct = "";
        this.payableAPAcct = "";
        this.maxTranPerBatch = "";
        this.resPerUnit = false;
        this.appPerUnit = false;
        this.makeReady = "";
        this.nsfChecks = "";
        this.leaseRenewalType = "";
        this.leaseTermMonths = "";
        this.poTaxAcct = "";
        this.poTaxPct = "";
        this.leaseTermMinimum = "";
        this.concChgCode = "";
        this.nsfBankFee = "";
        this.nsfBankFeeAcct = "";
        this.nsfTenantFee = "";
        this.nsfChgCode = "";
        this.nsfRenewalReset = false;
        this.lateRunNightly = false;
        this.lateIgnoreReceiptDate = false;
        this.lateFloatDays = "";
        this.lateFeeUseFlag = "";
        this.lateFeeCode = "";
        this.gracePeriod = "";
        this.lateGraceDay2 = "";
        this.lateMaxDays = "";
        this.lateMinDueAmt = "";
        this.lateType2 = "";
        this.latePercent2 = "";
        this.lateTypeMax = "";
        this.lateMaxPercent = "";
        this.arPostMonth = "";
        this.apPostMonth = "";
        this.journalPostMonth = "";
        this.Funding = "";
        this.contacts = [];
        this.unitTypes = [];
        this.buildings = [];
        this.leadSources = [];
        this.leasingAgents = [];
        this.resultCodes = [];
        this.amenities = [];
        this.floors = [];
        this.owners = [];
        this.contactTypes = [];
        this.officeHours = null;
        this.leaseTerms = [];
        this.defaultAccounts = [];
        this.reasonForLeavings = [];
        this.pets = [];
        this.utilityResponsibilities = [];
    }

    assignContactsFromDataReader(objDataReader) {
        this.contacts = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newContact = {};

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newContact.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.nameLast !== null && row.nameLast !== undefined) {
                        newContact.nameLast = row.nameLast.toString();
                    }

                    if (row.nameFirst !== null && row.nameFirst !== undefined) {
                        newContact.nameFirst = row.nameFirst.toString();
                    }

                    if (row.nameFull !== null && row.nameFull !== undefined) {
                        newContact.nameFull = row.nameFull.toString();
                    }

                    if (row.title !== null && row.title !== undefined) {
                        newContact.title = row.title.toString();
                    }

                    if (row.phoneNumber1 !== null && row.phoneNumber1 !== undefined) {
                        newContact.phoneNumber1 = row.phoneNumber1.toString();
                    }

                    if (row.phoneNumber2 !== null && row.phoneNumber2 !== undefined) {
                        newContact.phoneNumber2 = row.phoneNumber2.toString();
                    }

                    if (row.phoneNumber3 !== null && row.phoneNumber3 !== undefined) {
                        newContact.phoneNumber3 = row.phoneNumber3.toString();
                    }

                    if (row.phoneNumber4 !== null && row.phoneNumber4 !== undefined) {
                        newContact.phoneNumber4 = row.phoneNumber4.toString();
                    }

                    if (row.phoneNumber5 !== null && row.phoneNumber5 !== undefined) {
                        newContact.phoneNumber5 = row.phoneNumber5.toString();
                    }

                    if (row.phoneNumber6 !== null && row.phoneNumber6 !== undefined) {
                        newContact.phoneNumber6 = row.phoneNumber6.toString();
                    }

                    if (row.phoneNumber7 !== null && row.phoneNumber7 !== undefined) {
                        newContact.phoneNumber7 = row.phoneNumber7.toString();
                    }

                    if (row.phoneNumber8 !== null && row.phoneNumber8 !== undefined) {
                        newContact.phoneNumber8 = row.phoneNumber8.toString();
                    }

                    if (row.phoneNumber9 !== null && row.phoneNumber9 !== undefined) {
                        newContact.phoneNumber9 = row.phoneNumber9.toString();
                    }

                    if (row.phoneNumber10 !== null && row.phoneNumber10 !== undefined) {
                        newContact.phoneNumber10 = row.phoneNumber10.toString();
                    }

                    if (row.emailAddress !== null && row.emailAddress !== undefined) {
                        newContact.emailAddress = row.emailAddress.toString();
                    }

                    if (row.streetLine1 !== null && row.streetLine1 !== undefined) {
                        newContact.streetLine1 = row.streetLine1.toString();
                    }

                    if (row.streetLine2 !== null && row.streetLine2 !== undefined) {
                        newContact.streetLine2 = row.streetLine2.toString();
                    }

                    if (row.streetLine3 !== null && row.streetLine3 !== undefined) {
                        newContact.streetLine3 = row.streetLine3.toString();
                    }

                    if (row.streetLine4 !== null && row.streetLine4 !== undefined) {
                        newContact.streetLine4 = row.streetLine4.toString();
                    }

                    if (row.city !== null && row.city !== undefined) {
                        newContact.city = row.city.toString();
                    }

                    if (row.state !== null && row.state !== undefined) {
                        newContact.state = row.state.toString();
                    }

                    if (row.zipCode !== null && row.zipCode !== undefined) {
                        newContact.zipCode = row.zipCode.toString();
                    }

                    this.contacts.push(newContact);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignContactsFromDataReader:", error.message);
        }
    }

    assignLeadSourcesFromDataReader(objDataReader) {
        this.leadSources = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newLeadSource = {};

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newLeadSource.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.sourceName !== null && row.sourceName !== undefined) {
                        newLeadSource.sourceName = row.sourceName.toString();
                    }

                    if (row.description !== null && row.description !== undefined) {
                        newLeadSource.description = row.description.toString();
                    }

                    if (row.dtInactive !== null && row.dtInactive !== undefined) {
                        newLeadSource.inactiveDate = row.dtInactive.toString();
                    }

                    this.leadSources.push(newLeadSource);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignLeadSourcesFromDataReader:", error.message);
        }
    }

    assignBuildingsFromDataReader(objDataReader) {
        this.buildings = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newBuilding = {};

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newBuilding.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.buildingType !== null && row.buildingType !== undefined) {
                        newBuilding.buildingType = row.buildingType.toString();
                    }

                    if (row.buildingName !== null && row.buildingName !== undefined) {
                        newBuilding.buildingName = row.buildingName.toString();
                    }

                    if (row.description !== null && row.description !== undefined) {
                        newBuilding.description = row.description.toString();
                    }

                    if (row.numberOfUnits !== null && row.numberOfUnits !== undefined) {
                        newBuilding.numberOfUnits = row.numberOfUnits.toString();
                    }

                    if (row.totalSquareFeet !== null && row.totalSquareFeet !== undefined) {
                        newBuilding.totalSquareFeet = row.totalSquareFeet.toString();
                    }

                    this.buildings.push(newBuilding);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignBuildingsFromDataReader:", error.message);
        }
    }

    assignAgentNamesFromDataReader(objDataReader) {
        this.leasingAgents = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newagentName = {};

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newagentName.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.agentName !== null && row.agentName !== undefined) {
                        newagentName.name = row.agentName.toString();
                    }

                    if (row.dtInactive !== null && row.dtInactive !== undefined) {
                        newagentName.inactiveDate = row.dtInactive.toString();
                    }

                    this.leasingAgents.push(newagentName);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignAgentNamesFromDataReader:", error.message);
        }
    }

    assignResultCodesFromDataReader(objDataReader) {
        this.resultCodes = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newResultCode = {};

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newResultCode.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.name !== null && row.name !== undefined) {
                        newResultCode.name = row.name.toString();
                    }

                    this.resultCodes.push(newResultCode);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignResultCodesFromDataReader:", error.message);
        }
    }

    assignUnitLabelsFromDataReader(objDataReader) {
        let strUnitLabel = "";

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const element = row.element;
                    if (element !== null && element !== undefined) {
                        const elementInt = parseInt(element);
                        if (elementInt >= 0 && elementInt <= 9) {
                            strUnitLabel = "SFIELD" + elementInt.toString();
                        }
                    }
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignUnitLabelsFromDataReader:", error.message);
        }

        return strUnitLabel;
    }

    toString() {
        let strAddress = "";
        let strBuildings = "";
        let strLeadSources = "";
        let strUnitTypes = "";
        let strContacts = "";

        if (this.streetLine1 !== "") {
            strAddress += " &nbsp; " + this.streetLine1 + "<br />";
        }

        if (this.streetLine2 !== "") {
            strAddress += " &nbsp; " + this.streetLine2 + "<br />";
        }

        if (this.city !== "" && this.state !== "" && this.zipCode !== "") {
            strAddress += " &nbsp; " + this.city + ", " + this.state + "  " + this.zipCode + "<br />";
        }

        if (this.buildings && this.buildings.length > 0) {
            for (const building of this.buildings) {
                if (building.toString) {
                    strBuildings += building.toString() + "<br />";
                } else {
                    strBuildings += JSON.stringify(building) + "<br />";
                }
            }
        }

        if (this.unitTypes && this.unitTypes.length > 0) {
            for (const unittype of this.unitTypes) {
                if (unittype.toString) {
                    strUnitTypes += unittype.toString() + "<br />";
                } else {
                    strUnitTypes += JSON.stringify(unittype) + "<br />";
                }
            }
        }

        if (this.leadSources && this.leadSources.length > 0) {
            for (const source of this.leadSources) {
                if (source.toString) {
                    strLeadSources += source.toString() + "<br />";
                } else {
                    strLeadSources += JSON.stringify(source) + "<br />";
                }
            }
        }

        if (this.contacts && this.contacts.length > 0) {
            for (const contact of this.contacts) {
                if (contact.toString) {
                    strContacts += contact.toString() + "<br />";
                } else {
                    strContacts += JSON.stringify(contact) + "<br />";
                }
            }
        }

        const propertyName = (!this.isIntegrationModeOff) ? this.propertyName : this.name;
        return `RPK: ${this.remotePrimaryKey}<br />Property Name: ${propertyName}<br />Address: ${strAddress}<br />Contacts: ${strContacts}<br />Lead Sources: ${strLeadSources}<br />Buildings: ${strBuildings}<br />UnitTypes: ${strUnitTypes}<br />`;
    }
}

class ownerInfo {
    constructor() {
        this.remotePrimaryKey = "";
        this.nameLast = "";
        this.nameFirst = "";
        this.streetLine1 = "";
        this.streetLine2 = "";
        this.city = "";
        this.state = "";
        this.zipCode = "";
        this.phoneOffice = "";
        this.phoneHome = "";
        this.phoneFAX = "";
        this.phoneMobile = "";
        this.phonePager = "";
        this.phoneSecretary = "";
        this.phoneGuarantor = "";
        this.phoneOther1 = "";
        this.phoneOther2 = "";
        this.phoneOther3 = "";
        this.emailAddress = "";
        this.socialSecurityNumber = "";
        this.isForm1099 = false;
        this.notes = "";
        this.federalTaxName = "";
        this.drawAccount = "";
        this.checkMemo = "";
        this.isHoldPayments = false;
        this.isConsolidate = false;
        this.isAch = false;
        this.url = "";
        this.percentageOwned = 0.0;
    }
}

class getPropertiesResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.companyProperties = [];
    }

    assignCompanyPropertiesFromDataReader(objDataReader, isIntegrationModeOff) {
        this.companyProperties = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newProp = new companyProperty(isIntegrationModeOff);

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newProp.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (!isIntegrationModeOff) {
                        if (row.propertyName !== null && row.propertyName !== undefined) {
                            newProp.propertyName = row.propertyName.toString();
                        }
                    } else {
                        if (row.propertyName !== null && row.propertyName !== undefined) {
                            newProp.name = row.propertyName.toString();
                        }
                    }

                    if (row.lookupCode !== null && row.lookupCode !== undefined) {
                        newProp.lookupCode = row.lookupCode.toString();
                    }

                    if (row.streetLine1 !== null && row.streetLine1 !== undefined) {
                        newProp.streetLine1 = row.streetLine1.toString();
                    }

                    if (row.streetLine2 !== null && row.streetLine2 !== undefined) {
                        newProp.streetLine2 = row.streetLine2.toString();
                    }

                    if (row.city !== null && row.city !== undefined) {
                        newProp.city = row.city.toString();
                    }

                    if (row.state !== null && row.state !== undefined) {
                        newProp.state = row.state.toString();
                    }

                    if (row.zipCode !== null && row.zipCode !== undefined) {
                        newProp.zipCode = row.zipCode.toString();
                    }

                    this.companyProperties.push(newProp);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignCompanyPropertiesFromDataReader:", error.message);
        }
    }

    assignOwnerFromDataReader(objDataReader) {
        const owners = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const owner = new ownerInfo();

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        owner.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.nameLast !== null && row.nameLast !== undefined) {
                        owner.nameLast = row.nameLast.toString();
                    }

                    if (row.nameFirst !== null && row.nameFirst !== undefined) {
                        owner.nameFirst = row.nameFirst.toString();
                    }

                    if (row.streetLine1 !== null && row.streetLine1 !== undefined) {
                        owner.streetLine1 = row.streetLine1.toString();
                    }

                    if (row.streetLine2 !== null && row.streetLine2 !== undefined) {
                        owner.streetLine2 = row.streetLine2.toString();
                    }

                    if (row.city !== null && row.city !== undefined) {
                        owner.city = row.city.toString();
                    }

                    if (row.State !== null && row.State !== undefined) {
                        owner.state = row.State.toString();
                    }

                    if (row.zipCode !== null && row.zipCode !== undefined) {
                        owner.zipCode = row.zipCode.toString();
                    }

                    const phoneNumber1 = row.phoneNumber1;
                    if (phoneNumber1 && phoneNumber1.toString() !== "") {
                        owner.phoneOffice = phoneNumber1.toString();
                    }

                    const phoneNumber2 = row.phoneNumber2;
                    if (phoneNumber2 && phoneNumber2.toString() !== "") {
                        owner.phoneHome = phoneNumber2.toString();
                    }

                    const phoneNumber3 = row.phoneNumber3;
                    if (phoneNumber3 && phoneNumber3.toString() !== "") {
                        owner.phoneFAX = phoneNumber3.toString();
                    }

                    const phoneNumber4 = row.phoneNumber4;
                    if (phoneNumber4 && phoneNumber4.toString() !== "") {
                        owner.phoneMobile = phoneNumber4.toString();
                    }

                    const phoneNumber5 = row.phoneNumber5;
                    if (phoneNumber5 && phoneNumber5.toString() !== "") {
                        owner.phonePager = phoneNumber5.toString();
                    }

                    const phoneNumber6 = row.phoneNumber6;
                    if (phoneNumber6 && phoneNumber6.toString() !== "") {
                        owner.phoneSecretary = phoneNumber6.toString();
                    }

                    const phoneNumber7 = row.phoneNumber7;
                    if (phoneNumber7 && phoneNumber7.toString() !== "") {
                        owner.phoneGuarantor = phoneNumber7.toString();
                    }

                    const phoneNumber8 = row.phoneNumber8;
                    if (phoneNumber8 && phoneNumber8.toString() !== "") {
                        owner.phoneOther1 = phoneNumber8.toString();
                    }

                    const phoneNumber9 = row.phoneNumber9;
                    if (phoneNumber9 && phoneNumber9.toString() !== "") {
                        owner.phoneOther2 = phoneNumber9.toString();
                    }

                    const phoneNumber10 = row.phoneNumber10;
                    if (phoneNumber10 && phoneNumber10.toString() !== "") {
                        owner.phoneOther3 = phoneNumber10.toString();
                    }

                    if (row.emailAddress !== null && row.emailAddress !== undefined) {
                        owner.emailAddress = row.emailAddress.toString();
                    }

                    if (row.socialSecurityNumber !== null && row.socialSecurityNumber !== undefined) {
                        owner.socialSecurityNumber = row.socialSecurityNumber.toString();
                    }

                    if (row.BGETS1099 !== null && row.BGETS1099 !== undefined) {
                        const bgets1099 = row.BGETS1099;
                        owner.isForm1099 = bgets1099 === true || bgets1099 === 1 || bgets1099 === '1' || bgets1099.toString().toLowerCase() === 'true';
                    }

                    if (row.notes !== null && row.notes !== undefined) {
                        owner.notes = row.notes.toString();
                    }

                    if (row.federalTaxName !== null && row.federalTaxName !== undefined) {
                        owner.federalTaxName = row.federalTaxName.toString();
                    }

                    if (row.DrawAccount !== null && row.DrawAccount !== undefined) {
                        owner.drawAccount = row.DrawAccount.toString();
                    }

                    if (row.scheckMemo !== null && row.scheckMemo !== undefined) {
                        owner.checkMemo = row.scheckMemo.toString();
                    }

                    if (row.bHoldpayments !== null && row.bHoldpayments !== undefined) {
                        const bHoldpayments = row.bHoldpayments;
                        owner.isHoldPayments = !(bHoldpayments === 0 || bHoldpayments === '0' || bHoldpayments === false);
                    }

                    if (row.bconsolidate !== null && row.bconsolidate !== undefined) {
                        const bconsolidate = row.bconsolidate;
                        owner.isConsolidate = !(bconsolidate === 0 || bconsolidate === '0' || bconsolidate === false);
                    }

                    if (row.bAch !== null && row.bAch !== undefined) {
                        const bAch = row.bAch;
                        owner.isAch = !(bAch === 0 || bAch === '0' || bAch === false);
                    }

                    if (row.url !== null && row.url !== undefined) {
                        owner.url = row.url.toString();
                    }

                    if (row.dpercent !== null && row.dpercent !== undefined) {
                        const dpercent = row.dpercent;
                        owner.percentageOwned = parseFloat(dpercent) || 0.0;
                    }

                    owners.push(owner);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignOwnerFromDataReader:", error.message);
        }

        return owners;
    }
}

class depositLabel {
    constructor(element = 0, label = "") {
        this.label = label;
        this.element = element;
    }

    toString() {
        return this.element.toString() + " : " + this.label;
    }
}

class leadSource {
    constructor() {
        this.IsPublish = "0";
        this.isRequired = "0";
        this.remotePrimaryKey = "";
        this.sourceName = "";
        this.description = "";
        this.inactiveDate = "";
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - " + this.sourceName + " (" + this.description + ")";
    }
}

class propertyBuilding {
    constructor() {
        this.remotePrimaryKey = "";
        this.buildingType = "";
        this.buildingName = "";
        this.description = "";
        this.numberOfUnits = "";
        this.totalSquareFeet = "";
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - " + this.buildingName + " [" + this.buildingType + "] " + this.numberOfUnits + " units, " + this.totalSquareFeet + " sq.ft.; " + this.description;
    }
}

class leasingAgent {
    constructor() {
        this.remotePrimaryKey = "";
        this.name = "";
        this.inactiveDate = "";
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - " + this.name + " [" + this.inactiveDate + "] ";
    }
}

class resultCode {
    constructor() {
        this.remotePrimaryKey = "";
        this.name = "";
        this.isContactResult = false;
        this.isCancelReason = false;
        this.isDenyReason = false;
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - " + this.name;
    }
}

class contactType {
    constructor() {
        this.remotePrimaryKey = "";
        this.name = "";
        this.propertyRemotePrimaryKey = "";
    }
}

class fee {
    constructor() {
        this.remotePrimaryKey = "";
        this.chargeCodeRemotePrimaryKey = "";
        this.chargeCodeCode = "";
        this.chargeCodeName = "";
        this.accountRemotePrimaryKey = "";
        this.accountCode = "";
        this.accountDescription = "";
        this.description = "";
        this.amount = 0;
        this.isTaxable = "";
        this.isRecurring = "";
        this.isRequired = "";
        this.isModifiable = "";
    }
}

class unitType {
    constructor() {
        this.remotePrimaryKey = "";
        this.propertyStatusType = "";
        this.lookupCode = "";
        this.name = "";
        this.unitStatusType = "";
        this.description = "";
        this.minRent = 0;
        this.maxRent = 0;
        this.minDeposit = 0;
        this.maxDeposit = 0;
        this.minSquareFeet = 0;
        this.maxSquareFeet = 0;
        this.avgSquareFeet = 0;
        this.notes = "";
        this.bedrooms = "";
        this.bathrooms = "";
        this.marketingDescription = "";
        this.applicationFees = [];
    }

    assignApplicationFeesFromDataReader(objDataReader) {
        this.applicationFees = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newFee = new fee();

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newFee.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.chargeCodeRemotePrimaryKey !== null && row.chargeCodeRemotePrimaryKey !== undefined) {
                        newFee.chargeCodeRemotePrimaryKey = row.chargeCodeRemotePrimaryKey.toString();
                    }

                    if (row.chargeCodeCode !== null && row.chargeCodeCode !== undefined) {
                        newFee.chargeCodeCode = row.chargeCodeCode.toString();
                    }

                    if (row.chargeCodeName !== null && row.chargeCodeName !== undefined) {
                        newFee.chargeCodeName = row.chargeCodeName.toString();
                    }

                    if (row.accountRemotePrimaryKey !== null && row.accountRemotePrimaryKey !== undefined) {
                        newFee.accountRemotePrimaryKey = row.accountRemotePrimaryKey.toString();
                    }

                    if (row.accountCode !== null && row.accountCode !== undefined) {
                        newFee.accountCode = row.accountCode.toString();
                    }

                    if (row.accountDescription !== null && row.accountDescription !== undefined) {
                        newFee.accountDescription = row.accountDescription.toString();
                    }

                    if (row.description !== null && row.description !== undefined) {
                        newFee.description = row.description.toString();
                    }

                    if (row.amount !== null && row.amount !== undefined) {
                        const amountValue = row.amount;
                        newFee.amount = parseFloat(amountValue) || 0;
                    }

                    if (row.isTaxable !== null && row.isTaxable !== undefined) {
                        newFee.isTaxable = row.isTaxable.toString();
                    }

                    if (row.isRecurring !== null && row.isRecurring !== undefined) {
                        newFee.isRecurring = row.isRecurring.toString();
                    }

                    if (row.isRequired !== null && row.isRequired !== undefined) {
                        newFee.isRequired = row.isRequired.toString();
                    }

                    if (row.isModifiable !== null && row.isModifiable !== undefined) {
                        newFee.isModifiable = row.isModifiable.toString();
                    }

                    this.applicationFees.push(newFee);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignApplicationFeesFromDataReader:", error.message);
        }
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - " + this.name + " (Rent: $" + this.minRent + " - $" + this.maxRent + ", Dep: $" + this.minDeposit + " - $" + this.maxDeposit + ")";
    }
}

class propertyContact {
    constructor() {
        this.remotePrimaryKey = "";
        this.contactType = "";
        this.nameFirst = "";
        this.nameLast = "";
        this.nameFull = "";
        this.title = "";
        this.phoneNumber = "";
        this.phoneNumber1 = "";
        this.phoneNumber2 = "";
        this.phoneNumber3 = "";
        this.phoneNumber4 = "";
        this.phoneNumber5 = "";
        this.phoneNumber6 = "";
        this.phoneNumber7 = "";
        this.phoneNumber8 = "";
        this.phoneNumber9 = "";
        this.phoneNumber10 = "";
        this.emailAddress = "";
        this.streetLine1 = "";
        this.streetLine2 = "";
        this.streetLine3 = "";
        this.streetLine4 = "";
        this.city = "";
        this.state = "";
        this.zipCode = "";
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - " + this.nameFull + " - " + this.phoneNumber1 + " - " + this.emailAddress;
    }
}

class floorInfo {
    constructor() {
        this.remotePrimaryKey = "";
        this.floorLevel = "";
        this.lookupCode = "";
        this.description = "";
        this.buildingRemotePrimaryKey = "";
        this.propertyRemotePrimaryKey = "";
    }
}

class PsBool {
    constructor() {
        this.Value = false;
    }
}

class deposit {
    constructor(description = "", amount = 0) {
        this.description = description;
        this.amount = amount;
    }

    toString() {
        return " &nbsp; " + this.description + ": $" + this.amount;
    }
}

class getPropertyUnitsCriteria {
    constructor() {
        this.authInfo = new authentication();
        this.propertyRemotePrimaryKey = "";
        this.dbBackupFromDate = "";
        this.differentialQueue = "";
        this.differentialExtension = "";
    }
}

class getPropertyUnitsRequestDto {
    constructor(requestCriteria = null, propertyRemotePrimaryKey = null, unitRemotePrimaryKey = null, pullAmenities = null, isCommercialProperty = null, pullExcludedUnits = null) {
        if (requestCriteria === null && propertyRemotePrimaryKey === null && unitRemotePrimaryKey === null && pullAmenities === null && isCommercialProperty === null && pullExcludedUnits === null) {
            this.dbBackupFromDate = "";
            this.propertyRemotePrimaryKey = 0;
            this.propertyRemotePrimaryKeyService = "";
            this.unitRemotePrimaryKey = "";
            this.pullAmenities = false;
            this.isCommercialProperty = new PsBool();
            this.pullExcludedUnits = new PsBool();
            this.differentialQueue = "";
            this.differentialExtension = "";
            return;
        }

        if (requestCriteria !== null && propertyRemotePrimaryKey === null && unitRemotePrimaryKey === null && pullAmenities === null && isCommercialProperty === null && pullExcludedUnits === null) {
            if (requestCriteria && requestCriteria.authInfo) {
                requestCriteria.authInfo.isIntegrationModeOff = new PsBool();
                requestCriteria.authInfo.isIntegrationModeOff.Value = true;
            }
            this.dbBackupFromDate = requestCriteria ? requestCriteria.dbBackupFromDate : "";
            this.propertyRemotePrimaryKeyService = requestCriteria ? requestCriteria.propertyRemotePrimaryKey : "";
            this.differentialQueue = requestCriteria ? requestCriteria.differentialQueue : "";
            this.differentialExtension = requestCriteria ? requestCriteria.differentialExtension : "";
            return;
        }

        this.propertyRemotePrimaryKey = propertyRemotePrimaryKey !== null ? propertyRemotePrimaryKey : 0;
        this.unitRemotePrimaryKey = unitRemotePrimaryKey !== null ? unitRemotePrimaryKey : "";
        this.pullAmenities = pullAmenities !== null ? pullAmenities : false;
        this.isCommercialProperty = isCommercialProperty !== null ? isCommercialProperty : new PsBool();
        this.pullExcludedUnits = pullExcludedUnits !== null ? pullExcludedUnits : new PsBool();
    }
}

class amenity {
    constructor() {
        this.remotePrimaryKey = "";
        this.amenityName = "";
        this.description = "";
        this.currentAmount = 0;
        this.unitNumber = "";
        this.amenityCode = "";
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - " + this.amenityName + ": $" + this.currentAmount;
    }
}

class occupancyDetail {
    constructor() {
        this.customerRemotePrimaryKey = "";
        this.leaseSignDate = "";
        this.leaseStartDate = "";
        this.moveInDate = "";
        this.noticeDate = "";
        this.renewalDate = "";
        this.moveOutDate = "";
        this.leaseEndDate = "";
    }
}

class propertyUnit {
    constructor() {
        this.remotePrimaryKey = "";
        this.propertyRemotePrimaryKey = "";
        this.buildingRemotePrimaryKey = "";
        this.unitTypeRemotePrimaryKey = "";
        this.unitTypeName = "";
        this.lookupCode = "";
        this.prospectRemotePrimaryKey = "";
        this.isWaitListUnit = false;
        this.unitNumber = "";
        this.minRent = 0;
        this.avgRent = 0;
        this.maxRent = 0;
        this.minSquareFeet = 0;
        this.avgSquareFeet = 0;
        this.maxSquareFeet = 0;
        this.marketingDescription = "";
        this.portalDisplayRank = "";
        this.deposits = [];
        this.notes = "";
        this.isRentReady = false;
        this.isLeased = false;
        this.isOccupied = false;
        this.isAvailable = false;
        this.isOnNotice = false;
        this.isExclude = false;
        this.bedrooms = "";
        this.bathrooms = "";
        this.updatedOn = "";
        this.availableOn = "";
        this.moveInDate = "";
        this.holdUntil = "";
        this.moveOutDate = "";
        this.vacancyStatus = "";
        this.vacantOn = "";
        this.readyOn = "";
        this.excludeFromPortal = "";
        this.floorPlanName = "";
        this.floorRemotePrimaryKey = "";
        this.unitAddrLine1 = "";
        this.unitAddrLine2 = "";
        this.unitCity = "";
        this.unitState = "";
        this.unitZipCode = "";
        this.carpetColor = "";
        this.amenities = [];
        this.occupancyDetails = [];
    }

    toString() {
        return " &nbsp; " + this.remotePrimaryKey + " - Unit: " + this.unitNumber + " (Rent: $" + this.minRent + " - $" + this.maxRent + ")";
    }
}

class getPropertyUnitsResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.containsHistoricalData = false;
        this.propertyUnits = [];
        this.depositLabels = [];
    }

    assignPropertyUnitsFromDataReader(objDataReader, propertyRemotePrimaryKeys = null) {
        this.propertyUnits = [];
        let currentDepositAmount = 0.0;

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const newUnit = new propertyUnit();

                    if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined) {
                        newUnit.remotePrimaryKey = row.remotePrimaryKey.toString();
                    }

                    if (row.propertyRemotePrimaryKey !== null && row.propertyRemotePrimaryKey !== undefined) {
                        newUnit.propertyRemotePrimaryKey = row.propertyRemotePrimaryKey.toString();
                    }

                    if (row.buildingRemotePrimaryKey !== null && row.buildingRemotePrimaryKey !== undefined) {
                        newUnit.buildingRemotePrimaryKey = row.buildingRemotePrimaryKey.toString();
                    }

                    if (row.unitTypeRemotePrimaryKey !== null && row.unitTypeRemotePrimaryKey !== undefined) {
                        newUnit.unitTypeRemotePrimaryKey = row.unitTypeRemotePrimaryKey.toString();
                    }

                    if (row.unitTypeName !== null && row.unitTypeName !== undefined) {
                        newUnit.unitTypeName = row.unitTypeName.toString();
                    }

                    if (row.prospectRemotePrimaryKey !== null && row.prospectRemotePrimaryKey !== undefined) {
                        newUnit.prospectRemotePrimaryKey = row.prospectRemotePrimaryKey.toString();
                    }

                    if (row.unitNumber !== null && row.unitNumber !== undefined) {
                        newUnit.unitNumber = row.unitNumber.toString();
                    }

                    if (!propertyRemotePrimaryKeys || !propertyRemotePrimaryKeys.includes(',')) {
                        if (row.isWaitListUnit !== null && row.isWaitListUnit !== undefined) {
                            newUnit.isWaitListUnit = (row.isWaitListUnit.toString() === "1");
                        }

                        if (row.minRent !== null && row.minRent !== undefined && row.minRent.toString() !== '') {
                            newUnit.minRent = parseFloat(row.minRent) || 0;
                        }

                        if (row.avgRent !== null && row.avgRent !== undefined && row.avgRent.toString() !== '') {
                            newUnit.avgRent = parseFloat(row.avgRent) || 0;
                        }

                        if (row.maxRent !== null && row.maxRent !== undefined && row.maxRent.toString() !== '') {
                            newUnit.maxRent = parseFloat(row.maxRent) || 0;
                        }

                        if (row.minSquareFeet !== null && row.minSquareFeet !== undefined) {
                            newUnit.minSquareFeet = parseFloat(row.minSquareFeet) || 0;
                        }

                        if (row.avgSquareFeet !== null && row.avgSquareFeet !== undefined) {
                            newUnit.avgSquareFeet = parseFloat(row.avgSquareFeet) || 0;
                        }

                        if (row.maxSquareFeet !== null && row.maxSquareFeet !== undefined) {
                            newUnit.maxSquareFeet = parseFloat(row.maxSquareFeet) || 0;
                        }

                        if (row.lookupCode !== null && row.lookupCode !== undefined) {
                            newUnit.lookupCode = row.lookupCode.toString();
                        }

                        if (row.marketingDescription !== null && row.marketingDescription !== undefined) {
                            newUnit.marketingDescription = row.marketingDescription.toString();
                        }

                        if (row.portalDisplayRank !== null && row.portalDisplayRank !== undefined) {
                            newUnit.portalDisplayRank = row.portalDisplayRank.toString();
                        }

                        for (let currentElement = 0; currentElement < 10; currentElement++) {
                            currentDepositAmount = 0.0;
                            const depositField = `deposit${currentElement}`;
                            
                            if (row[depositField] !== null && row[depositField] !== undefined) {
                                const depositValue = row[depositField].toString().trim();
                                if (depositValue !== '') {
                                    currentDepositAmount = parseFloat(depositValue) || 0;
                                }
                            }

                            if (currentDepositAmount > 0 && this.isValidDepositLabelElement(currentElement)) {
                                newUnit.deposits.push(new deposit(this.getDepositLabelByElement(currentElement), currentDepositAmount));
                            }
                        }

                        if (row.notes !== null && row.notes !== undefined) {
                            newUnit.notes = row.notes.toString();
                        }

                        if (row.isRentReady !== null && row.isRentReady !== undefined) {
                            newUnit.isRentReady = (row.isRentReady.toString() !== "0");
                        }

                        if (row.isLeased !== null && row.isLeased !== undefined) {
                            newUnit.isLeased = (row.isLeased.toString() !== "0");
                        }

                        if (row.isOccupied !== null && row.isOccupied !== undefined) {
                            newUnit.isOccupied = (row.isOccupied.toString() !== "0");
                        }

                        if (row.isAvailable !== null && row.isAvailable !== undefined) {
                            newUnit.isAvailable = (row.isAvailable.toString() !== "0");
                        }

                        if (row.isOnNotice !== null && row.isOnNotice !== undefined) {
                            newUnit.isOnNotice = (row.isOnNotice.toString() !== "0");
                        }

                        if (row.isExclude !== null && row.isExclude !== undefined) {
                            newUnit.isExclude = (row.isExclude.toString() !== "0");
                        }

                        if (row.bedrooms !== null && row.bedrooms !== undefined) {
                            newUnit.bedrooms = row.bedrooms.toString();
                        }

                        if (row.bathrooms !== null && row.bathrooms !== undefined) {
                            newUnit.bathrooms = row.bathrooms.toString();
                        }

                        if (row.updatedOn !== null && row.updatedOn !== undefined) {
                            newUnit.updatedOn = formatDate(row.updatedOn);
                        }

                        if (row.availableOn !== null && row.availableOn !== undefined) {
                            newUnit.availableOn = formatDate(row.availableOn);
                        }

                        if (row.moveInDate !== null && row.moveInDate !== undefined) {
                            newUnit.moveInDate = formatDate(row.moveInDate);
                        }

                        if (row.holdUntil !== null && row.holdUntil !== undefined) {
                            newUnit.holdUntil = formatDate(row.holdUntil);
                        }

                        if (row.moveOutDate !== null && row.moveOutDate !== undefined) {
                            newUnit.moveOutDate = formatDate(row.moveOutDate);
                        }

                        if (row.vacancyStatus !== null && row.vacancyStatus !== undefined) {
                            newUnit.vacancyStatus = row.vacancyStatus.toString();
                        }

                        if (row.vacantOn !== null && row.vacantOn !== undefined) {
                            newUnit.vacantOn = formatDate(row.vacantOn);
                        }

                        if (row.excludeFromPortal !== null && row.excludeFromPortal !== undefined) {
                            newUnit.excludeFromPortal = row.excludeFromPortal.toString();
                        } else {
                            newUnit.excludeFromPortal = "";
                        }

                        if (row.floorPlanName !== null && row.floorPlanName !== undefined) {
                            newUnit.floorPlanName = row.floorPlanName.toString();
                        }

                        if (row.floorRemotePrimaryKey !== null && row.floorRemotePrimaryKey !== undefined) {
                            newUnit.floorRemotePrimaryKey = row.floorRemotePrimaryKey.toString();
                        }

                        let readyOnDtTime = null;
                        let readyOnFromDetailDtTime = null;

                        if (row.readyOn !== null && row.readyOn !== undefined) {
                            try {
                                readyOnDtTime = new Date(row.readyOn);
                            } catch (e) { }
                        }

                        if (row.readyOnFromDetail !== null && row.readyOnFromDetail !== undefined) {
                            try {
                                readyOnFromDetailDtTime = new Date(row.readyOnFromDetail);
                            } catch (e) { }
                        }

                        if (readyOnFromDetailDtTime && !isNaN(readyOnFromDetailDtTime.getTime())) {
                            if (readyOnDtTime && !isNaN(readyOnDtTime.getTime())) {
                                if (readyOnFromDetailDtTime > readyOnDtTime) {
                                    newUnit.readyOn = formatDate(readyOnFromDetailDtTime);
                                } else {
                                    newUnit.readyOn = formatDate(readyOnDtTime);
                                }
                            } else {
                                newUnit.readyOn = formatDate(readyOnFromDetailDtTime);
                            }
                        } else if (readyOnDtTime && !isNaN(readyOnDtTime.getTime())) {
                            newUnit.readyOn = formatDate(readyOnDtTime);
                        } else {
                            newUnit.readyOn = "";
                        }

                        if (row.unitAddressLine1 !== null && row.unitAddressLine1 !== undefined) {
                            newUnit.unitAddrLine1 = row.unitAddressLine1.toString();
                        }

                        if (row.unitAddressLine2 !== null && row.unitAddressLine2 !== undefined) {
                            newUnit.unitAddrLine2 = row.unitAddressLine2.toString();
                        }

                        if (row.unitCity !== null && row.unitCity !== undefined) {
                            newUnit.unitCity = row.unitCity.toString();
                        }

                        if (row.unitState !== null && row.unitState !== undefined) {
                            newUnit.unitState = row.unitState.toString();
                        }

                        if (row.unitZipCode !== null && row.unitZipCode !== undefined) {
                            newUnit.unitZipCode = row.unitZipCode.toString();
                        }

                        if (row.carpetColor !== null && row.carpetColor !== undefined) {
                            newUnit.carpetColor = row.carpetColor.toString();
                        }
                    }

                    this.propertyUnits.push(newUnit);
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignPropertyUnitsFromDataReader:", error.message);
        }
    }

    assignOccupiedUnitsFromDataReader(objDataReader, occupiedUnits, propertyRemotePrimaryKey, m_objDatabase) {
        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const unitRemotePrimaryKey = row.remotePrimaryKey ? row.remotePrimaryKey.toString() : "";
                    let availableOnDate = "";

                    if (row.leaseEndDate !== null && row.leaseEndDate !== undefined) {
                        try {
                            availableOnDate = formatDate(row.leaseEndDate);
                        } catch (e) {
                            availableOnDate = "";
                        }
                    }

                    if (unitRemotePrimaryKey) {
                        occupiedUnits[unitRemotePrimaryKey] = availableOnDate;
                    }
                });
            }
        } catch (error) {
            console.error("Error in assignOccupiedUnitsFromDataReader:", error.message);
            throw error;
        }
    }

    isValidDepositLabelElement(element) {
        for (const label of this.depositLabels) {
            if (element === label.element) {
                return true;
            }
        }
        return false;
    }

    getDepositLabelByElement(element) {
        for (const label of this.depositLabels) {
            if (element === label.element) {
                return label.label;
            }
        }
        return "Unknown Deposit";
    }

    assignDepositLabelsFromDataReader(objDataReader) {
        this.depositLabels = [];

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const element = row.ElementID !== null && row.ElementID !== undefined ? parseInt(row.ElementID) : 0;
                    const textName = row.TextName !== null && row.TextName !== undefined ? row.TextName.toString() : "";
                    this.depositLabels.push(new depositLabel(element, textName));
                });
            }
        } catch (error) {
            console.error("Error in assignDepositLabelsFromDataReader:", error.message);
        }

        if (this.depositLabels.length === 0) {
            this.depositLabels.push(new depositLabel(0, "Deposit"));
            this.depositLabels.push(new depositLabel(1, "Key"));
            this.depositLabels.push(new depositLabel(2, "Pet"));
            this.depositLabels.push(new depositLabel(3, "Cleaning"));
            this.depositLabels.push(new depositLabel(4, "Cable"));
            this.depositLabels.push(new depositLabel(5, "Furniture"));
            this.depositLabels.push(new depositLabel(6, "Other 1"));
            this.depositLabels.push(new depositLabel(7, "Other 2"));
            this.depositLabels.push(new depositLabel(8, "Other 3"));
            this.depositLabels.push(new depositLabel(9, "Other 4"));
        }
    }

    assignCarpetColorLablesFromDataReader(carpetColorLableRows) {
        let strCarpetColorLable = "";

        try {
            if (carpetColorLableRows && Array.isArray(carpetColorLableRows)) {
                carpetColorLableRows.forEach(row => {
                    const textName = row.TextName !== null && row.TextName !== undefined ? row.TextName.toString().toLowerCase() : "";
                    const elementID = row.ElementID !== null && row.ElementID !== undefined ? parseInt(row.ElementID) : -1;

                    if (textName === "carpet color" || textName === "carpet color/type") {
                        switch (elementID) {
                            case 0:
                                strCarpetColorLable = "SFIELD0";
                                break;
                            case 1:
                                strCarpetColorLable = "SFIELD1";
                                break;
                            case 2:
                                strCarpetColorLable = "SFIELD2";
                                break;
                            case 3:
                                strCarpetColorLable = "SFIELD3";
                                break;
                            case 4:
                                strCarpetColorLable = "SFIELD4";
                                break;
                            case 5:
                                strCarpetColorLable = "SFIELD5";
                                break;
                            case 6:
                                strCarpetColorLable = "SFIELD6";
                                break;
                            case 7:
                                strCarpetColorLable = "SFIELD7";
                                break;
                            case 8:
                                strCarpetColorLable = "SFIELD8";
                                break;
                            case 9:
                                strCarpetColorLable = "SFIELD9";
                                break;
                        }
                    }
                });
            }
        } catch (error) {
            console.error("Error in assignCarpetColorLablesFromDataReader:", error.message);
        }

        return strCarpetColorLable;
    }
}

// Rentable Items DTOs
class getRentableItemsRequestDto {
    constructor() {
        this.propertyRemotePrimaryKeyService = "";
    }
}

class rentableItem {
    constructor() {
        this.rentableItemRemotePrimaryKey = "";
        this.rentableItemTypeRPK = "";
        this.rentableItem_lookupCode = "";
        this.rentableItem_Description = "";
        this.leaseChargeId = "";
        this.rentableItem_RentAmount = 0;
        this.reservedDate = "";
        this.prospectRemotePrimaryKey = "";
        this.personRemotePrimaryKey = "";
        this.startDate = "";
        this.endDate = "";
        this.chargeStartDate = "";
        this.chargeEndDate = "";
        this.chargeRemotePrimaryKey = "";
        this.chargeAmount = 0;
    }
}

class rentableItemSelection {
    constructor() {
        this.rentableItemTypeRPKey = "";
        this.prospectRemotePrimaryKey = "";
        this.personRemotePrimaryKey = "";
        this.reservedDate = "";
        this.rentableItemTypeQuantity = 0;
    }
}

class rentableItemType {
    constructor() {
        this.remotePrimaryKey = "";
        this.propertyRemotePrimaryKey = "";
        this.chargeCodeRemotePrimaryKey = "";
        this.rentableItemType_lookupCode = "";
        this.rentableItemType_Description = "";
        this.rentableItemType_RentAmount = 0;
        this.rentableItemType_DepositAmount = 0;
        this.isTaxable = "";
        this.rentableItems = [];
        this.rentableItemSelection = [];
    }
}

class getRentableItemsResult {
    constructor() {
        this.resultInfo = new resultStatus();
        this.rentableItemsTypes = [];
    }

    assignRentableItemTypeFromDataReaderService(objDataReader) {
        const rentableItemTypesMap = {};

        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const rentableItemTypeRPKey = row.rentableItemTypeRPKey ? row.rentableItemTypeRPKey.toString() : "";
                    
                    if (!rentableItemTypesMap[rentableItemTypeRPKey]) {
                        const newRentableItemType = new rentableItemType();
                        
                        newRentableItemType.remotePrimaryKey = rentableItemTypeRPKey;
                        
                        if (row.propertyRemotePrimaryKey !== null && row.propertyRemotePrimaryKey !== undefined) {
                            newRentableItemType.propertyRemotePrimaryKey = row.propertyRemotePrimaryKey.toString();
                        }
                        
                        if (row.chargeCodeRemotePrimaryKey !== null && row.chargeCodeRemotePrimaryKey !== undefined) {
                            newRentableItemType.chargeCodeRemotePrimaryKey = row.chargeCodeRemotePrimaryKey.toString();
                        }
                        
                        if (row.rentableItemType_lookupCode !== null && row.rentableItemType_lookupCode !== undefined) {
                            newRentableItemType.rentableItemType_lookupCode = row.rentableItemType_lookupCode.toString();
                        }
                        
                        if (row.rentableItemType_Description !== null && row.rentableItemType_Description !== undefined) {
                            newRentableItemType.rentableItemType_Description = row.rentableItemType_Description.toString();
                        }
                        
                        if (row.rentableItemType_RentAmount !== null && row.rentableItemType_RentAmount !== undefined) {
                            newRentableItemType.rentableItemType_RentAmount = parseFloat(row.rentableItemType_RentAmount) || 0;
                        }
                        
                        if (row.rentableItemType_DepositAmount !== null && row.rentableItemType_DepositAmount !== undefined) {
                            newRentableItemType.rentableItemType_DepositAmount = parseFloat(row.rentableItemType_DepositAmount) || 0;
                        }
                        
                        if (row.isTaxable !== null && row.isTaxable !== undefined) {
                            newRentableItemType.isTaxable = row.isTaxable.toString();
                        }
                        
                        rentableItemTypesMap[rentableItemTypeRPKey] = newRentableItemType;
                    }

                    if (row.rentableItemRemotePrimaryKey !== null && row.rentableItemRemotePrimaryKey !== undefined) {
                        const newRentableItem = new rentableItem();
                        
                        newRentableItem.rentableItemRemotePrimaryKey = row.rentableItemRemotePrimaryKey.toString();
                        newRentableItem.rentableItemTypeRPK = rentableItemTypeRPKey;
                        
                        if (row.rentableItem_lookupCode !== null && row.rentableItem_lookupCode !== undefined) {
                            newRentableItem.rentableItem_lookupCode = row.rentableItem_lookupCode.toString();
                        }
                        
                        if (row.rentableItem_Description !== null && row.rentableItem_Description !== undefined) {
                            newRentableItem.rentableItem_Description = row.rentableItem_Description.toString();
                        }
                        
                        if (row.leaseChargeId !== null && row.leaseChargeId !== undefined) {
                            newRentableItem.leaseChargeId = row.leaseChargeId.toString();
                        }
                        
                        if (row.rentableItem_RentAmount !== null && row.rentableItem_RentAmount !== undefined) {
                            newRentableItem.rentableItem_RentAmount = parseFloat(row.rentableItem_RentAmount) || 0;
                        }
                        
                        if (row.reservedDate !== null && row.reservedDate !== undefined) {
                            newRentableItem.reservedDate = formatDate(row.reservedDate);
                        }
                        
                        if (row.prospectRemotePrimaryKey !== null && row.prospectRemotePrimaryKey !== undefined) {
                            newRentableItem.prospectRemotePrimaryKey = row.prospectRemotePrimaryKey.toString();
                        }
                        
                        if (row.personRemotePrimaryKey !== null && row.personRemotePrimaryKey !== undefined) {
                            newRentableItem.personRemotePrimaryKey = row.personRemotePrimaryKey.toString();
                        }
                        
                        if (row.startDate !== null && row.startDate !== undefined) {
                            newRentableItem.startDate = formatDate(row.startDate);
                        }
                        
                        if (row.EndDate !== null && row.EndDate !== undefined) {
                            newRentableItem.endDate = formatDate(row.EndDate);
                        }
                        
                        if (row.chargeStartDate !== null && row.chargeStartDate !== undefined) {
                            newRentableItem.chargeStartDate = formatDate(row.chargeStartDate);
                        }
                        
                        if (row.chargeEndDate !== null && row.chargeEndDate !== undefined) {
                            newRentableItem.chargeEndDate = formatDate(row.chargeEndDate);
                        }
                        
                        if (row.ChargeRemotePrimaryKey !== null && row.ChargeRemotePrimaryKey !== undefined) {
                            newRentableItem.chargeRemotePrimaryKey = row.ChargeRemotePrimaryKey.toString();
                        }
                        
                        if (row.ChargeAmount !== null && row.ChargeAmount !== undefined) {
                            newRentableItem.chargeAmount = parseFloat(row.ChargeAmount) || 0;
                        }
                        
                        rentableItemTypesMap[rentableItemTypeRPKey].rentableItems.push(newRentableItem);
                    }
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignRentableItemTypeFromDataReaderService:", error.message);
        }

        this.rentableItemsTypes = Object.values(rentableItemTypesMap);
    }

    assignRentableItemSelectionFromDataReader(objDataReader) {
        try {
            if (objDataReader && Array.isArray(objDataReader)) {
                objDataReader.forEach(row => {
                    const rentableItemTypeRPKey = row.rentableItemTypeRPKey ? row.rentableItemTypeRPKey.toString() : "";
                    
                    const rentableItemType = this.rentableItemsTypes.find(
                        type => type.remotePrimaryKey === rentableItemTypeRPKey
                    );
                    
                    if (rentableItemType) {
                        const newSelection = new rentableItemSelection();
                        
                        newSelection.rentableItemTypeRPKey = rentableItemTypeRPKey;
                        
                        if (row.prospectRemotePrimaryKey !== null && row.prospectRemotePrimaryKey !== undefined) {
                            newSelection.prospectRemotePrimaryKey = row.prospectRemotePrimaryKey.toString();
                        }
                        
                        if (row.personRemotePrimaryKey !== null && row.personRemotePrimaryKey !== undefined) {
                            newSelection.personRemotePrimaryKey = row.personRemotePrimaryKey.toString();
                        }
                        
                        if (row.reservedDate !== null && row.reservedDate !== undefined) {
                            newSelection.reservedDate = formatDate(row.reservedDate);
                        }
                        
                        if (row.rentableItemTypeQuantity !== null && row.rentableItemTypeQuantity !== undefined) {
                            newSelection.rentableItemTypeQuantity = parseInt(row.rentableItemTypeQuantity) || 0;
                        }
                        
                        rentableItemType.rentableItemSelection.push(newSelection);
                    }
                });
            } else {
                console.error('Error: objDataReader is either undefined, null, or not an array.');
            }
        } catch (error) {
            console.error("Error in assignRentableItemSelectionFromDataReader:", error.message);
        }
    }
}

module.exports = {
    resultStatus,
    getPropertiesCriteria,
    getPropertiesRequestDto,
    reasonForLeaving,
    leaseTerm,
    pet,
    defaultAccount,
    utilityResponsibility,
    companyProperty,
    ownerInfo,
    getPropertiesResult,
    depositLabel,
    leadSource,
    propertyBuilding,
    leasingAgent,
    resultCode,
    contactType,
    fee,
    unitType,
    PsBool,
    propertyContact,
    floorInfo,
    deposit,
    getPropertyUnitsCriteria,
    getPropertyUnitsRequestDto,
    amenity,
    occupancyDetail,
    propertyUnit,
    getPropertyUnitsResult,
    getRentableItemsRequestDto,
    rentableItem,
    rentableItemSelection,
    rentableItemType,
    getRentableItemsResult
}; 