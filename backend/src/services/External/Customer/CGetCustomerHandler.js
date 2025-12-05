
const customerWsdlItems = require('../../../../../backend/src/controllers/External/Customer/CustomerDto');
const {executeReader, logError, getConfigsDetails, authentication, cleanInput, verifyColumnExistsInDatabase, formatDate} = require("../../../../../backend/src/utils/common");

class CGetCustomerHandler {
    constructor(doNotPullTransaction) {
        this.isTransactionRequired = false;
        if (typeof doNotPullTransaction === "boolean") {
            this.isTransactionRequired = doNotPullTransaction;
        } else {
            console.warn(
                "doNotPullTransaction is not a boolean, defaulting to false."
            );
            this.isTransactionRequired = false;
        }
        
        this._VechicleColumnsList = {};
        this._DobCustomTableNameColumn = "name";
        this._TenantVehicleCustomTableNameColumn = "";
        this._RoommateBirthDateLabel = "";
        this._RoommateBirthYearLabel = "";
        this._RoommateWorkLabel = "";
        this._RoommateHomeLabel = "";
        this._RoommateCellLabel = "";
        this._RoommateParkingPermit = "";
        this._CustWorkLabel = "";
        this._CustHomeLabel = "";
        this._CustFaxLabel = "";
        this._CustMobileLabel = "";
        this._BirthDateField = "";
        this._FederalIdLabel = "";
        this.genderField = "";
        this.incomeTable = "";
        this.maritalStatusField = "";
        this.customWriteoffsField = "";
        this.customWriteoffsFieldValue = "";
        this._customWriteoffsFieldValue = "";
    }

    // Convert .NET handle method to Node.js following the working structure
    async getCustomersService(authInfo, requestDto, decryptedDbName = null) {
        let propertyRemotePrimaryKey = null;
        if (requestDto.propertyRemotePrimaryKeyService && requestDto.propertyRemotePrimaryKeyService) {
            propertyRemotePrimaryKey = requestDto.propertyRemotePrimaryKeyService;
        }
        let customerStatus = requestDto.customerStatus;
        let dobFieldName = requestDto.dobFieldName;
        let dobTableName = requestDto.dobTableName;
        let secondaryNumber = requestDto.secondaryNumber;
        let LeaseRemotePrimaryKeys = requestDto.leaseRemotePrimaryKeys;

        let handleResult = {
            companyCustomers: [],
            resultInfo: {
                successful: true,
                messages: []
            }
        };

        try {
            console.log("Start of handler");
            
            // #region Validations
            if (propertyRemotePrimaryKey && (!propertyRemotePrimaryKey || propertyRemotePrimaryKey.trim() === "")) {
                propertyRemotePrimaryKey = null;
            }
            if (dobFieldName && (!dobFieldName || dobFieldName.trim() === "")) {
                dobFieldName = null;
            }
            if (dobTableName && (!dobTableName || dobTableName.trim() === "")) {
                dobTableName = null;
            }
            if (customerStatus && (!customerStatus || customerStatus.trim() === "")) {
                customerStatus = null;
            }
            if (secondaryNumber && (!secondaryNumber || secondaryNumber.trim() === "")) {
                secondaryNumber = null;
            }
            if (LeaseRemotePrimaryKeys && (!LeaseRemotePrimaryKeys || LeaseRemotePrimaryKeys.trim() === "")) {
                LeaseRemotePrimaryKeys = null;
            }
            if (requestDto.includeLedger == null) {
                requestDto.includeLedger = false;
            }
            if (requestDto.beginningBalancesOnly == null) {
                requestDto.beginningBalancesOnly = false;
            }
            if (requestDto.differentialQueue == null || (requestDto.differentialQueue && (!requestDto.differentialQueue || requestDto.differentialQueue.trim() === ""))) {
                requestDto.differentialQueue = "";
            }
            if (requestDto.differentialExtension == null || (!requestDto.differentialExtension || requestDto.differentialExtension.trim() === "")) {
                requestDto.differentialExtension = "0";
            }
            // #endregion

            // validateRequest(authInfo, propertyRemotePrimaryKey, dobFieldName, dobTableName);

            if (!decryptedDbName) {
                throw new Error("Error while connecting to database.");
            }

            if (customerStatus && customerStatus.trim() !== "") {
                console.log(`Get Customers call for [${customerStatus}] residents- Start`);
            } else {
                console.log("Get Customers - Start");
            }

            // #region Column Searched for Vehicle Information and Emergency contact address
            if (!this._VechicleColumnsList || Object.keys(this._VechicleColumnsList).length < 1) {
                let vechicleColumnRows = null;
                let vechColumnSql = "";
                try {
                    const isOracleDatabase = await this.isOracleDatabase(decryptedDbName);
                    if (!isOracleDatabase) {
                        vechColumnSql = `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WITH(NOLOCK) WHERE TABLE_NAME = 'TENANT_OTHERINFO'`;
                    } else {
                        vechColumnSql = `SELECT COLUMN_NAME FROM USER_TAB_COLUMNS WHERE UPPER(TABLE_NAME) ='TENANT_OTHERINFO'`;
                    }
                    
                    vechicleColumnRows = await executeReader(vechColumnSql, decryptedDbName);
                    if (vechicleColumnRows && Array.isArray(vechicleColumnRows)) {
                        for (let row of vechicleColumnRows) {
                            if (row.COLUMN_NAME != null && row.COLUMN_NAME !== undefined) {
                                const key = decryptedDbName + "~..~" + row.COLUMN_NAME.toString().toUpperCase();
                                if (!this._VechicleColumnsList[key]) {
                                    this._VechicleColumnsList[key] = row.COLUMN_NAME.toString().toUpperCase();
                                }
                            }
                        }
                    }
                } catch (error) {
                    console.error("Error fetching vehicle columns:", error);
                }
            }
            // #endregion

            // #region Get Customers
            handleResult.companyCustomers = await this.getAllCustomers(requestDto, propertyRemotePrimaryKey, customerStatus, dobFieldName, dobTableName, decryptedDbName);

            if (requestDto && requestDto.includeLedger && !requestDto.includeLedger) {
                try {
                    let customersList = {};
                    for (let customer of handleResult.companyCustomers) {
                        customer.transactionAmountDue = "0";
                        if (!customersList[customer.remotePrimaryKey]) {
                            customersList[customer.remotePrimaryKey] = customer;
                        }
                    }
                    
                    let custStatus = "";
                    if (customerStatus && customerStatus.trim() !== "") {
                        customerStatus = customerStatus.replace(/'/g, "");
                        let arrayCStatus = customerStatus.split(',').filter(item => item.trim() !== "");
                        if (arrayCStatus && arrayCStatus.length > 0) {
                            for (let i = 0; i < arrayCStatus.length; i++) {
                                if (arrayCStatus[i].toLowerCase().trim() === "current") {
                                    custStatus += (custStatus === "" ? "0" : ",0");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "past") {
                                    custStatus += (custStatus === "" ? "1" : ",1");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "future") {
                                    custStatus += (custStatus === "" ? "2" : ",2");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "evicted") {
                                    custStatus += (custStatus === "" ? "3" : ",3");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "notice") {
                                    custStatus += (custStatus === "" ? "4" : ",4");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "vacant") {
                                    custStatus += (custStatus === "" ? "5" : ",5");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "applicant") {
                                    custStatus += (custStatus === "" ? "6" : ",6");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "canceled") {
                                    custStatus += (custStatus === "" ? "7" : ",7");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "waitlist") {
                                    custStatus += (custStatus === "" ? "8" : ",8");
                                }
                                if (arrayCStatus[i].toLowerCase().trim() === "denied") {
                                    custStatus += (custStatus === "" ? "9" : ",9");
                                }
                            }
                        }
                    } else {
                        custStatus = "0,1,2,3,4,5,6,7,8,9";
                    }

                    let strSql = `SELECT
                                    tt.personRemotePrimaryKey,
                                    SUM( CASE tt.iType
                                        WHEN 7 THEN ( tt.sTotalAmount - tt.sAmountPaid )
                                        ELSE ( tt.sTotalAmount - allocation_amount ) * (-1)
                                    END ) AS transactionAmountDue
                                FROM (
                                        SELECT
                                            t.hPerson AS personRemotePrimaryKey,
                                            t.sTotalAmount AS transactionAmount,
                                            t.iType,
                                            t.sTotalAmount,
                                            t.sAmountPaid,
                                            SUM( ISNULL( d.sAmount, 0 ) ) OVER( PARTITION BY t.hmy ) AS allocation_amount
                                        FROM
                                            trans t WITH (NOLOCK)
                                            INNER JOIN tenant ten WITH (NOLOCK) ON t.hPerson = ten.hMyPerson AND t.hProp = ten.hProperty 
                                            LEFT JOIN Detail d ON d.hInvOrRec = t.hMy AND d.HCHKORCHG IS NOT NULL AND t.iType = 6
                                            LEFT JOIN acct a WITH (NOLOCK) ON a.hmy = t.hOffsetAcct
                                        WHERE
                                            t.hProp = ${propertyRemotePrimaryKey}
                                            AND t.iType IN (6,7)
                                            AND t.sTotalAmount <> 0
                                            AND ( t.iType = 7  OR ( t.void IS NULL OR t.void = 0 ) )
                                            AND ( a.deposit IS NULL OR a.deposit <> -1 )
                                            AND ten.iStatus IN (${custStatus})
                                    ) AS tt  
                            GROUP BY tt.personRemotePrimaryKey
                            HAVING SUM( CASE tt.iType
                                WHEN 7 THEN ( tt.sTotalAmount - tt.sAmountPaid )
                                ELSE ( tt.sTotalAmount - allocation_amount ) * (-1)
                            END ) <> 0`;

                    let objDataReader = null;
                    try {
                        objDataReader = await executeReader(strSql, decryptedDbName);
                        if (objDataReader && Array.isArray(objDataReader)) {
                            for (let row of objDataReader) {
                                let personRemotePrimaryKey = "";
                                let transactionAmountDue = "";
                                if (row.personRemotePrimaryKey !== null && row.personRemotePrimaryKey !== undefined) {
                                    personRemotePrimaryKey = row.personRemotePrimaryKey.toString();
                                }
                                if (row.transactionAmountDue !== null && row.transactionAmountDue !== undefined) {
                                    transactionAmountDue = row.transactionAmountDue.toString();
                                }

                                try {
                                    if (transactionAmountDue && transactionAmountDue.trim() !== "" && personRemotePrimaryKey && personRemotePrimaryKey.trim() !== "") {
                                        if (customersList[personRemotePrimaryKey]) {
                                            customersList[personRemotePrimaryKey].transactionAmountDue = transactionAmountDue;
                                        }
                                    }
                                } catch (error) {
                                    // Ignore errors
                                }
                            }
                        }
                    } catch (error) {
                        console.error("Error in transaction amount query:", error);
                    }
                } catch (error) {
                    console.error("Error in transaction processing:", error);
                }
            }
            console.log("Get Customers - End");
            // #endregion

            if (!requestDto.includeLedger) {
                // #region Get Roommates
                console.log("Get Roommates  - Start");
                try {
                    if (handleResult.companyCustomers) {
                        // #region Get Roommates
                        if (handleResult.companyCustomers.length > 999) {
                            let tempList = [];
                            let customersList = [];
                            for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                                tempList.push(handleResult.companyCustomers[i]);
                                if (i > 0 && i % 999 === 0) {
                                    await this.getRoommates(tempList, dobFieldName, dobTableName, propertyRemotePrimaryKey, decryptedDbName);
                                    customersList = customersList.concat(tempList);
                                    tempList = [];
                                }
                            }
                            if (tempList.length > 0) {
                                await this.getRoommates(tempList, dobFieldName, dobTableName, propertyRemotePrimaryKey, decryptedDbName);
                                customersList = customersList.concat(tempList);
                            }
                            handleResult.companyCustomers = customersList;
                        } else {
                            await this.getRoommates(handleResult.companyCustomers, dobFieldName, dobTableName, propertyRemotePrimaryKey, decryptedDbName);
                        }
                        // #endregion
                    }
                } catch (ex) {
                    handleResult.resultInfo.messages.push("Error while pulling roommates: " + ex.message);
                }
                console.log("Get Roommates  - End");
                // #endregion

                // #region Get Prospects
                // handleResult.companyCustomers = handleResult.companyCustomers.concat(await this.getProspects(propertyRemotePrimaryKey, customerStatus));
                // #endregion

                // #region Vehicle Info
                console.log("Vehicle Info - Start");
                const config = require('../../../../default.config');
                let tenantVehicleCustomTableName = config.custom_tenant_vehicle_table_name;
                if (tenantVehicleCustomTableName && tenantVehicleCustomTableName.trim() !== "") {
                    this._TenantVehicleCustomTableNameColumn = tenantVehicleCustomTableName.trim();
                    if (this._TenantVehicleCustomTableNameColumn.toLowerCase() === "leasebut1") {
                        if (handleResult.companyCustomers.length > 999) {
                            let tempList = [];
                            let customersList = [];
                            for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                                tempList.push(handleResult.companyCustomers[i]);
                                if (i > 0 && i % 999 === 0) {
                                    await this.getCustomVehicleInformation(tempList, this._TenantVehicleCustomTableNameColumn, decryptedDbName);
                                    customersList = customersList.concat(tempList);
                                    tempList = [];
                                }
                            }
                            if (tempList.length > 0) {
                                await this.getCustomVehicleInformation(tempList, this._TenantVehicleCustomTableNameColumn, decryptedDbName);
                                customersList = customersList.concat(tempList);
                            }
                            handleResult.companyCustomers = customersList;
                        } else {
                            await this.getCustomVehicleInformation(handleResult.companyCustomers, this._TenantVehicleCustomTableNameColumn, decryptedDbName);
                        }
                    }
                } else {
                    if (handleResult.companyCustomers.length > 999) {
                        let tempList = [];
                        let customersList = [];
                        for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                            tempList.push(handleResult.companyCustomers[i]);
                            if (i > 0 && i % 999 === 0) {
                                await this.getVehicleInformation(tempList, decryptedDbName);
                                customersList = customersList.concat(tempList);
                                tempList = [];
                            }
                        }
                        if (tempList.length > 0) {
                            await this.getVehicleInformation(tempList, decryptedDbName);
                            customersList = customersList.concat(tempList);
                        }
                        handleResult.companyCustomers = customersList;
                    } else {
                        await this.getVehicleInformation(handleResult.companyCustomers, decryptedDbName);
                    }
                }
                console.log("Vehicle Info - End");
                // #endregion

                // #region Pet Information
                console.log("Pet Information - Start");
                try {
                    if (handleResult.companyCustomers.length > 999) {
                        let tempList = [];
                        let customersList = [];
                        for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                            tempList.push(handleResult.companyCustomers[i]);
                            if (i > 0 && i % 999 === 0) {
                                await this.getPetInformation(tempList, decryptedDbName);
                                customersList = customersList.concat(tempList);
                                tempList = [];
                            }
                        }
                        if (tempList.length > 0) {
                            await this.getPetInformation(tempList, decryptedDbName);
                            customersList = customersList.concat(tempList);
                        }
                        handleResult.companyCustomers = customersList;
                    } else {
                        await this.getPetInformation(handleResult.companyCustomers, decryptedDbName);
                    }
                } catch (e) {
                    console.error("Error in pet information:", e);
                }
                console.log("Pet Information - End");
                // #endregion

