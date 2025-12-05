const config = require("../../../../default.config");
const sql = require('mssql');
const { executeReader, logError, formatDate } = require("../../../utils/common");
const CustomerWsdlItems = require("../../../controllers/External/Customer/CCustomerWsdlItems");

function formatDateToAMPM(dateString) {
    if (!dateString) return "";
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString; 

        const month = date.getMonth() + 1; 
        const day = date.getDate();
        const year = date.getFullYear();
        const hours = date.getHours();
        const minutes = date.getMinutes();

        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = hours % 12 || 12; 

        if (hours === 0 && minutes === 0) {
            return `${month}/${day}/${year} 12:00 AM`;
        }

        return `${month}/${day}/${year} ${formattedHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    } catch (error) {
        console.error('Error formatting date:', error);
        return dateString; 
    }
}

class CGetLeadsDataHandler {
    static async handle(authInfo, requestCriteria) {
        let propertyRemotePrimaryKey = '';
        let guestCardStatus = '';
        let fromDate = '';
        let leadHistoryFromDate = '';
        let differentialQueue = '';
        let differentialExtension = '';

        // Extract propertyRemotePrimaryKey
        if (requestCriteria && requestCriteria.propertyRemotePrimaryKey && requestCriteria.propertyRemotePrimaryKey.Value) {
            propertyRemotePrimaryKey = String(requestCriteria.propertyRemotePrimaryKey.Value);
        }

        let handleResult = new CustomerWsdlItems.GetLeadsResult();
        handleResult.companyCustomers = [];

        try {
            // Validate propertyRemotePrimaryKey
            if (!propertyRemotePrimaryKey || propertyRemotePrimaryKey.trim() === '') {
                handleResult.resultInfo.successful = false;
                handleResult.resultInfo.messages = "propertyRemotePrimaryKeys can not be null or empty for Prospects";
                return handleResult;
            }

            // Extract other parameters
            if (requestCriteria && requestCriteria.guestCardStatus && requestCriteria.guestCardStatus.Value) {
                guestCardStatus = String(requestCriteria.guestCardStatus.Value).toUpperCase();
            }

            if (requestCriteria && requestCriteria.fromDate && requestCriteria.fromDate.Value) {
                fromDate = String(requestCriteria.fromDate.Value);
            }

            if (requestCriteria && requestCriteria.leadHistoryFromDate && requestCriteria.leadHistoryFromDate.Value) {
                leadHistoryFromDate = requestCriteria.leadHistoryFromDate.Value;
            }

            if (requestCriteria && requestCriteria.differentialQueue && requestCriteria.differentialQueue.Value) {
                differentialQueue = requestCriteria.differentialQueue.Value;
            }

            if (requestCriteria && requestCriteria.differentialExtension && requestCriteria.differentialExtension.Value) {
                differentialExtension = requestCriteria.differentialExtension.Value;
                if (differentialExtension.startsWith('P') || differentialExtension.startsWith('p')) {
                    differentialExtension = differentialExtension.replace(/^[Pp]+/, '');
                }
            } else {
                differentialExtension = '0';
            }

            if (propertyRemotePrimaryKey) {
                // Get Prospects Delta
                const prospects = await this.getAllProspects(propertyRemotePrimaryKey, guestCardStatus, fromDate, leadHistoryFromDate, differentialQueue, differentialExtension);
                await this.assignProspectsFromDataReader(handleResult, prospects, propertyRemotePrimaryKey);
                await this.getProspectContacts(handleResult);
            }

            // Vehicle Info
            const tenantVehicleCustomTableNameColumn = config.custom_tenant_vehicle_table_name || '';
            
            if (tenantVehicleCustomTableNameColumn && tenantVehicleCustomTableNameColumn.trim() !== '') {
                const customTableName = tenantVehicleCustomTableNameColumn.trim();
                if (customTableName.toLowerCase() === 'leasebut1') {
                    if (handleResult.companyCustomers.length > 999) {
                        const tempList = [];
                        const customersList = [];
                        for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                            tempList.push(handleResult.companyCustomers[i]);
                            if (i > 0 && i % 999 === 0) {
                                await this.getCustomVehicleInformation(tempList, customTableName);
                                customersList.push(...tempList);
                                tempList.length = 0;
                            }
                        }
                        if (tempList.length > 0) {
                            await this.getCustomVehicleInformation(tempList, customTableName);
                            customersList.push(...tempList);
                        }
                        handleResult.companyCustomers = customersList;
                    } else {
                        await this.getCustomVehicleInformation(handleResult.companyCustomers, customTableName);
                    }
                }
            } else {
                if (handleResult.companyCustomers.length > 999) {
                    const tempList = [];
                    const customersList = [];
                    for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                        tempList.push(handleResult.companyCustomers[i]);
                        if (i > 0 && i % 999 === 0) {
                            await this.getVehicleInformation(tempList);
                            customersList.push(...tempList);
                            tempList.length = 0;
                        }
                    }
                    if (tempList.length > 0) {
                        await this.getVehicleInformation(tempList);
                        customersList.push(...tempList);
                    }
                    handleResult.companyCustomers = customersList;
                } else {
                    await this.getVehicleInformation(handleResult.companyCustomers);
                }
            }

            handleResult.resultInfo.successful = true;
            return handleResult;

        } catch (e) {
            console.error("Error in CGetLeadsDataHandler.handle:", e.message);
            logError('Error in CGetLeadsDataHandler.handle: ' + e.message);
            logError('Stack trace: ' + e.stack);

            handleResult.resultInfo.messages = e.message;
            handleResult.resultInfo.successful = false;
            return handleResult;
        }
    }

    static async getAllProspects(propertyRemotePrimaryKey, guestCardStatus, fromDate, leadHistoryFromDate, differentialQueue, differentialExtension) {
        // Configure params
        if (propertyRemotePrimaryKey.trim().endsWith(',')) {
            propertyRemotePrimaryKey = propertyRemotePrimaryKey.trim().substring(0, propertyRemotePrimaryKey.trim().lastIndexOf(','));
        } else if (propertyRemotePrimaryKey.startsWith(',')) {
            propertyRemotePrimaryKey = propertyRemotePrimaryKey.substring(1).trim();
        } else {
            propertyRemotePrimaryKey = propertyRemotePrimaryKey.trim();
        }

        // Build SQL Query
        let strSql = 'SELECT DISTINCT ';
        
        if (differentialQueue && differentialQueue.trim() !== '') {
            strSql += `TOP ${differentialQueue} `;
        }

        strSql += `
            ISNULL(CONVERT(VARCHAR,CASE WHEN p.htenant = 0 THEN NULL ELSE p.htenant END), 'P' + CONVERT(VARCHAR,(p.hmy)))AS remotePrimaryKey,
            'P' + CONVERT(VARCHAR,(p.hmy)) AS prospectRemotePrimaryKey,
            p.sCode AS secondaryNumber,
            p.hProperty AS propertyRemotePrimaryKey,
            CONVERT(VARCHAR,(p.hUnit)) AS unitRemotePrimaryKey,
            (SELECT TOP 1 scode FROM unit WHERE hmy = p.hUnit) as unitNumber,
            p.sStatus AS customerStatusType,		
            p.sLastName AS nameLast,
            p.sMiddleName AS nameMiddle,
            p.sFirstName AS nameFirst,
            (ISNULL(p.dIncome,0) * 12) AS annualIncome,
            '' AS annualOtherIncome,
            p.sAddr1 AS primaryStreetLine1,
            p.sAddr2 AS primaryStreetLine2,
            p.sCity AS primaryCity,
            p.sState AS primaryStateCode,
            p.sZip AS primaryPostalCode,
            RIGHT(CAST(REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(p.sFedId, '-', ''), ' ', ''), '(', ''), ')', ''), '/', '')  AS VARCHAR(12)),4) AS taxNumber, 
            p.DtLeaseFrom AS leaseStartDate,
            p.DtLeaseTo AS leaseEndDate,
            p.DtPrefMoveIn AS moveInDate,
            null AS moveOutDate,
            p.ileaseterm as leaseTerm,
            p.sDriversLicense AS dlNumber,
            p.sTelOffice AS workNumber,
            p.sTelHome AS phoneNumber,
            p.sTelFax AS faxNumber,
            p.sTelCell AS mobileNumber,
            'TRUE' AS paymentAcceptanceType,
            p.sEmail AS username,
            p.sEmail AS emailAddress,
            p.dtDOB AS birthDate,
            p.sAgent AS agentName,
            p.sSource AS sourceName  
        FROM
            prospect p WITH (NOLOCK)
        WHERE p.hProperty IN (${propertyRemotePrimaryKey}) AND (COALESCE(p.hParent, 0 ) = 0) `;

        if (fromDate && fromDate !== '') {
            strSql += ` AND p.dtFirstContact >= '${fromDate}'`;
        }

        if (leadHistoryFromDate && leadHistoryFromDate !== '') {
            strSql += ` AND p.hMy IN (SELECT DISTINCT hProspect FROM prospect_history WITH (NOLOCK) WHERE HPROPERTY IN ( ${propertyRemotePrimaryKey} ) AND dtDate >= '${leadHistoryFromDate}')`;
        }
        
        if (guestCardStatus && guestCardStatus !== '') {
            if (guestCardStatus !== 'ALL' && guestCardStatus !== "'ALL'") {
                strSql += ` AND UPPER (p.sStatus) IN (${guestCardStatus.toUpperCase()})`;
            }
        } else {
            strSql += ` AND (p.sStatus IS NULL OR UPPER (p.sStatus) NOT IN ('RESIDENT') )`;
        }

        if (differentialExtension && differentialExtension.trim() !== '') {
            strSql += ` AND p.HMY > ${differentialExtension} ORDER BY prospectRemotePrimaryKey `;
        }

        try {
            const pool = await sql.connect(config.sqlConfig);
            const result = await pool.request().query(strSql);
            return result.recordset;
        } catch (error) {
            console.error('Error in getAllProspects:', error.message);
            throw error;
        }
    }

    static async assignProspectsFromDataReader(handleResult, objDataReader, propertyRemotePrimaryKey) {
        handleResult.companyCustomers = [];
        
        try {
            if (Array.isArray(objDataReader)) {
                for (const row of objDataReader) {
                    const newCust = {};

                    if (row.remotePrimaryKey) {
                        newCust.remotePrimaryKey = String(row.remotePrimaryKey);
                        newCust.leaseRemotePrimaryKey = newCust.remotePrimaryKey;
                    }

                    if (row.prospectRemotePrimaryKey) {
                        newCust.prospectRemotePrimaryKey = String(row.prospectRemotePrimaryKey);
                    }

                    if (row.emailAddress) {
                        newCust.emailAddress = String(row.emailAddress);
                        newCust.username = String(row.emailAddress);
                    }

                    if (row.birthDate) {
                        const birthDateStr = String(row.birthDate);
                        if (birthDateStr.length === 4 && !isNaN(parseInt(birthDateStr))) {
                            newCust.birthDate = `01/01/${birthDateStr}`;
                        } else {
                            const tempDateTime = new Date(birthDateStr);
                            if (!isNaN(tempDateTime.getTime())) {
                                newCust.birthDate = formatDate(tempDateTime);
                            }
                        }
                    }

                    // Map other fields
                    newCust.dlNumber = row.dlNumber || '';
                    newCust.paymentAcceptanceType = row.paymentAcceptanceType || '';
                    newCust.faxNumber = row.faxNumber || '';
                    newCust.leaseEndDate = row.leaseEndDate || '';
                    newCust.leaseStartDate = row.leaseStartDate || '';
                    newCust.mobileNumber = row.mobileNumber || '';
                    newCust.moveInDate = row.moveInDate || '';
                    newCust.moveOutDate = row.moveOutDate || '';
                    newCust.leaseTerm = row.leaseTerm || '';
                    newCust.nameFirst = row.nameFirst || '';
                    newCust.nameLast = row.nameLast || '';
                    newCust.nameMiddle = row.nameMiddle || '';
                    newCust.annualIncome = row.annualIncome || '';
                    newCust.annualOtherIncome = row.annualOtherIncome || '';
                    newCust.phoneNumber = row.phoneNumber || '';
                    newCust.primaryCity = row.primaryCity || '';
                    newCust.primaryPostalCode = row.primaryPostalCode || '';
                    newCust.primaryStateCode = row.primaryStateCode || '';
                    newCust.primaryStreetLine1 = row.primaryStreetLine1 || '';
                    newCust.primaryStreetLine2 = row.primaryStreetLine2 || '';
                    newCust.propertyRemotePrimaryKey = row.propertyRemotePrimaryKey || '';
                    newCust.unitRemotePrimaryKey = row.unitRemotePrimaryKey || '';
                    newCust.unitNumber = row.unitNumber || '';
                    newCust.secondaryNumber = row.secondaryNumber || '';
                    newCust.taxNumber = this.encrypt(String(row.taxNumber || ''));
                    newCust.workNumber = row.workNumber || '';
                    newCust.customerStatus = row.customerStatusType || '';
                    newCust.leasingAgentRemotePrimaryKey = row.agentName || '';
                    newCust.referenceSourceRemotePrimaryKey = row.sourceName || '';

                    // Set isEnroll based on remotePrimaryKey
                    if (newCust.remotePrimaryKey && (newCust.remotePrimaryKey.toUpperCase().startsWith('P') || !newCust.remotePrimaryKey.includes('.'))) {
                        newCust.isEnroll = true;
                    }

                    handleResult.companyCustomers.push(newCust);
                }
            }

            // Add roommates
            const roommates = await this.getRoommates(propertyRemotePrimaryKey);
            for (let i = 0; i < handleResult.companyCustomers.length; i++) {
                if (roommates.has(handleResult.companyCustomers[i].remotePrimaryKey)) {
                    handleResult.companyCustomers[i].companyCustomerRoommates = roommates.get(handleResult.companyCustomers[i].remotePrimaryKey);
                }
            }

        } catch (e) {
            console.error("Error in assignProspectsFromDataReader:", e.message);
            logError('Error in assignProspectsFromDataReader: ' + e.message);
            logError('Stack trace: ' + e.stack);
        }
    }

    static async getRoommates(propertyRemotePrimaryKey) {
        const roommates = new Map();

        try {
            const strSql = `
                SELECT DISTINCT
                    ISNULL(CONVERT(VARCHAR,(CASE WHEN pr.htenant = 0 THEN NULL ELSE pr.htenant END)), 'P' + CONVERT(VARCHAR,(p.hMy))) AS remotePrimaryKey,
                    p.hmy AS prospectRemotePrimaryKey,
                    ISNULL(CONVERT(VARCHAR,(CASE WHEN pr.htenant = 0 THEN NULL ELSE pr.htenant END)), 'P' + CONVERT(VARCHAR,(pr.hMy))) AS leaseRemotePrimaryKey,
                    p.hParent AS parentProspectRemotePrimaryKey,
                    p.sCode AS secondaryNumber,
                    p.hProperty AS propertyRemotePrimaryKey,
                    CONVERT(VARCHAR,(p.hUnit)) AS unitRemotePrimaryKey,
                    u.sCode AS unitNumber,
                    CASE
                        WHEN p.sStatus IS NULL THEN CASE
                                                        WHEN UPPER (p.sRelationShip) = 'GUARANTOR' THEN 'Guarantor'
                                                        ELSE CASE
                                                                WHEN p.bOccupant = 0 THEN 'Co-Signer'
                                                                ELSE 'Occupant'
                                                             END
                                                    END
                       WHEN UPPER (p.sStatus) = 'APPLIED' THEN 'Applicant'
                       ELSE p.sStatus
                    END AS customerStatusType,
                    p.sLastName AS nameLast,
                    p.sMiddleName AS nameMiddle,
                    p.sFirstName AS nameFirst,
                    p.sAddr1 AS primaryStreetLine1,
                    p.sAddr2 AS primaryStreetLine2,
                    p.sCity AS primaryCity,
                    p.sState AS primaryStateCode,
                    p.sZip AS primaryPostalCode,
                    RIGHT(CAST ( replace(replace(replace(replace(replace(p.sFedId, '-', ''), ' ', ''), '(', ''), ')', ''), '/', '')  AS VARCHAR(12)),4) AS taxNumber, 
                    p.DtLeaseFrom AS leaseStartDate,
                    p.DtLeaseTo AS leaseEndDate,
                    p.DtPrefMoveIn AS moveInDate,
                    null AS moveOutDate,
                    p.ileaseterm as leaseTerm,
                    p.sDriversLicense AS dlNumber,
                    p.sTelOffice AS workNumber,
                    p.sTelHome AS phoneNumber,
                    p.sTelFax AS faxNumber,
                    p.sTelCell AS mobileNumber,
                    'TRUE' AS paymentAcceptanceType,
                    p.sEmail AS username,
                    p.sEmail AS emailAddress,
                    (SELECT top 1 hmy FROM agentNames WHERE sName = p.sAgent and p.hProperty = hProp) AS agentName,
                    p.dtDOB AS birthDate,
                    p.sSource AS sourceName 
                FROM
                    prospect p WITH (NOLOCK)
                    LEFT OUTER JOIN prospect pr ON p.hParent = pr.hMy	                                
                    LEFT JOIN unit u ON u.HMY = p.hUnit AND u.HPROPERTY = p.hProperty    
                WHERE
                    p.hProperty IN (${propertyRemotePrimaryKey}) AND 
                    (p.sStatus IS NULL OR UPPER (p.sStatus) In ('APPLIED', 'PROSPECT') ) AND 
                    COALESCE(p.hParent, 0 ) <> 0  
                ORDER BY
                    remotePrimaryKey `;

            const pool = await sql.connect(config.sqlConfig);
            const result = await pool.request().query(strSql);
            
            const tempHashtable = new Map();
            const roommatesWithoutRoomRecord = new Map();

            if (Array.isArray(result.recordset)) {
                for (const row of result.recordset) {
                    const newRoommate = {};

                    if (row.remotePrimaryKey && row.leaseRemotePrimaryKey) {
                        newRoommate.remotePrimaryKey = (!String(row.leaseRemotePrimaryKey).startsWith('P') ?
                            `T${row.leaseRemotePrimaryKey}~..~O${row.remotePrimaryKey}`
                            : `${row.leaseRemotePrimaryKey}~..~${row.remotePrimaryKey}`);
                    }

                    newRoommate.leaseRemotePrimaryKey = row.leaseRemotePrimaryKey || '';
                    newRoommate.parentProspectRemotePrimaryKey = row.parentProspectRemotePrimaryKey || '';
                    newRoommate.unitRemotePrimaryKey = row.unitRemotePrimaryKey || '';
                    newRoommate.unitNumber = row.unitNumber || '';
                    newRoommate.prospectRemotePrimaryKey = row.prospectRemotePrimaryKey || '';

                    if (row.emailAddress) {
                        newRoommate.emailAddress = String(row.emailAddress);
                        newRoommate.username = String(row.emailAddress);
                    }

                    if (row.birthDate) {
                        const birthDateStr = String(row.birthDate);
                        if (birthDateStr.length === 4 && !isNaN(parseInt(birthDateStr))) {
                            newRoommate.birthDate = `01/01/${birthDateStr}`;
                        } else {
                            const tempDateTime = new Date(birthDateStr);
                            if (!isNaN(tempDateTime.getTime())) {
                                newRoommate.birthDate = formatDate(tempDateTime);
                            }
                        }
                    }

                    // Map other roommate fields
                    newRoommate.dlNumber = row.dlNumber || '';
                    newRoommate.mobileNumber = row.mobileNumber || '';
                    newRoommate.moveInDate = row.moveInDate || '';
                    newRoommate.moveOutDate = row.moveOutDate || '';
                    newRoommate.nameFirst = row.nameFirst || '';
                    newRoommate.nameLast = row.nameLast || '';
                    newRoommate.nameMiddle = row.nameMiddle || '';
                    newRoommate.phoneNumber = row.phoneNumber || '';
                    newRoommate.primaryCity = row.primaryCity || '';
                    newRoommate.primaryPostalCode = row.primaryPostalCode || '';
                    newRoommate.primaryStateCode = row.primaryStateCode || '';
                    newRoommate.primaryStreetLine1 = row.primaryStreetLine1 || '';
                    newRoommate.primaryStreetLine2 = row.primaryStreetLine2 || '';
                    newRoommate.secondaryNumber = row.secondaryNumber || '';
                    newRoommate.taxNumber = this.encrypt(String(row.taxNumber || ''));
                    newRoommate.workNumber = row.workNumber || '';
                    newRoommate.customerStatus = row.customerStatusType || '';

                    if (newRoommate.remotePrimaryKey && (newRoommate.remotePrimaryKey.toUpperCase().startsWith('P') || !newRoommate.remotePrimaryKey.includes('.'))) {
                        newRoommate.isEnroll = true;
                    }

                    if (newRoommate && newRoommate.leaseRemotePrimaryKey) {
                        const leaseKey = String(newRoommate.leaseRemotePrimaryKey).trim();
                        
                        if (!roommates.has(leaseKey)) {
                            const lstRoommates = [newRoommate];
                            roommates.set(leaseKey, lstRoommates);
                            tempHashtable.set(`${newRoommate.parentProspectRemotePrimaryKey}~..~${newRoommate.prospectRemotePrimaryKey}`, newRoommate.leaseRemotePrimaryKey);
                        } else {
                            const temp = roommates.get(leaseKey);
                            if (temp && temp.length > 0) {
                                if (temp[temp.length - 1].remotePrimaryKey.trim() === newRoommate.remotePrimaryKey.trim()) {
                                    const key = `${newRoommate.parentProspectRemotePrimaryKey}~..~${newRoommate.prospectRemotePrimaryKey}~..~${newRoommate.leaseRemotePrimaryKey}`;
                                    if (!roommatesWithoutRoomRecord.has(key)) {
                                        roommatesWithoutRoomRecord.set(key, newRoommate);
                                    }
                                    continue;
                                }
                                
                                const key = `${newRoommate.parentProspectRemotePrimaryKey}~..~${newRoommate.prospectRemotePrimaryKey}`;
                                if ((!tempHashtable.has(key) || 
                                    (tempHashtable.has(key) && newRoommate.leaseRemotePrimaryKey !== tempHashtable.get(key))) &&
                                    temp[temp.length - 1].leaseRemotePrimaryKey.trim() === newRoommate.leaseRemotePrimaryKey.trim()) {
                                    
                                    if (!tempHashtable.has(key)) {
                                        tempHashtable.set(key, newRoommate.leaseRemotePrimaryKey);
                                        roommates.get(leaseKey).push(newRoommate);
                                        
                                        const removeKey = `${newRoommate.parentProspectRemotePrimaryKey}~..~${newRoommate.prospectRemotePrimaryKey}~..~${newRoommate.leaseRemotePrimaryKey}`;
                                        if (roommatesWithoutRoomRecord.has(removeKey)) {
                                            roommatesWithoutRoomRecord.delete(removeKey);
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }

            // Add co-applicants which don't have a room table record
            for (const [sKey, roommate] of roommatesWithoutRoomRecord) {
                const key = sKey.substring(sKey.lastIndexOf('~') + 1);
                if (roommate) {
                    roommate.remotePrimaryKey = `P${roommate.parentProspectRemotePrimaryKey}~..~${roommate.prospectRemotePrimaryKey}`;
                    
                    if (roommates.has(key)) {
                        roommates.get(key).push(roommate);
                    } else {
                        roommates.set(key, [roommate]);
                    }
                }
            }

        } catch (ex) {
            console.error("Error in getRoommates:", ex.message);
            throw new Error(`Error: getRoommates ${ex.message} ${ex.stack}`);
        }

        return roommates;
    }

    static async getProspectContacts(handleResult) {
        let prospectHmys = '';
        let applicantHmys = '';
        const prospectList = new Map();
        const applicantList = new Map();

        for (const customer of handleResult.companyCustomers) {
            if (customer.remotePrimaryKey.startsWith('P')) {
                prospectHmys += customer.remotePrimaryKey.substring(1) + ',';
                if (!prospectList.has(customer.remotePrimaryKey)) {
                    prospectList.set(customer.remotePrimaryKey, customer);
                }
            } else {
                applicantHmys += customer.remotePrimaryKey + ',';
                if (!prospectHmys.includes(customer.prospectRemotePrimaryKey)) {
                    prospectHmys += customer.prospectRemotePrimaryKey.substring(1) + ',';
                }
                if (!applicantList.has(customer.remotePrimaryKey)) {
                    applicantList.set(customer.remotePrimaryKey, customer);
                }
            }
        }

        if (prospectHmys.trim().endsWith(',')) {
            prospectHmys = prospectHmys.trim().substring(0, prospectHmys.trim().lastIndexOf(','));
        }
        if (applicantHmys.trim().endsWith(',')) {
            applicantHmys = applicantHmys.trim().substring(0, applicantHmys.trim().lastIndexOf(','));
        }

        let strSql = '';
        const nolockText = 'WITH (NOLOCK)';

        if (prospectHmys || applicantHmys) {
            if (prospectHmys) {
                strSql += `
                    SELECT
                        convert(varchar, ph.hmy) AS remotePrimaryKey,
                        ph.hProspect AS prospectRemotePrimaryKey, 
                        (SELECT TOP 1 t.hmyPerson FROM TENANT t ${nolockText} WHERE t.hProspect <> 0 AND t.hProspect = ph.hProspect) AS applicantRemotePrimaryKey,
                        ph.hProperty AS propertyRemotePrimaryKey, 
                        ph.dtDate AS contactDate,
                        sType AS contactType,
                        '' AS eventType,
                        ph.sResult AS contactResult,
                        sNotes AS notes,
                        ph.sAgent AS leasingAgentRemotePrimaryKey,
                        CASE
                            WHEN ph.bFirstContact = -1 THEN 0
                            WHEN ph.bFirstShow = -1 THEN 1
                        END AS orderKey
                    FROM
                        prospect_history ph ${nolockText}
                    WHERE
                        ph.hProspect IN (${prospectHmys})`;
            }

            if (prospectHmys && applicantHmys) {
                strSql += ' UNION';
            }

            if (applicantHmys) {
                strSql += `
                    SELECT
                        'T' + convert(varchar, th.hmy) AS remotePrimaryKey,
                        (SELECT TOP 1 t.hProspect FROM TENANT t ${nolockText} WHERE t.hProspect <> 0 AND t.hmyPerson = th.hTent) AS prospectRemotePrimaryKey, 
                        th.hTent AS applicantRemotePrimaryKey,
                        (select TOP 1 t.hproperty from tenant t ${nolockText} where t.hmyperson=th.htent) AS propertyRemotePrimaryKey,
                        CASE th.sEvent
                            WHEN 'Submit Application' THEN th.dtApply
                            WHEN 'Application Approved' THEN th.dtApprove
                            WHEN 'Lease Signed' THEN th.dtSignDate
                        END AS contactDate,
                        '' AS contactType,
                        th.sEvent AS eventType,
                        th.sResult AS contactResult,
                        sNotes AS notes,
                        th.sAgent AS leasingAgentRemotePrimaryKey,
                        CASE th.sEvent
                            WHEN 'Submit Application' THEN 2
                            WHEN 'Application Approved' THEN 3
                            WHEN 'Lease Signed' THEN 4
                        END AS orderKey
                    FROM
                        tenant_history th ${nolockText}
                    WHERE
                        th.sEvent IN ('Submit Application', 'Application Approved', 'Lease Signed') AND
                        th.hTent IN (${applicantHmys})`;
            }

            if (strSql) {
                strSql += ' ORDER BY remotePrimaryKey,prospectRemotePrimaryKey, applicantRemotePrimaryKey, orderKey';
            }

            try {
                const pool = await sql.connect(config.sqlConfig);
                const result = await pool.request().query(strSql);

                if (Array.isArray(result.recordset)) {
                    for (const row of result.recordset) {
                        const contact = {
                            remotePrimaryKey: row.remotePrimaryKey || '',
                            contactDate: row.contactDate || '',
                            contactType: row.contactType || '',
                            eventType: row.eventType || '',
                            contactResult: row.contactResult || '',
                            leasingAgentRemotePrimaryKey: row.leasingAgentRemotePrimaryKey || '',
                            notes: row.notes || '',
                            propertyRemotePrimaryKey: row.propertyRemotePrimaryKey || ''
                        };

                        if (row.applicantRemotePrimaryKey) {
                            const tempStr = String(row.applicantRemotePrimaryKey);
                            if (applicantList.has(tempStr)) {
                                contact.applicantRemotePrimaryKey = tempStr;
                                if (row.prospectRemotePrimaryKey) {
                                    contact.prospectRemotePrimaryKey = 'P' + String(row.prospectRemotePrimaryKey);
                                }

                                const customer = applicantList.get(tempStr);
                                if (!customer.leadContacts) {
                                    customer.leadContacts = [];
                                }
                                customer.leadContacts.push(contact);
                            }
                        } else if (row.prospectRemotePrimaryKey) {
                            const tempStr = 'P' + String(row.prospectRemotePrimaryKey);
                            if (prospectList.has(tempStr)) {
                                contact.prospectRemotePrimaryKey = tempStr;
                                if (row.applicantRemotePrimaryKey) {
                                    contact.applicantRemotePrimaryKey = String(row.applicantRemotePrimaryKey);
                                }

                                const customer = prospectList.get(tempStr);
                                if (!customer.leadContacts) {
                                    customer.leadContacts = [];
                                }
                                customer.leadContacts.push(contact);
                            }
                        }
                    }
                }
            } catch (e) {
                console.error("Error in getProspectContacts:", e.message);
                logError('Error in getProspectContacts: ' + e.message);
                logError('Stack trace: ' + e.stack);
            }
        }
    }

    static async getCustomVehicleInformation(lstCompanyCustomers, tenantVehicleCustomTableNameColumn) {
        const allCustomers = new Map();
        let customerKeys = '';

        for (const customer of lstCompanyCustomers) {
            if (customer.remotePrimaryKey && customer.remotePrimaryKey.includes('P')) {
                continue;
            }
            if (!allCustomers.has(customer.remotePrimaryKey)) {
                customerKeys += customer.remotePrimaryKey + ',';
                allCustomers.set(customer.remotePrimaryKey, customer);
            }
        }

        if (customerKeys.endsWith(',')) {
            customerKeys = customerKeys.substring(0, customerKeys.lastIndexOf(','));
        }

        if (allCustomers.size < 1) {
            return;
        }

        const strSqlVehicleInfo = `
            SELECT 
                HMY AS remotePrimaryKey,
                HCode AS personRemotePrimaryKey,
                Scode AS sequenceId ,
                SName AS personName,
                slicenseno AS vehicleLicensePlateNumber,
                syear AS vehicleYear,
                smake AS VehicleMake,
                smodel AS VehicleModel, 
                scolor AS VehicleColor,
                sstate AS vehicleStateCode,
                sspace AS sspace,
                sgarage AS sgarage,
                spermit AS spermit ,
                sstorage AS sstorage
            FROM ${tenantVehicleCustomTableNameColumn} 
            WITH (NOLOCK) 
            WHERE 
                Hcode in ( ${customerKeys} ) 
        `;

        try {
            const pool = await sql.connect(config.sqlConfig);
            const result = await pool.request().query(strSqlVehicleInfo);
            await this.assignCustomVehicleFromDataReader(allCustomers, result.recordset);
        } catch (error) {
            console.error('Error in getCustomVehicleInformation:', error.message);
        }
    }

    static async getVehicleInformation(lstCompanyCustomers) {
        const allCustomers = new Map();
        let customerKeys = '';

        for (const customer of lstCompanyCustomers) {
            if (customer.remotePrimaryKey && customer.remotePrimaryKey.includes('P')) {
                continue;
            }
            if (!allCustomers.has(customer.remotePrimaryKey)) {
                customerKeys += customer.remotePrimaryKey + ',';
                allCustomers.set(customer.remotePrimaryKey, customer);
            }
        }

        if (customerKeys.endsWith(',')) {
            customerKeys = customerKeys.substring(0, customerKeys.lastIndexOf(','));
        }

        if (allCustomers.size < 1) {
            return;
        }

        const strSqlVehicleInfo = `
            SELECT 
                hMy as remotePrimaryKey,
                hTenant as personRemotePrimaryKey,
                sCode as sequenceId ,
                ISNULL(sFirstName,'')+' '+ISNULL(sLastName,'') as personName,
                sAutoLicense1 as vehicleLicensePlateNumber,
                sAutoLicense2 as  vehicleLicensePlateNumber2,
                dAutoYear1 as vehicleyear,
                dAutoYear2 as vehicleYear2,
                sAutoType1 AS vehicleType,
                sAutoType2 AS vehicleType2,
                sAutoModel1 AS vehicleModel,
                sAutoModel2 AS vehicleModel2,
                sAutoColor1 AS vehicleColor,
                sAutoColor2 AS vehicleColor2,
                sAutoState1 AS vehicleStateCode,
                sAutoState2 AS vehicleStateCode2
            FROM 
                prospect  with (NOLOCK)
            WHERE 
                hTenant in ( ${customerKeys} ) 
        `;

        try {
            const pool = await sql.connect(config.sqlConfig);
            const result = await pool.request().query(strSqlVehicleInfo);
            await this.assignCustomVehicleFromDataReader(allCustomers, result.recordset);
        } catch (error) {
            console.error('Error in getVehicleInformation:', error.message);
        }
    }

    static async assignCustomVehicleFromDataReader(allCustomers, vehicleInfoRows) {
        try {
            if (Array.isArray(vehicleInfoRows)) {
                for (const row of vehicleInfoRows) {
                    if (row.vehicleType || row.vehicleType2 || row.vehicleLicensePlateNumber) {
                        const newCompanyCustomerVehicle = {
                            remotePrimaryKey: String(row.personRemotePrimaryKey || '').toLowerCase(),
                            personRemotePrimaryKey: String(row.personRemotePrimaryKey || '').toLowerCase(),
                            sequenceId: String(row.sequenceId || '').toLowerCase(),
                            personName: String(row.personName || '').toLowerCase(),
                            vehicleType: String(row.vehicleType || '').toLowerCase(),
                            vehicleLicensePlateNumber: String(row.vehicleLicensePlateNumber || '').toLowerCase(),
                            vehicleYear: String(row.vehicleYear || '').toLowerCase(),
                            vehicleModel: String(row.vehicleModel || '').toLowerCase(),
                            vehicleColor: String(row.vehicleColor || '').toLowerCase(),
                            vehicleStateCode: String(row.vehicleStateCode || ''),
                            sspace: '',
                            sgarage: '',
                            spermit: '',
                            sstorage: '',
                            vehicleMake: ''
                        };

                        if (row.vehicleType) {
                            newCompanyCustomerVehicle.remotePrimaryKey += '~..~' + String(row.vehicleType).toLowerCase();
                        }

                        const customer = allCustomers.get(String(row.personRemotePrimaryKey || ''));
                        if (customer) {
                            if (!customer.customerVehicles) {
                                customer.customerVehicles = [];
                            }
                            customer.customerVehicles.push(newCompanyCustomerVehicle);
                        }

                        // Handle second vehicle if exists
                        if (row.vehicleModel2 || row.vehicleType2) {
                            const newCompanyCustomerVehicle2 = {
                                remotePrimaryKey: String(row.personRemotePrimaryKey || '').toLowerCase(),
                                personRemotePrimaryKey: String(row.personRemotePrimaryKey || '').toLowerCase(),
                                sequenceId: String(row.sequenceId || '').toLowerCase(),
                                personName: String(row.personName || '').toLowerCase(),
                                vehicleType: String(row.vehicleType2 || '').toLowerCase(),
                                vehicleLicensePlateNumber: String(row.vehicleLicensePlateNumber2 || '').toLowerCase(),
                                vehicleYear: String(row.vehicleYear2 || '').toLowerCase(),
                                vehicleModel: String(row.vehicleModel2 || '').toLowerCase(),
                                vehicleColor: String(row.vehicleColor2 || '').toLowerCase(),
                                vehicleStateCode: String(row.vehicleStateCode2 || '').toLowerCase(),
                                sspace: '',
                                sgarage: '',
                                spermit: '',
                                sstorage: '',
                                vehicleMake: ''
                            };

                            if (row.vehicleType2) {
                                newCompanyCustomerVehicle2.remotePrimaryKey += '~..~' + String(row.vehicleType2).toLowerCase();
                            }

                            if (customer) {
                                if (!customer.customerVehicles) {
                                    customer.customerVehicles = [];
                                }
                                customer.customerVehicles.push(newCompanyCustomerVehicle2);
                            }
                        }
                    }
                }
            }
        } catch (error) {
            console.error('Error in assignCustomVehicleFromDataReader:', error.message);
        }
    }

    // Helper method for encryption (placeholder - implement based on your encryption utility)
    static encrypt(text) {
        // Implement your encryption logic here
        return text;
    }
}

module.exports = CGetLeadsDataHandler; 