const { logError } = require("../../../utils/common");

class ResultStatus {
  constructor() {
    this.messages = "";
    this.successful = true;
    this.TimeTakenInSecs = "";
  }
}

class PsString {
  constructor(value = "") {
    this.value = value;
  }
}

class ChargeCode {
  constructor() {
    this.remotePrimaryKey = '';
    this.name = '';
    this.description = '';
    this.tax = '';
    this.isDeposit = '';
    this.offsetAccountRemotePrimaryKey = '';
    this.doNotProrateFlag = false;
    this.isRequired = 0;
    this.ledgerFilters = {
      ledgerFilterId: '',
      ledgerFilterName: ''
    };
    this.majorType = '';
    this.extractType = '';
  }
}

class getChargeCodesCriteria {
  constructor() {
    this.propertyRemotePrimaryKeys = null;
    this.dbBackupFromDate = null;
    this.customerStatusWithFullLedger = null;
    this.customerStatusesWithBalanceDueOnly = null;
    this.customerStatusesWithOpenTransactions = null;
    this.isBalanceDue = false;
  }
}

class getChargeCodesResult {
  constructor() {
    this.resultInfo = new ResultStatus();
    this.chargeCodes = [];
    this.companyChargeCodes = [];
  }

  async assignChargeCodesFromDataReader(objDataReader, usedChargeCode, clientVersion) {
    const chargeCodesList = new Map();

    try {
      if (objDataReader && Array.isArray(objDataReader)) {
        objDataReader.forEach(row => {
          const newChargeCode = new ChargeCode();

          if (row.remotePrimaryKey !== null && row.remotePrimaryKey !== undefined)
            newChargeCode.remotePrimaryKey = row.remotePrimaryKey.toString();
          if (row.name !== null && row.name !== undefined)
            newChargeCode.name = row.name.toString();
          if (row.description !== null && row.description !== undefined)
            newChargeCode.description = row.description.toString();
          if (row.tax !== null && row.tax !== undefined)
            newChargeCode.tax = row.tax.toString();
          if (row.isDeposit !== null && row.isDeposit !== undefined)
            newChargeCode.isDeposit = row.isDeposit.toString();
          if (row.offsetAccountRemotePrimaryKey !== null && row.offsetAccountRemotePrimaryKey !== undefined)
            newChargeCode.offsetAccountRemotePrimaryKey = row.offsetAccountRemotePrimaryKey.toString();

          // Mark as required if it's in the used charge codes
          if (usedChargeCode && usedChargeCode.has(newChargeCode.remotePrimaryKey)) {
            newChargeCode.isRequired = 1;
          }

          if (!chargeCodesList.has(newChargeCode.remotePrimaryKey)) {
            chargeCodesList.set(newChargeCode.remotePrimaryKey, newChargeCode);
          }
        });
      } else {
        console.error('Error: objDataReader is either undefined, null, or not an array.');
      }
    } catch (e) {
      console.error("Error in assignChargeCodesFromDataReader: ", e.message);
      logError("Error in assignChargeCodesFromDataReader: " + e.message);
    }

    if (chargeCodesList.size > 0) {
      this.chargeCodes = Array.from(chargeCodesList.values());
      this.companyChargeCodes = Array.from(chargeCodesList.values());
    }
  }

  RemoveInvalidCharacter() {
    try {
      if (this.chargeCodes && Array.isArray(this.chargeCodes)) {
        this.chargeCodes.forEach(chargeCode => {
          if (chargeCode.name) {
            chargeCode.name = chargeCode.name.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
          }
          if (chargeCode.description) {
            chargeCode.description = chargeCode.description.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
          }
        });
      }
      
      if (this.companyChargeCodes && Array.isArray(this.companyChargeCodes)) {
        this.companyChargeCodes.forEach(chargeCode => {
          if (chargeCode.name) {
            chargeCode.name = chargeCode.name.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
          }
          if (chargeCode.description) {
            chargeCode.description = chargeCode.description.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
          }
        });
      }
    } catch (e) {
      console.error("Error in RemoveInvalidCharacter: ", e.message);
      logError("Error in RemoveInvalidCharacter: " + e.message);
    }
  }
}

module.exports = {
  getChargeCodesResult,
  getChargeCodesCriteria,
  ChargeCode,
  ResultStatus,
  PsString
}; 