                // #region Renters Insurance
                console.log("Renters Insurance - Start");
                let objLb6Table = null;
                let strRITable = "select id from dbo.sysobjects where id = object_id('ITF_RI_POLICY')";
                const isOracleDatabase = await this.isOracleDatabase(decryptedDbName);
                if (isOracleDatabase) {
                    strRITable = "Select table_name from User_Tables where UPPER(table_name) = 'ITF_RI_POLICY'";
                }
                
                let objRITable = null;
                try {
                    const result = await executeReader(strRITable, decryptedDbName);
                    objRITable = result && result.length > 0 ? result[0] : null;
                } catch (error) {
                    console.error("Error checking ITF_RI_POLICY table:", error);
                }

                let tenantinsuranceTableName = config.custom_tenant_insurance_table_name || "";
                if (tenantinsuranceTableName && tenantinsuranceTableName.trim() !== "") {
                    let lb6Table = "select id from dbo.sysobjects where id = object_id('" + tenantinsuranceTableName + "')";
                    if (isOracleDatabase) {
                        lb6Table = "Select table_name from User_Tables where UPPER(table_name) = '" + tenantinsuranceTableName.toUpperCase() + "'";
                    }
                    
                    try {
                        const result = await executeReader(lb6Table, decryptedDbName);
                        objLb6Table = result && result.length > 0 ? result[0] : null;
                    } catch (error) {
                        console.error("Error checking custom insurance table:", error);
                    }
                }

                if (objRITable) {
                    await this.getRentersInsurance(handleResult.companyCustomers, decryptedDbName, objLb6Table);
                    if (handleResult.companyCustomers.length > 999) {
                        let tempList = [];
                        let customersList = [];
                        for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                            tempList.push(handleResult.companyCustomers[i]);
                            if (i > 0 && i % 999 === 0) {
                                await this.getRentersInsurance(tempList, decryptedDbName, objLb6Table);
                                customersList = customersList.concat(tempList);
                                tempList = [];
                            }
                        }
                        if (tempList.length > 0) {
                            await this.getRentersInsurance(tempList, decryptedDbName, objLb6Table);
                            customersList = customersList.concat(tempList);
                        }
                        handleResult.companyCustomers = customersList;
                    } else {
                        await this.getRentersInsurance(handleResult.companyCustomers, decryptedDbName, objLb6Table);
                    }
                } else {
                    handleResult.resultInfo.messages.push("Warning: Table 'ITF_RI_POLICY' does not exists");
                }
                console.log("Renters Insurance - End");
                // #endregion

                // #region "Lead Contact"
                console.log("Lead Contact - Start");
                try {
                    let custStatus = "APPLICANT";
                    if (customerStatus && customerStatus.trim() !== "") {
                        customerStatus = customerStatus.replace(/'/g, "");
                        let arrayCStatus = customerStatus.split(',').filter(item => item.trim() !== "");
                        if (arrayCStatus && arrayCStatus.length === 1) {
                            custStatus = arrayCStatus[0].toUpperCase().trim();
                        }
                    }

                    if (handleResult.companyCustomers.length > 999) {
                        let tempList = [];
                        let customersList = [];
                        for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                            tempList.push(handleResult.companyCustomers[i]);
                            if (i > 0 && i % 999 === 0) {
                                await this.getProspectContacts(tempList, custStatus, decryptedDbName);
                                customersList = customersList.concat(tempList);
                                tempList = [];
                            }
                        }
                        if (tempList.length > 0) {
                            await this.getProspectContacts(tempList, custStatus, decryptedDbName);
                            customersList = customersList.concat(tempList);
                        }
                        handleResult.companyCustomers = customersList;
                    } else {
                        await this.getProspectContacts(handleResult.companyCustomers, custStatus, decryptedDbName);
                    }
                } catch (error) {
                    console.error("Error in lead contact:", error);
                }
                console.log("Lead Contact - End");
                // #endregion
            } else if (requestDto.includeLedger) {
                // #region Get Ledger
                const CustomerLedger = require('./CGetCustomerLedgerHandler');
                let ledgerHandler = new CustomerLedger();
                let customersList = {};
                for (let customer of handleResult.companyCustomers) {
                    if (!customersList[customer.leaseRemotePrimaryKey]) {
                        customersList[customer.leaseRemotePrimaryKey] = customer;
                    } else {
                        let companyCustomerTemp = customersList[customer.leaseRemotePrimaryKey];
                        if (!companyCustomerTemp.birthDate || companyCustomerTemp.birthDate.trim() === "") {
                            companyCustomerTemp.birthDate = customer.birthDate;
                        }
                        if (!companyCustomerTemp.taxNumber || companyCustomerTemp.taxNumber.trim() === "") {
                            companyCustomerTemp.taxNumber = customer.taxNumber;
                        }
                    }
                }
                if (Object.keys(customersList).length > 0) {
                    await ledgerHandler.handle(authInfo, propertyRemotePrimaryKey, requestDto.leaseRemotePrimaryKeys, customersList, requestDto.openItemsOnly, requestDto.beginningBalancesOnly, requestDto.ledgerRetrievalDate, decryptedDbName);
                }
                // #endregion

                // #region Filter Residents
                // if (handleResult && handleResult.companyCustomers) {
                //     for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                //         if (requestCriteria.leaseRemotePrimaryKeys != null && requestCriteria.leaseRemotePrimaryKeys.Value != null
                //             && !requestCriteria.leaseRemotePrimaryKeys.Value.includes("'" + handleResult.companyCustomers[i].leaseRemotePrimaryKey + "'")) {
                //             handleResult.companyCustomers.splice(i, 1);
                //             i--;
                //         }
                //     }
                // }
                // #endregion
            }

            // sortCustomerListByTheirStatus(handleResult.companyCustomers);
            if (config.filterOutInvalidASCIICharactersInCustomersCall && config.filterOutInvalidASCIICharactersInCustomersCall === "1") {
                this.removeInvalidCharacter(handleResult);
            }
        } catch (e) {
            let strErrors = "";
            strErrors += e.message + "<<";
            strErrors += console.error(e.message);
            strErrors += console.error(e.stack);
            handleResult.resultInfo.messages.push(strErrors);
            handleResult.resultInfo.successful = false;
        }
        console.log("End of customers call");
        return handleResult;
    }

    // Helper method to remove invalid characters
    removeInvalidCharacter(handleResult) {
        // Implementation for removing invalid ASCII characters
        // This would need to be implemented based on the specific requirements
    }

    static _DobCustomTableNameColumn = "sLessee"; // Default column name for custom DOB table
    static _VechicleColumnsList = {}; // This would be populated with vehicle column information
    static async getVehicleInformation(lstCompanyCustomers, decryptedDbName = null) {
        let allCustomers = {};
        let customerKeys = "";

        lstCompanyCustomers.forEach(customer => {
            if (customer.remotePrimaryKey.includes("P")) {
                return; // Skip if contains "P"
            }
            if (!allCustomers[customer.remotePrimaryKey]) {
                customerKeys += customer.remotePrimaryKey + ",";
                allCustomers[customer.remotePrimaryKey] = customer;
            }
        });

        if (customerKeys.endsWith(",")) {
            customerKeys = customerKeys.slice(0, -1);
        }

        if (Object.keys(allCustomers).length < 1) {
            return;
        }

        let strSqlVehicleInfo = `
            SELECT 
                pros.hMy AS remotePrimaryKey,
                pros.hTenant AS personRemotePrimaryKey,
                pros.sCode AS sequenceId,
                ISNULL(pros.sFirstName,'') + ' ' + ISNULL(pros.sLastName,'') AS personName,
                COALESCE(tInfo.sAutoLicense1,pros.sAutoLicense1) AS vehicleLicensePlateNumber,
                COALESCE(tInfo.sAutoLicense2,pros.sAutoLicense2) AS vehicleLicensePlateNumber2,
                CASE WHEN ISNULL(pros.dAutoYear1,0) <> 0 THEN pros.dAutoYear1 ELSE tInfo.dAutoYear1 END AS vehicleyear,
                CASE WHEN ISNULL(pros.dAutoYear2,0) <> 0 THEN pros.dAutoYear2 ELSE tInfo.dAutoYear2 END AS vehicleYear2,
                COALESCE(tInfo.sAutoType1,pros.sAutoType1) AS vehicleMake,
                COALESCE(tInfo.sAutoType2,pros.sAutoType2) AS vehicleMake2,
                COALESCE(tInfo.sAutoType1,pros.sAutoType1) AS vehicleType,
                COALESCE(tInfo.sAutoType2,pros.sAutoType2) AS vehicleType2,
                COALESCE(tInfo.sAutoModel1,pros.sAutoModel1) AS vehicleModel,
                COALESCE(tInfo.sAutoModel2,pros.sAutoModel2) AS vehicleModel2,
                COALESCE(tInfo.sAutoColor1,pros.sAutoColor1) AS vehicleColor,
                COALESCE(tInfo.sAutoColor2,pros.sAutoColor2) AS vehicleColor2,
                COALESCE(tInfo.sAutoState1,pros.sAutoState1) AS vehicleStateCode,
                COALESCE(tInfo.sAutoState2,pros.sAutoState2) AS vehicleStateCode2,
                '' AS sspace,
                '' AS sgarage,
                '' AS spermit,
                '' AS sstorage
            FROM 
                Tenant_Otherinfo tInfo WITH (NOLOCK)
                LEFT JOIN prospect pros WITH (NOLOCK) ON pros.hTenant = tInfo.hTenant
            WHERE 
                tInfo.hTenant IN (${customerKeys})
        `;

        // Oracle version (commented out for reference)
        /*
        strSqlVehicleInfo = `
            SELECT 
                hMy as remotePrimaryKey,
                hTenant as personRemotePrimaryKey,
                sCode as sequenceId,
                NVL(sFirstName,'') || ' ' || NVL(sLastName,'') as personName,
                sAutoLicense1 as vehicleLicensePlateNumber,
                sAutoLicense2 as vehicleLicensePlateNumber2,
                dAutoYear1 as vehicleyear,
                dAutoYear2 as vehicleYear2,
                '' as vehicleMake,
                sAutoType1 AS vehicleType,
                sAutoType2 AS vehicleType2,
                sAutoModel1 AS vehicleModel,
                sAutoModel2 AS vehicleModel2,
                sAutoColor1 AS vehicleColor,
                sAutoColor2 AS vehicleColor2,
                sAutoState1 AS vehicleStateCode,
                sAutoState2 AS vehicleStateCode2,
                '' AS sspace,
                '' AS sgarage,
                '' AS spermit,
                '' AS sstorage
            FROM 
                prospect WITH (NOLOCK)
            WHERE 
                hTenant in (${customerKeys})
        `;
        */

        try {
            const vehicleInfoRows = await executeReader(strSqlVehicleInfo, decryptedDbName);
            await this.assignCustomVehicleFromDataReader(allCustomers, vehicleInfoRows);
        } catch (error) {
            console.error("Error in getVehicleInformation:", error);
            throw error;
        }
    }

    static async assignCustomVehicleFromDataReader(allCustomers, vehicleInfoRows) {
        try {
            vehicleInfoRows.forEach(row => {
                if (!row.vehicleType && !row.vehicleType2 && !row.vehicleLicensePlateNumber) {
                    return; // Skip if no vehicle data
                }

                const customer = allCustomers[row.personRemotePrimaryKey];
                if (!customer) {
                    return; // Skip if customer not found
                }

                // Create first vehicle
                const newCompanyCustomerVehicle = new customerWsdlItems.customerVehicle();
                newCompanyCustomerVehicle.remotePrimaryKey = row.personRemotePrimaryKey.toString();
                
                if (row.vehicleType && row.vehicleType.toString().toLowerCase()) {
                    newCompanyCustomerVehicle.remotePrimaryKey += "~..~" + row.vehicleType.toString();
                }

                // Assign first vehicle properties
                if (row.personRemotePrimaryKey) {
                    newCompanyCustomerVehicle.personRemotePrimaryKey = row.personRemotePrimaryKey.toString();
                }
                if (row.sequenceId) {
                    newCompanyCustomerVehicle.sequenceId = row.sequenceId.toString();
                }
                if (row.personName) {
                    newCompanyCustomerVehicle.personName = row.personName.toString();
                }
                if (row.vehicleType) {
                    newCompanyCustomerVehicle.vehicleType = row.vehicleType.toString();
                }
                if (row.vehicleLicensePlateNumber) {
                    newCompanyCustomerVehicle.vehicleLicensePlateNumber = row.vehicleLicensePlateNumber.toString();
                }
                if (row.vehicleyear) {
                    newCompanyCustomerVehicle.vehicleYear = row.vehicleyear.toString();
                }
                if (row.vehicleMake) {
                    newCompanyCustomerVehicle.vehicleMake = row.vehicleMake.toString();
                }
                if (row.vehicleModel) {
                    newCompanyCustomerVehicle.vehicleModel = row.vehicleModel.toString();
                }
                if (row.vehicleColor) {
                    newCompanyCustomerVehicle.vehicleColor = row.vehicleColor.toString();
                }
                if (row.vehicleStateCode) {
                    newCompanyCustomerVehicle.vehicleStateCode = row.vehicleStateCode.toString();
                }
                if (row.sspace) {
                    newCompanyCustomerVehicle.sspace = row.sspace.toString();
                }
                if (row.sgarage) {
                    newCompanyCustomerVehicle.sgarage = row.sgarage.toString();
                }
                if (row.spermit) {
                    newCompanyCustomerVehicle.spermit = row.spermit.toString();
                }
                if (row.sstorage) {
                    newCompanyCustomerVehicle.sstorage = row.sstorage.toString();
                }

                // Initialize vehicleInfo array if not exists
                if (!customer.vehicleInfo) {
                    customer.vehicleInfo = [];
                }
                customer.vehicleInfo.push(newCompanyCustomerVehicle);

                // Create second vehicle if data exists
                if (row.vehicleModel2 || row.vehicleType2) {
                        const newCompanyCustomerVehicle2 = new customerWsdlItems.customerVehicle();
                        newCompanyCustomerVehicle2.remotePrimaryKey = row.personRemotePrimaryKey.toString();

                    if (row.vehicleType2) {
                        newCompanyCustomerVehicle2.remotePrimaryKey += "~..~" + row.vehicleType2.toString();
                    }

                    // Assign second vehicle properties
                    if (row.personRemotePrimaryKey) {
                        newCompanyCustomerVehicle2.personRemotePrimaryKey = row.personRemotePrimaryKey.toString();
                    }
                    if (row.sequenceId) {
                        newCompanyCustomerVehicle2.sequenceId = row.sequenceId.toString();
                    }
                    if (row.personName) {
                        newCompanyCustomerVehicle2.personName = row.personName.toString();
                    }
                    if (row.vehicleMake2) {
                        newCompanyCustomerVehicle2.vehicleMake = row.vehicleMake2.toString();
                    }
                    if (row.vehicleType2) {
                        newCompanyCustomerVehicle2.vehicleType = row.vehicleType2.toString();
                    }
                    if (row.vehicleLicensePlateNumber2) {
                        newCompanyCustomerVehicle2.vehicleLicensePlateNumber = row.vehicleLicensePlateNumber2.toString();
                    }
                    if (row.vehicleColor2) {
                        newCompanyCustomerVehicle2.vehicleColor = row.vehicleColor2.toString();
                    }
                    if (row.vehicleModel2) {
                        newCompanyCustomerVehicle2.vehicleModel = row.vehicleModel2.toString();
                    }
                    if (row.vehicleStateCode2) {
                        newCompanyCustomerVehicle2.vehicleStateCode = row.vehicleStateCode2.toString();
                    }
                    if (row.vehicleYear2) {
                        newCompanyCustomerVehicle2.vehicleYear = row.vehicleYear2.toString();
                    }
                    if (row.sspace) {
                        newCompanyCustomerVehicle2.sspace = row.sspace.toString();
                    }
                    if (row.sgarage) {
                        newCompanyCustomerVehicle2.sgarage = row.sgarage.toString();
                    }
                    if (row.spermit) {
                        newCompanyCustomerVehicle2.spermit = row.spermit.toString();
                    }
                    if (row.sstorage) {
                        newCompanyCustomerVehicle2.sstorage = row.sstorage.toString();
                    }

                    if (!customer.vehicleInfo) {
                        customer.vehicleInfo = [];
                    }
                    customer.vehicleInfo.push(newCompanyCustomerVehicle2);
                }
            });
        } catch (error) {
            console.error("Error in assignCustomVehicleFromDataReader:", error);
            throw error;
        }
    }

    static async getRentersInsurance(customersList, m_objDatabase, objLb6Table = null, decryptedDbName = null) {
        let customerKeys = "";

        // Create customer key list
        customersList.forEach(customer => {
            if (customer.remotePrimaryKey.includes("P")) {
                return; // Skip if contains "P"
            } else if (customer.remotePrimaryKey.includes(".")) {
                const start = customer.remotePrimaryKey.indexOf('.') + 3;
                const keyToAdd = customer.remotePrimaryKey.substring(0, start - 4);
                if (!customerKeys.includes(keyToAdd)) {
                    customerKeys += keyToAdd + ",";
                }
            } else {
                if (!customerKeys.includes(customer.remotePrimaryKey)) {
                    customerKeys += customer.remotePrimaryKey + ",";
                }
            }
        });

        if (customerKeys.endsWith(",")) {
            customerKeys = customerKeys.substring(0, customerKeys.lastIndexOf(","));
        }

        if (!customerKeys) {
            return;
        }

        let strSql = "";

        // SQL Server version
        strSql = `
            SELECT 
                hmy AS remotePrimaryKey,
                hTenant AS leaseRemotePrimaryKey,
                CASE
                    WHEN hMyPerson IS NULL THEN NULL 
                    WHEN hTenant <> hMyPerson THEN 'T' + CONVERT(VARCHAR, hTenant) + '~..~R' + CONVERT(VARCHAR, hMyPerson)
                    ELSE CONVERT(VARCHAR, hMyPerson) 
                END AS customerRemotePrimaryKey,
                sInsurer AS insurer,
                sPolicyNumber AS policyNumber,
                sPolicyTitle AS policyTitle,
                dLiabilityAmount AS liabilityAmount,
                dtEffective AS dateEffective,
                dtExpire AS dateExpire,
                dtCancel AS dateCancel,
                sNotes AS notes,
                bRenewal AS renewal,
                bRequiredForMoveIn AS requiredForMoveIn,
                bPMInterested AS isPmInterestedParty
            FROM    
                ITF_RI_Policy WITH (NOLOCK)
            WHERE 
                hTenant IN (${customerKeys})
        `;

        if (objLb6Table != null) {
            strSql += `
                UNION ALL
                SELECT
                    leasebut6.hmy AS remotePrimaryKey,
                    leasebut6.hcode AS leaseRemotePrimaryKey,
                    CONVERT(VARCHAR, leasebut6.hcode) AS customerRemotePrimaryKey,
                    leasebut6.THIRD_PARTY_NAME AS insurer,
                    leasebut6.THIRD_PARTY_AGENT AS policyNumber,
                    NULL AS policyTitle,
                    leasebut6.COVERAGE_AMT AS liabilityAmount,
                    leasebut6.INS_EFF_DATE AS dateEffective,
                    leasebut6.INS_EXP_DATE AS dateExpire,
                    NULL AS dateCancel,
                    NULL AS notes,
                    NULL AS renewal,
                    NULL AS requiredForMoveIn,
                    NULL AS isPmInterestedParty
                FROM    
                    leasebut6 WITH (NOLOCK) 
                WHERE 
                    hcode IN (${customerKeys})
            `;
        }

        // Oracle version (commented out for reference)
        /*
        strSql = `
            SELECT 
                hmy AS remotePrimaryKey,
                hTenant AS leaseRemotePrimaryKey,
                CASE
                    WHEN hMyPerson IS NULL THEN NULL 
                    WHEN hTenant <> hMyPerson THEN 'T' || TO_CHAR(hTenant) || '~..~R' || TO_CHAR(hMyPerson)
                    ELSE TO_CHAR(hMyPerson) 
                END AS customerRemotePrimaryKey,
                sInsurer AS insurer,
                sPolicyNumber AS policyNumber,
                sPolicyTitle AS policyTitle,
                dLiabilityAmount AS liabilityAmount,
                dtEffective AS dateEffective,
                dtExpire AS dateExpire,
                dtCancel AS dateCancel,
                sNotes AS notes,
                bRenewal AS renewal,
                bRequiredForMoveIn AS requiredForMoveIn,
                bPMInterested AS isPmInterestedParty
            FROM 
                ITF_RI_Policy
            WHERE 
                hTenant IN (${customerKeys})
        `;
        */

        try {
            const objDataReader = await executeReader(strSql, decryptedDbName);
            const _customerRenterInsurance = await this.assignRentersInsuranceListFromDataReader(objDataReader);
            
            // Assign Renters Insurance to Company customers
            customersList.forEach(customer => {
                const _customerRpk = customer.remotePrimaryKey;
                customer.arrRentersInsurance = _customerRenterInsurance[_customerRpk] || [];
            });
        } catch (error) {
            console.error("Error in getRentersInsurance:", error);
            console.error("Error message:", error.message);
            console.error("Stack trace:", error.stack);
        }
    }

    static async assignRentersInsuranceListFromDataReader(objDataReader) {
        const rentersInsuranceList = {};
        let rentersInsurances = [];

        try {
            objDataReader.forEach(row => {
                const newRentersInsurance = new customerWsdlItems.rentersInsurance();

                if (row.remotePrimaryKey) {
                    newRentersInsurance.remotePrimaryKey = row.remotePrimaryKey.toString();
                }
                if (row.leaseRemotePrimaryKey) {
                    newRentersInsurance.leaseRemotePrimaryKey = row.leaseRemotePrimaryKey.toString();
                }
                if (row.customerRemotePrimaryKey) {
                    newRentersInsurance.customerRemotePrimaryKey = row.customerRemotePrimaryKey.toString();
                }
                if (row.insurer) {
                    newRentersInsurance.insurer = row.insurer.toString();
                }
                if (row.policyNumber) {
                    newRentersInsurance.policyNumber = row.policyNumber.toString();
                }
                if (row.policyTitle) {
                    newRentersInsurance.policyTitle = row.policyTitle.toString();
                }
                if (row.notes) {
                    newRentersInsurance.notes = row.notes.toString();
                }
                if (row.dateEffective) {
                    newRentersInsurance.dateEffective = row.dateEffective.toString();
                }
                if (row.dateExpire) {
                    newRentersInsurance.dateExpire = row.dateExpire.toString();
                }
                if (row.dateCancel) {
                    newRentersInsurance.dateCancel = row.dateCancel.toString();
                }
                if (row.liabilityAmount) {
                    newRentersInsurance.liabilityAmount = parseFloat(row.liabilityAmount);
                }
                if (row.renewal !== null && row.renewal !== undefined) {
                    newRentersInsurance.renewal = Boolean(row.renewal);
                }
                if (row.requiredForMoveIn !== null && row.requiredForMoveIn !== undefined) {
                    newRentersInsurance.requiredForMoveIn = Boolean(row.requiredForMoveIn);
                }
                if (row.isPmInterestedParty !== null && row.isPmInterestedParty !== undefined) {
                    newRentersInsurance.isPmInterestedParty = Boolean(row.isPmInterestedParty);
                }

                const leaseKey = row.leaseRemotePrimaryKey ? row.leaseRemotePrimaryKey.toString().trim() : "";

                if (rentersInsuranceList[leaseKey]) {
                    if (!rentersInsuranceList[leaseKey]) {
                        rentersInsuranceList[leaseKey] = [];
                    }
                    rentersInsuranceList[leaseKey].push(newRentersInsurance);
                } else {
                    rentersInsurances = [];
                    rentersInsurances.push(newRentersInsurance);
                    rentersInsuranceList[leaseKey] = rentersInsurances;
                }
            });
        } catch (error) {
            console.error("Error in assignRentersInsuranceListFromDataReader:", error);
            console.error("Error message:", error.message);
            console.error("Stack trace:", error.stack);
        }

        return rentersInsuranceList;
    }

    static async getAllCustomers(requestCriteria, propertyRemotePrimaryKey, customerStatus, dobFieldName, dobTableName, decryptedDbName = null) {
        try {
            // Process secondary number and lease remote primary keys
            if (requestCriteria && requestCriteria.secondaryNumber) {
                requestCriteria.secondaryNumber = requestCriteria.secondaryNumber.replace(/'/g, "");
                const split = requestCriteria.secondaryNumber.split(/[,\t ]/).filter(item => item.trim() !== "");
                requestCriteria.secondaryNumber = "'" + split.join("','") + "'";
            }

            if (requestCriteria && requestCriteria.leaseRemotePrimaryKeys) {
                requestCriteria.leaseRemotePrimaryKeys = requestCriteria.leaseRemotePrimaryKeys.replace(/'/g, "");
                const split = requestCriteria.leaseRemotePrimaryKeys.split(/[,\t ]/).filter(item => item.trim() !== "");
                requestCriteria.leaseRemotePrimaryKeys = "'" + split.join("','") + "'";
            }

            let hLeaseInterval = {};
            if (requestCriteria && !requestCriteria.includeLedger) {
                hLeaseInterval = await this.getLeaseInterval(propertyRemotePrimaryKey, decryptedDbName);
            }

            const customers = [];
            let dobField = null;
            const ContactNumbers = ["SPHONENUM0", "SPHONENUM1", "SPHONENUM2", "SPHONENUM3", "SPHONENUM4", "SPHONENUM5", "SPHONENUM6", "SPHONENUM7", "SPHONENUM8", "SPHONENUM9"];
            const listPhoneNumber = [];
            let phoneNumber = "";

            // Fetch dynamic column names - Phone Number, Date of Birth
            let _CustWorkLabel = "";
            let _CustHomeLabel = "";
            let _CustFaxLabel = "";
            let _CustMobileLabel = "";
            let _BirthDateField = "";
            let _IsYobOnly = false;
            let objCustomerPhoneLables = null;
            let objCustomerTenantLables = null;

            if (!_CustWorkLabel || !_CustHomeLabel || !_CustFaxLabel || !_CustMobileLabel) {
                const strPhoneLabelSql = "SELECT DISTINCT element, text FROM label WITH (NOLOCK) WHERE SUBTYPE='PHONE LABEL' ORDER BY element";
                const PhoneLabelRows = await executeReader(strPhoneLabelSql, decryptedDbName);
                objCustomerPhoneLables = new customerWsdlItems.customerPhoneLables();
                await objCustomerPhoneLables.assignCustomerPhoneLabelsFromDataReader(PhoneLabelRows);
                
                _CustWorkLabel = objCustomerPhoneLables.strWorkLabel;
                _CustHomeLabel = objCustomerPhoneLables.strHomeLabel;
                _CustFaxLabel = objCustomerPhoneLables.strFaxLabel;
                _CustMobileLabel = objCustomerPhoneLables.strMobileLabel;

                ContactNumbers.forEach(textLabel => {
                    if (textLabel !== _CustWorkLabel && textLabel !== _CustFaxLabel && textLabel !== _CustMobileLabel) {
                        listPhoneNumber.push("NULLIF(t." + textLabel + ",'')");
                    }
                });
                phoneNumber = listPhoneNumber.join(",");
            }

            if (!_BirthDateField) {
                const strTenantLabelSql = "SELECT DISTINCT element, text FROM label WITH (NOLOCK) WHERE SUBTYPE='TENANT32 FIELDS' ORDER BY element";
                const TenantLabelRows = await executeReader(strTenantLabelSql, decryptedDbName);
                objCustomerTenantLables = new customerWsdlItems.customerTenantLables();
                _IsYobOnly = await objCustomerTenantLables.assignCustomerTenantLabelsFromDataReader(TenantLabelRows);
                
                if (objCustomerTenantLables.strBirthDateField && objCustomerTenantLables.strBirthDateField !== "") {
                    dobField = objCustomerTenantLables.strBirthDateField;
                    _BirthDateField = dobField;
                } else {
                    dobField = null;
                }
            } else {
                dobField = _BirthDateField;
            }

            // Configuration settings - These would come from configuration in a real implementation
            let genderField = "";
            let maritalStatusField = "";
            let incomeTable = "";
            let customWriteoffsField = "";
            let customWriteoffsFieldValue = "";
            let _customWriteoffsFieldValue = "";

            // Configuration Manager AppSettings equivalent
            // if (null != ConfigurationManager.AppSettings["customGenderField"] && !String.IsNullOrEmpty(ConfigurationManager.AppSettings["customGenderField"].Trim()))
            //     genderField = ConfigurationManager.AppSettings["customGenderField"].Trim();

            // if (null != ConfigurationManager.AppSettings["customMaritalStatusField"] && !String.IsNullOrEmpty(ConfigurationManager.AppSettings["customMaritalStatusField"].Trim()))
            //     maritalStatusField = ConfigurationManager.AppSettings["customMaritalStatusField"].Trim();

            // if (null != ConfigurationManager.AppSettings["customIncomeTable"] && !String.IsNullOrEmpty(ConfigurationManager.AppSettings["customIncomeTable"].Trim()))
            //     incomeTable = ConfigurationManager.AppSettings["customIncomeTable"].Trim();

            // if (null != ConfigurationManager.AppSettings["customWriteoffsField"] && !String.IsNullOrEmpty(ConfigurationManager.AppSettings["customWriteoffsField"].Trim()))
            //     customWriteoffsField = ConfigurationManager.AppSettings["customWriteoffsField"].Trim();

            // if (null != ConfigurationManager.AppSettings["customWriteoffsFieldValue"] && !String.IsNullOrEmpty(ConfigurationManager.AppSettings["customWriteoffsFieldValue"].Trim()))
            //     customWriteoffsFieldValue = ConfigurationManager.AppSettings["customWriteoffsFieldValue"].Trim();

            if (customWriteoffsFieldValue && customWriteoffsFieldValue !== "") {
                _customWriteoffsFieldValue = "'" + customWriteoffsFieldValue.replace(/,/g, "','") + "'";
            }

            // Check if MonthToMonth column exists
            const isMonthToMonth = await verifyColumnExistsInDatabase("tenant", "bmtm", decryptedDbName);

            // Build SQL Query - SQL Server version
            let strSql = `SELECT DISTINCT 
                               convert(varchar,t.HMYPERSON) AS remotePrimaryKey,
                               t.sCode AS secondaryNumber,
                               t.hProperty AS propertyRemotePrimaryKey,
                               convert(varchar,t.hUnit) AS unitRemotePrimaryKey,
                               t.hProspect AS prospectRemotePrimaryKey,
                               u.HUNITTYPE as unitTypeRemotePrimaryKey,
                               u.sCode AS unitNumber, 
                               CASE WHEN ISNULL (u.EXCLUDE, 0) = -1 THEN 'true' ELSE 'false' END AS isMiscellaneousIncome,
                               t.hmyperson AS applicantRemotePrimaryKey,
                               CASE t.iStatus WHEN 0 THEN 'Current' 
                                    WHEN 1 THEN 'Past' 
                                    WHEN 2 THEN 'Future' 
                                    WHEN 3 THEN 'Evicted' 
                                    WHEN 4 THEN 'Notice' 
                                    WHEN 5 THEN 'Vacant' 
                                    WHEN 6 THEN 'Applicant' 
                                    WHEN 7 THEN 'Canceled' 
                                    WHEN 8 THEN 'Waitlist' 
                                    WHEN 9 THEN 'Denied' 
                                    ELSE '' END AS customerStatusType,
                               t.sLastName AS nameLast,
                               t.sMiddleName AS nameMiddle,
                               t.sFirstName AS nameFirst,
                               CASE
                                    WHEN (t.iStatus = 1 AND t.bMovedOut <> -1) THEN 1
                                    ELSE 0
                               END AS isSodaNotProcessed,
                               CASE WHEN t.iStatus <> 1 THEN (ISNULL (t.sDeposit0, 0) + ISNULL (t.sDeposit1, 0) + ISNULL (t.sDeposit2, 0) + ISNULL (t.sDeposit3, 0) + ISNULL (t.sDeposit4, 0) + ISNULL (t.sDeposit5, 0) + ISNULL (t.sDeposit6, 0) + ISNULL (t.sDeposit7, 0) + ISNULL (t.sDeposit8, 0) + ISNULL (t.sDeposit9, 0)) 
                               ELSE
                                    CASE WHEN (ISNULL (t.sDeposit0, 0) + ISNULL (t.sDeposit1, 0) + ISNULL (t.sDeposit2, 0) + ISNULL (t.sDeposit3, 0) + ISNULL (t.sDeposit4, 0) + ISNULL (t.sDeposit5, 0) + ISNULL (t.sDeposit6, 0) + ISNULL (t.sDeposit7, 0) + ISNULL (t.sDeposit8, 0) + ISNULL (t.sDeposit9, 0)) <> 0 THEN 
                                                (ISNULL (t.sDeposit0, 0) + ISNULL (t.sDeposit1, 0) + ISNULL (t.sDeposit2, 0) + ISNULL (t.sDeposit3, 0) + ISNULL (t.sDeposit4, 0) + ISNULL (t.sDeposit5, 0) + ISNULL (t.sDeposit6, 0) + ISNULL (t.sDeposit7, 0) + ISNULL (t.sDeposit8, 0) + ISNULL (t.sDeposit9, 0)) 
                                        ELSE
                                            ISNULL ((SELECT SUM(tt.sTotalAmount) - Sum(tt.sAmountPaid) FROM trans tt LEFT JOIN acct a ON a.hmy = tt.hOffsetAcct WHERE tt.hPerson = t.HMYPERSON AND tt.HPROP = t.HPROPERTY AND tt.iType = 7 AND a.DEPOSIT = -1 AND tt.sTotalAmount <> 0),0)
                                    END
                               END AS customerTotalDepositsHeld,
                               t.iNsfCount AS returnedPaymentsCount,
                               t.sAddr1 AS primaryStreetLine1,
                               t.sAddr2 AS primaryStreetLine2,
                               t.sCity AS primaryCity,
                               t.sState AS primaryStateCode,
                               t.sZipCode AS primaryPostalCode,`;

            // Add income table fields
            if (!incomeTable) {
                strSql += `
                               pros.sPrevAddr1 AS previousStreetLine1,
                               pros.sPrevAddr2 AS previousStreetLine2,
                               pros.sPrevCity AS previousCity,
                               pros.sPrevState AS previousStateCode,
                               pros.sPrevZip AS previousPostalCode,
                               pros.sEmpCompany as employerName,
                               pros.dtEmpStart AS jobStartDate,
                               pros.sEmpAddr1 AS employerAddressLine1,
                               pros.sEmpAddr2 AS employerAddressLine2,
                               pros.sEmpCity AS employerCity,
                               pros.sEmpState AS employerStateCode,
                               pros.sEmpZip AS employerPostalCode,
                               isnull(pros.dIncome,0) * 12 AS annualSalary,`;
            } else {
                strSql += `
                               COALESCE(income.sStreetNumber2,pros.sPrevAddr1) AS previousStreetLine1,
                               COALESCE(income.sStreetName2,pros.sPrevAddr2) AS previousStreetLine2,
                               COALESCE(income.sCity2,pros.sPrevCity) AS previousCity,
                               COALESCE(income.sState2,pros.sPrevState )AS previousStateCode,
                               COALESCE(income.sZipcode2,pros.sPrevZip) AS previousPostalCode,
                               COALESCE(income.sEmployerName,pros.sEmpCompany) as employerName,
                               COALESCE(income.dtEmploymentStartDate,pros.dtEmpStart )AS jobStartDate,
                               COALESCE(income.sStreetNumber1,pros.sEmpAddr1) AS employerAddressLine1,
                               COALESCE(income.sStreetName1,pros.sEmpAddr2) AS employerAddressLine2,
                               COALESCE(income.sCity1,pros.sEmpCity) AS employerCity,
                               COALESCE(income.sState1,pros.sEmpState) AS employerStateCode,
                               COALESCE(income.sZipcode1,pros.sEmpZip) AS employerPostalCode,
                               CASE WHEN isnull(income.dEmploymentGrossIncome,0)=0 THEN isnull(pros.dIncome,0)* 12 
                               ELSE (isnull(income.dEmploymentGrossIncome,0) + isnull(income.dOtherIncomeAmount,0) ) * 12
                               END AS annualSalary,`;
            }

            strSql += `pros.sEmpPosition AS employeeJobTitle,pros.sEmpPhone AS employerPhoneNumber,
                       COALESCE(pros.dtApply,pros.dtFirstContact) AS appliedDate,
                       t.iReason AS moveOutReasonRemotePrimaryKey,`;

            // Add gender field
            if (genderField) {
                strSql += `t.${genderField} AS gender,`;
            } else if (await verifyColumnExistsInDatabase("LEASEBUT11", "SGENDER", decryptedDbName)) {
                strSql += `(select top 1 SGENDER from LEASEBUT11 where hcode = t.HMYPERSON and (sLessee like '%'+t.sLastName +'%' or sLessee like '%'+t.sFirstName+'%' )) AS gender,`;
            } else {
                strSql += `'' AS gender,`;
            }

            // Add marital status field
            if (maritalStatusField) {
                strSql += `t.${maritalStatusField} AS maritalStatus,`;
            } else if (await verifyColumnExistsInDatabase("LEASEBUT11", "SMARITAL", decryptedDbName)) {
                strSql += `(select top 1 SMARITAL from LEASEBUT11 where hcode = t.HMYPERSON and (sLessee like '%'+t.sLastName +'%' or sLessee like '%'+t.sFirstName+'%' )) AS maritalStatus,`;
            } else if (await verifyColumnExistsInDatabase("PROSPECT", "sMaritalStatus", decryptedDbName)) {
                strSql += `pros.sMaritalStatus AS maritalStatus,`;
            } else {
                strSql += `'' AS maritalStatus,`;
            }

            // Include commercial resident information
            strSql += `c.sLastName as BillingLastName,
                       c.sFirstName as BillingFirstname,
                       c.sAddr1 AS BillingprimaryStreetLine1,
                       c.sAddr2 AS BillingprimaryStreetLine2,
                       c.sCity AS BillingprimaryCity,
                       c.sState AS BillingprimaryStateCode,
                       c.sZipCode AS BillingprimaryPostalCode,
                       c.sEmail AS BillingemailAddress,`;

            if (_CustWorkLabel && _CustWorkLabel !== "") {
                strSql += `c.${_CustWorkLabel} AS BillingworkNumber,`;
            } else {
                strSql += `'' AS BillingworkNumber,`;
            }

            if (_CustHomeLabel && _CustHomeLabel !== "") {
                strSql += `c.${_CustHomeLabel} AS BillingphoneNumber,`;
            } else {
                strSql += `'' AS BillingphoneNumber,`;
            }

            if (_CustFaxLabel && _CustFaxLabel !== "") {
                strSql += `c.${_CustFaxLabel} AS BillingfaxNumber,`;
            } else {
                strSql += `'' AS BillingfaxNumber,`;
            }

            if (_CustMobileLabel && _CustMobileLabel !== "") {
                strSql += `c.${_CustMobileLabel} AS BillingmobileNumber,`;
            } else {
                strSql += `'' AS BillingmobileNumber,`;
            }

            // Add tax number processing - Check database type for Oracle vs SQL Server
            const isOracleForTaxNumber = await this.isOracleDatabase(decryptedDbName);
            
            if (isOracleForTaxNumber) {
                strSql += `CASE 
                               WHEN t.sFedId IS NULL THEN CAST ( (regexp_replace(pros.sFedId,'[^0-9]',null)) AS VARCHAR(12))
                               WHEN t.sFedId = '' THEN CAST ( (regexp_replace(pros.sFedId,'[^0-9]',null)) AS VARCHAR(12))
                               ELSE CAST ( regexp_replace(t.sFedId,'[^0-9]',null) AS VARCHAR(12))
                           END AS taxNumber,
                           CASE (upper(pros.sStatus))
                               WHEN 'APPROVED' THEN 1
                               WHEN 'RESIDENT' THEN 1
                               WHEN 'DENIED' THEN 1
                               WHEN 'APPLIED' THEN 1
                               ELSE 0
                           END AS isApplicationCompleted,`;
            } else {
                strSql += `CASE 
                               WHEN t.sFedId IS NULL THEN CAST ( (replace(replace(replace(replace(replace(pros.sFedId, '-', ''), ' ', ''), '(', ''), ')', ''), '/', '')) AS VARCHAR(12))
                               WHEN t.sFedId = '' THEN CAST ( (replace(replace(replace(replace(replace(pros.sFedId, '-', ''), ' ', ''), '(', ''), ')', ''), '/', '') ) AS VARCHAR(12))
                               ELSE CAST ( replace(replace(replace(replace(replace(t.sFedId, '-', ''), ' ', ''), '(', ''), ')', ''), '/', '') AS VARCHAR(12))
                           END AS taxNumber, 
                           CASE (upper(pros.sStatus))
                               WHEN 'APPROVED' THEN 1
                               WHEN 'RESIDENT' THEN 1
                               WHEN 'DENIED' THEN 1
                               WHEN 'APPLIED' THEN 1
                               ELSE 0
                           END AS isApplicationCompleted,`;
            }

            strSql += `t.DtLeaseFrom AS leaseStartDate,
                       t.DtLeaseTo AS leaseEndDate,
                       t.DtMoveIn AS moveInDate,
                       t.DtMoveOut AS moveOutDate,
                       t.DtRenewDate AS lastRenewalDate,
                       t.DtSignDate AS leaseSignDate, 
                       t.DtNotice as OnNoticeDate,
                       pros.dtApprove as approvedDate,
                       'application_status' =
                               CASE 
                                 WHEN pros.sStatus = 'Applied' AND t.ISTATUS = 6 AND pros.DTAPPLY > '01/01/2014' and pros.dtLeaseTo > GetDate() THEN 'Application Approved'
                                 WHEN pros.sStatus = 'Applied' AND t.ISTATUS = 6 AND pros.DTAPPLY > '01/01/2014' and pros.dtapprove IS NULL THEN 'Application Open'
                                 WHEN pros.hTenant IS NOT NULL and t.ISTATUS = 6 THEN 'Application Open'
                                 WHEN pros.hTenant IS NULL and t.ISTATUS = 6 THEN 'Guest Card'
                                 WHEN pros.sStatus = 'Resident' AND t.ISTATUS IN (0,1,2,4) THEN 'Lease Approved'
                                 WHEN t.ISTATUS = 2 THEN 'Lease Approved'
                                 WHEN t.ISTATUS = 0 THEN 'Lease Approved'
                               END, 
                       info.sDriversLicense As dlNumber,`;

            if (isMonthToMonth) {
                if (await this.CheckClientVersion(decryptedDbName)) {
                    strSql += `abs(ISNULL(t.bmtm,0)) as MonthToMonthType,`;
                } else {
                    strSql += `0 as MonthToMonthType,`;
                }
            } else {
                strSql += `0 as MonthToMonthType,`;
            }

            // Add phone number fields
            if (_CustWorkLabel && _CustWorkLabel !== "") {
                strSql += `t.${_CustWorkLabel} AS workNumber,`;
            } else {
                strSql += `pros.sTelOffice AS workNumber,`;
            }

            if (phoneNumber && phoneNumber !== "") {
                strSql += `COALESCE(${phoneNumber}) AS phoneNumber,`;
            } else {
                strSql += `pros.sTelHome AS phoneNumber,`;
            }

            if (_CustFaxLabel && _CustFaxLabel !== "") {
                strSql += `t.${_CustFaxLabel} AS faxNumber,`;
            } else {
                strSql += `pros.sTelFax AS faxNumber,`;
            }

            if (_CustMobileLabel && _CustMobileLabel !== "") {
                strSql += `t.${_CustMobileLabel} AS mobileNumber,`;
            } else {
                strSql += `pros.sTelCell AS mobileNumber,`;
            }

            strSql += `CASE WHEN t.bNoPayments = 1 THEN 'None'
                           WHEN t.bNoPayments = 2 THEN 'Cash Equivalent'
                           ELSE 'Normal' END AS paymentAcceptanceType,
                       t.sEmail AS username,
                       t.sEmail AS emailAddress,`;

            // Add birth date fields
            if (dobFieldName && dobTableName) {
                if (dobTableName.toUpperCase() === "HMFAMILY") {
                    strSql += `(SELECT TOP 1 hf.${dobFieldName} FROM ${dobTableName} hf WITH (NOLOCK)
                               WHERE hf.hTenant = t.hmyPerson 
                               AND hf.sLastName = t.slastname 
                               AND hf.sFirstName = t.sfirstname
                               ORDER BY dtEffective desc) AS customBirthDate,`;
                } else {
                    strSql += `(Select top 1 l.${dobFieldName} from ${dobTableName} l WITH (NOLOCK)
                               where l.Hcode=t.hmyperson 
                               AND (l.${CGetCustomerHandler._DobCustomTableNameColumn} LIKE '%'+LEFT (t.slastname, 3) +'%' AND l.${CGetCustomerHandler._DobCustomTableNameColumn} LIKE '%'+ LEFT (t.sfirstname, 3) +'%') ) AS customBirthDate,`;
                }
            } else {
                strSql += `'' AS customBirthDate,`;
            }

            //region personBithDate
            if (_BirthDateField) {
                strSql += `t.${_BirthDateField} AS personBirthDate,`;
            } else {
                strSql += `'' AS personBirthDate,`;
            }

            strSql += `pros.dtDob AS prospectBirthDate, 
                       pros.sNotes AS prospectNote,
                       info.sDLState AS dLState,
                       info.sAutoType1 AS primaryVehicleType,
                       info.sAutoColor1 AS primaryVehicleColor,
                       info.sAutoLicense1 AS primaryVehicleLicenseNumber,
                       info.sAutoState1 AS primaryVehicleStateCode,
                       info.sAutoType2 AS secondaryVehicleType,
                       info.sAutoColor2 AS secondaryVehicleColor,
                       info.sAutoLicense2 AS secondaryVehicleLicenseNumber,
                       info.sAutoState2 AS secondaryVehicleStateCode,
                       info.sEmergName AS emergencyContactName,
                       info.sEmergRelation AS emergencyRelationship,
                       info.sEmergTelHome AS emergencyPhoneHome,
                       info.sEmergPhone AS emergencyPhone,`;

            if (await this.CheckClientVersion(decryptedDbName)) {
                strSql += `t.iLeaseTerm as leaseTerm,`;
            } else {
                strSql += `'' as leaseTerm,`;
            }

            // Add emergency address fields with column existence checks
            const emergencyFields = [
                { column: "SEMERGADDR1", alias: "emergencyStreetLine1" },
                { column: "SEMERGADDR2", alias: "emergencyStreetLine2" },
                { column: "SEMERGCITY", alias: "emergencyCity" },
                { column: "SEMERGSTATE", alias: "emergencyStateCode" },
                { column: "SEMERGZIP", alias: "emergencyPostalCode" },
                { column: "SAUTOMODEL1", alias: "primaryVehicleModel" },
                { column: "DAUTOYEAR1", alias: "primaryVehicleYear" },
                { column: "SAUTOMODEL2", alias: "secondaryVehicleModel" },
                { column: "DAUTOYEAR2", alias: "secondaryVehicleYear" }
            ];

            for (const field of emergencyFields) {
                if (CGetCustomerHandler._VechicleColumnsList && CGetCustomerHandler._VechicleColumnsList[decryptedDbName + "~..~" + field.column]) {
                    strSql += `info.${field.column} AS ${field.alias},`;
                } else {
                    strSql += `'' AS ${field.alias},`;
                }
            }

            // Include referenceSourceRemotePrimaryKey
            strSql += `pros.sSource AS referenceSourceRemotePrimaryKey,pros.dtFirstContact AS firstContactDate,`;

            if (await verifyColumnExistsInDatabase("PROSPECT", "sAgent", decryptedDbName)) {
                strSql += `pros.sAgent AS leasingAgentRemotePrimaryKey,`;
            } else {
                strSql += `'' AS leasingAgentRemotePrimaryKey,`;
            }

            // Add write off logic
            if (customWriteoffsField && customWriteoffsField !== "" && customWriteoffsFieldValue && customWriteoffsFieldValue !== "") {
                strSql += `CASE t.iStatus  
                           WHEN 1 THEN COALESCE((select top 1 1 from trans tn WITH (NOLOCK) where tn.${customWriteoffsField} in (${_customWriteoffsFieldValue}) and tn.hprop = t.hproperty and tn.HPERSON = t.HMYPERSON ),0)
                           WHEN 7 THEN COALESCE((select top 1 1 from trans tn WITH (NOLOCK) where tn.${customWriteoffsField} in (${_customWriteoffsFieldValue}) and tn.hprop = t.hproperty and tn.HPERSON = t.HMYPERSON ),0)
                           WHEN 9 THEN COALESCE((select top 1 1 from trans tn WITH (NOLOCK) where tn.${customWriteoffsField} in (${_customWriteoffsFieldValue}) and tn.hprop = t.hproperty and tn.HPERSON = t.HMYPERSON ),0)
                           ELSE 0 END AS isWriteOff`;
            } else {
                strSql += `CASE t.iStatus  
                           WHEN 1 THEN COALESCE((select top 1 1 from trans tn WITH (NOLOCK) where tn.sNotes like '%WriteOff%' and tn.hprop = t.hproperty and tn.HPERSON = t.HMYPERSON ),0)
                           WHEN 7 THEN COALESCE((select top 1 1 from trans tn WITH (NOLOCK) where tn.sNotes like '%WriteOff%' and tn.hprop = t.hproperty and tn.HPERSON = t.HMYPERSON ),0)
                           WHEN 9 THEN COALESCE((select top 1 1 from trans tn WITH (NOLOCK) where tn.sNotes like '%WriteOff%' and tn.hprop = t.hproperty and tn.HPERSON = t.HMYPERSON ),0)
                           ELSE 0 END AS isWriteOff`;
            }

            if (strSql.endsWith(",")) {
                strSql = strSql.substring(0, strSql.lastIndexOf(","));
            }

            // Add FROM clause
            strSql += `FROM 
                       tenant t WITH (NOLOCK) 
                       JOIN unit u WITH (NOLOCK) ON t.hproperty = u.hproperty and t.hUnit = u.hMy 
                       LEFT JOIN tenant_otherinfo info WITH (NOLOCK) ON info.hTenant = t.hmyPerson 
                       LEFT JOIN prospect pros WITH (NOLOCK) ON pros.hProperty=t.hProperty and pros.hTenant = t.hmyPerson`;

            if (incomeTable) {
                strSql += ` LEFT JOIN ${incomeTable} as income WITH (NOLOCK) ON income.hcode = t.HMYPERSON and UPPER (income.sLastName) = UPPER(t.sLastName) and UPPER(income.sFirstName) = UPPER(t.sFirstName)`;
            }

            // Include commercial resident information
            if (await this.CheckClientVersion(decryptedDbName)) {
                strSql += ` LEFT JOIN ContactXref X WITH (NOLOCK) ON x.hRecord=t.HMYPERSON and isnull(x.dtInactive,GETDATE())>=GETDATE() and x.bPrimary=1 and x.iType=542
                           LEFT JOIN Role rol WITH (NOLOCK) ON rol.hMy=X.hRole and rol.bBilling=-1`;
            } else {
                strSql += ` LEFT JOIN ContactXref X WITH (NOLOCK) ON x.hRecord=t.HMYPERSON and x.bPrimary=1 and x.iType=542`;
            }
            strSql += ` LEFT JOIN Contact c WITH (NOLOCK) ON c.hMy= x.hContact`;

            // Add WHERE clause
            if (propertyRemotePrimaryKey) {
                strSql += ` WHERE t.hProperty = ${propertyRemotePrimaryKey}`;
            }

            if (requestCriteria && customerStatus) {
                let custStatus = "";
                customerStatus = customerStatus.replace(/'/g, "");
                const arrayCStatus = customerStatus.split(',').filter(item => item.trim() !== "");
                
                if (arrayCStatus && arrayCStatus.length > 0) {
                    const statusMap = {
                        "current": "0",
                        "past": "1", 
                        "future": "2",
                        "evicted": "3",
                        "notice": "4",
                        "vacant": "5",
                        "applicant": "6",
                        "canceled": "7",
                        "waitlist": "8",
                        "denied": "9"
                    };

                    arrayCStatus.forEach(status => {
                        const normalizedStatus = status.toLowerCase().trim();
                        if (statusMap[normalizedStatus]) {
                            custStatus += (custStatus === "" ? statusMap[normalizedStatus] : "," + statusMap[normalizedStatus]);
                        }
                    });
                } else {
                    custStatus = "0,1,2,3,4,5,6,7,8,9";
                }

                if (custStatus !== "") {
                    strSql += ` AND ( t.iStatus IN ( ${custStatus} ))`;
                }

                if (requestCriteria?.secondaryNumber) {
                    strSql += ` AND t.sCode IN (${requestCriteria.secondaryNumber})`;
                } else if (requestCriteria?.leaseRemotePrimaryKeys) {
                    strSql += ` AND t.HMYPERSON IN (${requestCriteria.leaseRemotePrimaryKeys})`;
                }
            } else {
                if (requestCriteria?.secondaryNumber) {
                    strSql += ` AND t.sCode IN (${requestCriteria.secondaryNumber})`;
                } else if (requestCriteria?.leaseRemotePrimaryKeys) {
                    strSql += ` AND t.HMYPERSON IN (${requestCriteria.leaseRemotePrimaryKeys})`;
                }
            }

            // Add UNION for tenants without units
            let strTemp = strSql.replace("JOIN unit u WITH (NOLOCK) ON t.hproperty = u.hproperty and t.hUnit = u.hMy", "");
            strTemp = strTemp.replace("u.HUNITTYPE as unitTypeRemotePrimaryKey,", "null as unitTypeRemotePrimaryKey,");
            strTemp = strTemp.replace("u.sCode AS unitNumber,", "null AS unitNumber,");
            strTemp = strTemp.replace("CASE WHEN ISNULL (u.EXCLUDE, 0) = -1 THEN 'true' ELSE 'false' END AS isMiscellaneousIncome,", "'false' AS isMiscellaneousIncome,");
            strTemp += " AND t.HUNIT IS NULL ";
            strSql = strSql + " UNION " + strTemp;

            // Handle differential queue
            if (requestCriteria?.differentialQueue) {
                strSql = `SELECT TOP ${requestCriteria.differentialQueue} * FROM (${strSql}) ttx WHERE remotePrimaryKey > ${requestCriteria.differentialExtension} ORDER BY remotePrimaryKey`;
            }

            // Execute query and process results
            if (strSql) {
                const customerRows = await executeReader(strSql, decryptedDbName);
                
                try {
                    // Process each customer row
                    for (const row of customerRows) {
                        const newCust = new customerWsdlItems.companyCustomer();
                        newCust.remotePrimaryKey = row.remotePrimaryKey ? row.remotePrimaryKey.toString() : "";
                        newCust.leaseRemotePrimaryKey = newCust.remotePrimaryKey;
                        
                        if (row.propertyRemotePrimaryKey) {
                            newCust.propertyRemotePrimaryKey = row.propertyRemotePrimaryKey.toString();
                        }
                        
                        if (row.unitRemotePrimaryKey) {
                            newCust.unitRemotePrimaryKey = row.unitRemotePrimaryKey.toString();
                        } else {
                            newCust.unitRemotePrimaryKey = "";
                        }
                        
                        if (row.unitNumber) {
                            newCust.unitNumber = row.unitNumber.toString();
                        }
                        
                        if (row.isMiscellaneousIncome) {
                            newCust.isMiscellaneousIncome = row.isMiscellaneousIncome.toString();
                        }
                        
                        if (row.leaseStartDate) {
                            newCust.leaseStartDate = row.leaseStartDate.toString();
                        }
                        
                        if (row.leaseEndDate) {
                            newCust.leaseEndDate = row.leaseEndDate.toString();
                        }
                        
                        if (row.unitTypeRemotePrimaryKey) {
                            newCust.unitTypeRemotePrimaryKey = row.unitTypeRemotePrimaryKey.toString();
                        }
                        
                        if (row.customerStatusType && row.customerStatusType.toString().toLowerCase() === "vacant") {
                            newCust.customerStatus = "past";
                        } else {
                            newCust.customerStatus = row.customerStatusType ? row.customerStatusType.toString() : "";
                        }
                        
                        if (row.application_status) {
                            newCust.applicationStatus = row.application_status.toString();
                        }
                        
                        newCust.totalDepositHeld = parseFloat(row.customerTotalDepositsHeld) || 0;
                        
                        if (row.nameFirst) {
                            newCust.nameFirst = row.nameFirst.toString();
                        }
                        
                        if (row.nameLast) {
                            newCust.nameLast = row.nameLast.toString();
                        }
                        
                        if (row.emailAddress) {
                            newCust.emailAddress = row.emailAddress.toString();
                        }
                        
                        if (row.isWriteOff) {
                            newCust.isWriteOff = row.isWriteOff.toString();
                        }
                        
                        if (!requestCriteria?.includeLedger) {
                            // Process birth date
                            let birthDate = "";
                            if (row.customBirthDate) {
                                const customBirthDateStr = row.customBirthDate.toString();
                                if (customBirthDateStr.length === 4 && !isNaN(parseInt(customBirthDateStr))) {
                                    birthDate = "01/01/" + customBirthDateStr;
                                } else {
                                    const date = new Date(customBirthDateStr);
                                    if (!isNaN(date.getTime())) {
                                        birthDate = formatDate(date);
                                    }
                                }
                            }
                            
                            if (!birthDate && row.personBirthDate) {
                                const personBirthDateStr = row.personBirthDate.toString();
                                if (personBirthDateStr.length === 4 && !isNaN(parseInt(personBirthDateStr))) {
                                    birthDate = "01/01/" + personBirthDateStr;
                                } else {
                                    const date = new Date(personBirthDateStr);
                                    if (!isNaN(date.getTime())) {
                                        birthDate = formatDate(date);
                                    }
                                }
                            }
                            
                            if (!birthDate && row.prospectBirthDate) {
                                const prospectBirthDateStr = row.prospectBirthDate.toString();
                                if (prospectBirthDateStr.length === 4 && !isNaN(parseInt(prospectBirthDateStr))) {
                                    birthDate = "01/01/" + prospectBirthDateStr;
                                } else {
                                    const date = new Date(prospectBirthDateStr);
                                    if (!isNaN(date.getTime())) {
                                        birthDate = formatDate(date);
                                    }
                                }
                            }
                            
                            newCust.birthDate = birthDate;
                            
                            if (row.prospectNote) {
                                newCust.prospectNotes = cleanInput(row.prospectNote.toString());
                            }
                            
                            if (row.MonthToMonthType && row.MonthToMonthType.toString() === "1") {
                                newCust.isMonthToMonth = true;
                            } else {
                                newCust.isMonthToMonth = false;
                            }
                            
                            if (row.dlNumber) {
                                newCust.dlNumber = row.dlNumber.toString();
                            }
                            
                            newCust.paymentAcceptanceType = row.paymentAcceptanceType ? row.paymentAcceptanceType.toString() : "";
                            
                            if (row.faxNumber) {
                                newCust.faxNumber = row.faxNumber.toString();
                            }
                            
                            if (row.mobileNumber) {
                                newCust.mobileNumber = row.mobileNumber.toString();
                            }
                            
                            newCust.moveInDate = row.moveInDate ? row.moveInDate.toString() : "";
                            newCust.moveOutDate = row.moveOutDate ? row.moveOutDate.toString() : "";
                            newCust.lastRenewalDate = row.lastRenewalDate ? row.lastRenewalDate.toString() : "";
                            newCust.leaseSignDate = row.leaseSignDate ? row.leaseSignDate.toString() : "";
                            newCust.approvedDate = row.approvedDate ? row.approvedDate.toString() : "";
                            newCust.onNoticeDate = row.OnNoticeDate ? row.OnNoticeDate.toString() : "";
                            newCust.nameMiddle = row.nameMiddle ? row.nameMiddle.toString() : "";
                            
                            if (row.phoneNumber) {
                                newCust.phoneNumber = row.phoneNumber.toString();
                            }
                            
                            if (row.isSodaNotProcessed) {
                                newCust.isSodaNotProcessed = row.isSodaNotProcessed.toString() === "1";
                            }
                            
                            newCust.primaryCity = row.primaryCity ? row.primaryCity.toString() : "";
                            newCust.primaryPostalCode = row.primaryPostalCode ? row.primaryPostalCode.toString() : "";
                            newCust.primaryStateCode = row.primaryStateCode ? row.primaryStateCode.toString() : "";
                            newCust.primaryStreetLine1 = row.primaryStreetLine1 ? row.primaryStreetLine1.toString() : "";
                            newCust.primaryStreetLine2 = row.primaryStreetLine2 ? row.primaryStreetLine2.toString() : "";
                            
                            if (row.previousCity) {
                                newCust.previousCity = row.previousCity.toString();
                            }
                            
                            if (row.previousPostalCode) {
                                newCust.previousPostalCode = row.previousPostalCode.toString();
                            }
                            
                            if (row.previousStateCode) {
                                newCust.previousStateCode = row.previousStateCode.toString();
                            }
                            
                            if (row.previousStreetLine1) {
                                newCust.previousStreetLine1 = row.previousStreetLine1.toString();
                            }
                            
                            if (row.previousStreetLine2) {
                                newCust.previousStreetLine2 = row.previousStreetLine2.toString();
                            }
                            
                            if (row.gender) {
                                newCust.gender = row.gender.toString();
                            }
                            
                            // Employer Information
                            if (row.employerName) {
                                newCust.employerName = row.employerName.toString();
                            }
                            
                            if (row.employeeJobTitle) {
                                newCust.employeeJobTitle = row.employeeJobTitle.toString();
                            }
                            
                            if (row.jobStartDate) {
                                newCust.jobStartDate = row.jobStartDate.toString();
                            }
                            
                            if (row.employerAddressLine1) {
                                newCust.employerAddressLine1 = row.employerAddressLine1.toString();
                            }
                            
                            if (row.employerAddressLine2) {
                                newCust.employerAddressLine2 = row.employerAddressLine2.toString();
                            }
                            
                            if (row.employerCity) {
                                newCust.employerCity = row.employerCity.toString();
                            }
                            
                            if (row.employerStateCode) {
                                newCust.employerStateCode = row.employerStateCode.toString();
                            }
                            
                            if (row.employerPostalCode) {
                                newCust.employerPostalCode = row.employerPostalCode.toString();
                            }
                            
                            if (row.employerPhoneNumber) {
                                newCust.employerPhoneNumber = row.employerPhoneNumber.toString();
                            }
                            
                            if (row.annualSalary) {
                                newCust.annualSalary = row.annualSalary.toString();
                            }
                            
                            if (row.maritalStatus) {
                                newCust.maritalStatus = row.maritalStatus.toString();
                            }
                            
                            if (row.returnedPaymentsCount) {
                                newCust.returnedPaymentsCount = parseInt(row.returnedPaymentsCount);
                            }
                            
                            if (row.secondaryNumber) {
                                newCust.secondaryNumber = row.secondaryNumber.toString();
                            }
                            
                            newCust.taxNumber = authentication.encrypt(row.taxNumber ? row.taxNumber.toString() : "");
                            
                            if (row.isApplicationCompleted) {
                                newCust.isApplicationCompleted = row.isApplicationCompleted.toString();
                            }
                            
                            if (row.workNumber) {
                                newCust.workNumber = row.workNumber.toString();
                            }
                            
                            newCust.username = row.username ? row.username.toString() : "";
                            
                            // Commercial resident information processing
                            if (!newCust.nameFirst || !newCust.nameLast) {
                                if (!row.BillingLastName) {
                                    // Billing Contact absent, Parse Tenant->Lastname 
                                    let lastName = "";
                                    let firstName = (newCust.nameFirst + " " + newCust.nameLast).trim();
                                    const strFullName = firstName;
                                    const full_Name = strFullName.split(/[ ,;]/).filter(item => item.trim() !== "");
                                    
                                    if (full_Name && full_Name.length > 1) {
                                        firstName = full_Name[0];
                                        lastName = strFullName.substring(firstName.length).trim();
                                    } else {
                                        firstName = strFullName;
                                        lastName = strFullName;
                                    }
                                    
                                    newCust.nameLast = lastName.trim();
                                    newCust.nameFirst = firstName.trim();
                                    newCust.companyName = strFullName.trim();
                                } else {
                                    // Billing Contact Present
                                    let lastName = "";
                                    let firstName = (row.BillingFirstname + " " + row.BillingLastName).trim();
                                    const strFullName = firstName;
                                    const full_Name = strFullName.split(/[ ,;]/).filter(item => item.trim() !== "");
                                    
                                    if (full_Name && full_Name.length > 1) {
                                        firstName = full_Name[0];
                                        lastName = strFullName.substring(firstName.length).trim();
                                    } else {
                                        firstName = strFullName;
                                        lastName = strFullName;
                                    }
                                    
                                    newCust.nameLast = lastName.trim();
                                    newCust.nameFirst = firstName.trim();
                                    newCust.companyName = row.nameLast ? row.nameLast.toString() : "";
                                    
                                    newCust.phoneNumber = row.BillingphoneNumber ? row.BillingphoneNumber.toString() : "";
                                    newCust.workNumber = row.BillingworkNumber ? row.BillingworkNumber.toString() : "";
                                    newCust.faxNumber = row.BillingfaxNumber ? row.BillingfaxNumber.toString() : "";
                                    newCust.mobileNumber = row.BillingmobileNumber ? row.BillingmobileNumber.toString() : "";
                                    newCust.primaryCity = row.BillingprimaryCity ? row.BillingprimaryCity.toString() : "";
                                    newCust.primaryPostalCode = row.BillingprimaryPostalCode ? row.BillingprimaryPostalCode.toString() : "";
                                    newCust.primaryStateCode = row.BillingprimaryStateCode ? row.BillingprimaryStateCode.toString() : "";
                                    newCust.primaryStreetLine1 = row.BillingprimaryStreetLine1 ? row.BillingprimaryStreetLine1.toString() : "";
                                    newCust.primaryStreetLine2 = row.BillingprimaryStreetLine2 ? row.BillingprimaryStreetLine2.toString() : "";
                                    
                                    if (row.BillingemailAddress) {
                                        const emailAddresses = row.BillingemailAddress.toString().split(/[ ,;]/).filter(item => item.trim() !== "");
                                        if (emailAddresses && emailAddresses.length > 0) {
                                            newCust.emailAddress = emailAddresses[0];
                                            newCust.username = emailAddresses[0];
                                        }
                                    } else {
                                        newCust.emailAddress = null;
                                        newCust.username = null;
                                    }
                                }
                            }
                            
                            if (!newCust.vehicleInfo) {
                                newCust.vehicleInfo = [];
                            }
                            
                            if (row.leaseTerm) {
                                newCust.leaseTerm = row.leaseTerm.toString();
                            }
                            
                            if (row.dLState) {
                                newCust.dLState = row.dLState.toString();
                            }
                            
                            if (row.emergencyContactName) {
                                newCust.emergencyContactName = row.emergencyContactName.toString();
                            }
                            
                            if (row.emergencyRelationship) {
                                newCust.emergencyRelationship = row.emergencyRelationship.toString();
                            }
                            
                            if (row.emergencyPhoneHome) {
                                newCust.emergencyPhoneHome = row.emergencyPhoneHome.toString();
                            }
                            
                            if (row.emergencyPhone) {
                                newCust.emergencyContactPhone = row.emergencyPhone.toString();
                            }
                            
                            if (row.emergencyStreetLine1) {
                                newCust.emergencyStreetLine1 = row.emergencyStreetLine1.toString();
                            }
                            
                            if (row.emergencyStreetLine2) {
                                newCust.emergencyStreetLine2 = row.emergencyStreetLine2.toString();
                            }
                            
                            if (row.emergencyCity) {
                                newCust.emergencyCity = row.emergencyCity.toString();
                            }
                            
                            if (row.emergencyStateCode) {
                                newCust.emergencyStateCode = row.emergencyStateCode.toString();
                            }
                            
                            if (row.emergencyPostalCode) {
                                newCust.emergencyPostalCode = row.emergencyPostalCode.toString();
                            }
                            
                            if (row.moveOutReasonRemotePrimaryKey) {
                                newCust.moveOutReasonRemotePrimaryKey = row.moveOutReasonRemotePrimaryKey.toString();
                            }
                            
                            if (row.remotePrimaryKey && (row.remotePrimaryKey.toString().toUpperCase().startsWith("P") || !row.remotePrimaryKey.toString().includes("."))) {
                                newCust.isEnroll = true;
                            }
                            
                            if (row.prospectRemotePrimaryKey) {
                                newCust.prospectRemotePrimaryKey = row.prospectRemotePrimaryKey.toString();
                                if (newCust.prospectRemotePrimaryKey && newCust.prospectRemotePrimaryKey !== "0" && !newCust.prospectRemotePrimaryKey.startsWith("P")) {
                                    newCust.prospectRemotePrimaryKey = "P" + newCust.prospectRemotePrimaryKey;
                                }
                            }
                            
                            if (row.applicantRemotePrimaryKey) {
                                newCust.applicantRemotePrimaryKey = row.applicantRemotePrimaryKey.toString();
                            }
                        }
                        
                        if (hLeaseInterval[newCust.remotePrimaryKey]) {
                            newCust.leaseIntervals = hLeaseInterval[newCust.remotePrimaryKey];
                        }
                        
                        if (row.referenceSourceRemotePrimaryKey) {
                            newCust.referenceSourceRemotePrimaryKey = row.referenceSourceRemotePrimaryKey.toString();
                        }
                        
                        if (row.leasingAgentRemotePrimaryKey) {
                            newCust.leasingAgentRemotePrimaryKey = row.leasingAgentRemotePrimaryKey.toString();
                        }
                        
                        if (row.firstContactDate) {
                            newCust.leadCreatedDate = row.firstContactDate.toString();
                        }
                        
                        if (row.appliedDate) {
                            newCust.appliedDate = row.appliedDate.toString();
                        }
                        
                        customers.push(newCust);
                    }
                } catch (error) {
                    console.error("Error processing customer data:", error);
                    logError("Error processing customer data: " + error.message);
                }
            }
            
            return customers;
        } catch (error) {
            console.error("Error in getAllCustomers:", error);
            logError("Error in getAllCustomers: " + error.message);
            throw error;
        }
    }

    static async getLeaseInterval(propertyRemotePrimaryKey, decryptedDbName) {
        try {
            let strSql;
            let hLeaseInterval = {};
            let withNoLock = "";
            
            // Check if this is SQL Server database
            const isSqlServer = !(await this.isOracleDatabase(decryptedDbName));
            if (isSqlServer) {
                withNoLock = " WITH (NOLOCK) ";
            }

            // Build SQL query
            strSql = `SELECT
                        l.HMY AS remotePrimaryKey,
                        l.HTENT AS leaseRemotePrimaryKey,
                        l.DTLEASEFROM AS leaseStartDate,
                        l.DTLEASETO AS leaseEndDate,
                        l.SSTATUS AS leaseStatus,
                        l.DTAPPROVED as approvedDate,
                        l.DTOCCURRED as appliedDate,
                        t.DtSignDate as leaseSignDate
                    FROM LEASE_HISTORY l ${withNoLock}
                        JOIN TENANT t ${withNoLock} on l.HTENT = t.HMYPERSON 
                    WHERE 
                        t.HPROPERTY = ${propertyRemotePrimaryKey} 
                        AND t.ISTATUS IN (0, 2, 3, 4) AND UPPER(l.SSTATUS) NOT IN ('PROPOSED', 'UNPOSTED', 'DENIED')
                        ORDER BY l.HMY DESC`;

            try {
                const objDataReader = await executeReader(strSql, decryptedDbName);
                
                for (const row of objDataReader) {
                    if (row.leaseRemotePrimaryKey && row.leaseRemotePrimaryKey !== null) {
                        const leaseRemotePrimaryKey = row.leaseRemotePrimaryKey.toString();
                        
                        if (hLeaseInterval[leaseRemotePrimaryKey]) {
                            // Key exists, add to existing list
                            const newLeaseInterval = new customerWsdlItems.leaseInterval();
                            
                            if (row.leaseRemotePrimaryKey) {
                                newLeaseInterval.leaseRemotePrimaryKey = row.leaseRemotePrimaryKey.toString();
                            }
                            if (row.leaseStartDate) {
                                newLeaseInterval.leaseStartDate = row.leaseStartDate.toString();
                            }
                            if (row.leaseEndDate) {
                                newLeaseInterval.leaseEndDate = row.leaseEndDate.toString();
                            }
                            if (row.remotePrimaryKey && row.leaseRemotePrimaryKey) {
                                newLeaseInterval.remotePrimaryKey = row.remotePrimaryKey.toString() + "~.." + row.leaseRemotePrimaryKey.toString();
                            }
                            if (row.leaseStatus) {
                                newLeaseInterval.leaseStatus = row.leaseStatus.toString();
                            }
                            if (row.appliedDate) {
                                newLeaseInterval.appliedDate = row.appliedDate.toString();
                            }
                            if (row.approvedDate) {
                                newLeaseInterval.approvedDate = row.approvedDate.toString();
                            }
                            if (row.leaseSignDate) {
                                newLeaseInterval.leaseSignDate = row.leaseSignDate.toString();
                            }
                            
                            hLeaseInterval[leaseRemotePrimaryKey].push(newLeaseInterval);
                        } else {
                            // Key doesn't exist, create new list
                            const leaseIntervals = [];
                            const newLeaseInterval = new customerWsdlItems.leaseInterval();
                            
                            if (row.leaseRemotePrimaryKey) {
                                newLeaseInterval.leaseRemotePrimaryKey = row.leaseRemotePrimaryKey.toString();
                            }
                            if (row.leaseStartDate) {
                                newLeaseInterval.leaseStartDate = row.leaseStartDate.toString();
                            }
                            if (row.leaseEndDate) {
                                newLeaseInterval.leaseEndDate = row.leaseEndDate.toString();
                            }
                            if (row.remotePrimaryKey && row.leaseRemotePrimaryKey) {
                                newLeaseInterval.remotePrimaryKey = row.remotePrimaryKey.toString() + "~.." + row.leaseRemotePrimaryKey.toString();
                            }
                            if (row.leaseStatus) {
                                newLeaseInterval.leaseStatus = row.leaseStatus.toString();
                            }
                            if (row.appliedDate) {
                                newLeaseInterval.appliedDate = row.appliedDate.toString();
                            }
                            if (row.approvedDate) {
                                newLeaseInterval.approvedDate = row.approvedDate.toString();
                            }
                            if (row.leaseSignDate) {
                                newLeaseInterval.leaseSignDate = row.leaseSignDate.toString();
                            }
                            
                            leaseIntervals.push(newLeaseInterval);
                            hLeaseInterval[leaseRemotePrimaryKey] = leaseIntervals;
                        }
                    }
                }
            } catch (error) {
                console.error("Error in getLeaseInterval:", error);
                logError("Error in getLeaseInterval: " + error.message);
                logError("Stack trace: " + error.stack);
            }
            
            return hLeaseInterval;
        } catch (error) {
            console.error("Error in getLeaseInterval:", error);
            logError("Error in getLeaseInterval: " + error.message);
            return {};
        }
    }


}



module.exports = CGetCustomerHandler;
