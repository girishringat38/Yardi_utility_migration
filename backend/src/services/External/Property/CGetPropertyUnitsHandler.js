const PropertyWsdlItems = require("../../../controllers/External/Property/propertyDto");
const {logError, createYardiDatabaseConnection, formatDate} = require("../../../utils/common");

class CGetPropertyUnitsHandler {
    static async getPropertyUnitsService(propertyRemotePrimaryKey, differentialQueue, differentialExtension, pullUnitStatusFromLeaseStatus, dbConnectionDetails) {
        const startTime = Date.now();
        let objResult = new PropertyWsdlItems.getPropertyUnitsResult();

        try {
            if (!differentialQueue || differentialQueue === '') {
                differentialQueue = '';
            }
            
            if (!differentialExtension || differentialExtension === '') {
                differentialExtension = '0';
            }

            objResult = await this.getPropertyUnits(
                propertyRemotePrimaryKey, 
                differentialQueue, 
                differentialExtension,
                dbConnectionDetails
            );

            if (pullUnitStatusFromLeaseStatus) {
                await this.getUnitStatusFromLeaseStatus(objResult, propertyRemotePrimaryKey, dbConnectionDetails);
            }

            await this.getUnitOccupancyHistory(objResult, dbConnectionDetails);

            const endTime = Date.now();

            const getPropertyUnitsServiceResult = {
                resultInfo: {
                    successful: true,
                    TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
                    messages: '',
                    containsHistoricalData: true
                },
                propertyUnits: objResult.propertyUnits || []
            };

            return { getPropertyUnitsServiceResult };

        } catch (error) {
            console.error("Error in getPropertyUnitsService:", error.message);
            logError("Error in getPropertyUnitsService: " + error.message);
            
            const endTime = Date.now();
            return {
                getPropertyUnitsServiceResult: {
                    resultInfo: {
                        successful: false,
                        TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
                        messages: error.message,
                        containsHistoricalData: false
                    },
                    propertyUnits: []
                }
            };
        }
    }

    static async getPropertyUnits(intPropertyRemotePrimaryKey, differentialQueue, differentialExtension, dbConnectionDetails) {
        try {
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            const objResult = new PropertyWsdlItems.getPropertyUnitsResult();

            const config = {
                floorPlanNameField: process.env.FLOOR_PLAN_NAME_FIELD || '',
                custom_unit_rent_column: process.env.CUSTOM_UNIT_RENT_COLUMN || '',
                unittype_marketingdesc_column: process.env.UNITTYPE_MARKETINGDESC_COLUMN || '',
                pullFloorInfoFromUnitTable: process.env.PULL_FLOOR_INFO_FROM_UNIT_TABLE || '0',
                custom_unit_ranking_column: process.env.CUSTOM_UNIT_RANKING_COLUMN || '',
                doNotPullWaitListUnits: process.env.DO_NOT_PULL_WAITLIST_UNITS || '0',
                custom_unit_description_table: process.env.CUSTOM_UNIT_DESCRIPTION_TABLE || '',
                custom_unit_description_column: process.env.CUSTOM_UNIT_DESCRIPTION_COLUMN || '',
                unitAmenity_custom_desc_column: process.env.UNIT_AMENITY_CUSTOM_DESC_COLUMN || ''
            };

            const depositLabelsQuery = `SELECT text As TextName, element AS ElementID
                FROM label WITH (NOLOCK) 
                WHERE type = 'PMLABEL'
                AND subtype = 'DEPOSIT LABEL'
                ORDER BY element`;

            const depositLabelsResult = await pool.request().query(depositLabelsQuery);
            objResult.assignDepositLabelsFromDataReader(depositLabelsResult.recordset || []);

            const isExcludeFromPortal = await this.verifyColumnExists(pool, 'unit', 'bportalexcluded');
            const hasBedsAndBaths = await this.checkClientVersion(pool);

            let strSql = 'SELECT ';
            
            if (differentialQueue && differentialQueue !== '') {
                strSql += ` TOP ${differentialQueue} `;
            }

            strSql += `* FROM (
                SELECT u.hMy AS remotePrimaryKey,
                    u.hProperty AS propertyRemotePrimaryKey,
                    u.hBldg AS buildingRemotePrimaryKey,
                    u.hUnitType AS unitTypeRemotePrimaryKey,
                    CASE 
                       WHEN sDesc IS NULL THEN ut.sCode
                       WHEN sDesc = '' THEN ut.sCode
                       ELSE ut.sDesc
                    END AS unitTypeName,
                    ut.sCode AS lookupCode,
                    u.hProspect AS prospectRemotePrimaryKey,
                    u.sCode AS unitNumber`;

            if (!intPropertyRemotePrimaryKey.includes(',')) {
                strSql += `,
                    CASE
                    WHEN upper(u.sCode) LIKE '%WAIT%' THEN 1
                    ELSE 0
                    END AS isWaitListUnit,`;

                if (!config.custom_unit_rent_column) {
                    strSql += `u.sRent AS minRent,
                        u.sRent AS avgRent,
                        u.sRent AS maxRent,`;
                } else {
                    const rentCol = `u.${config.custom_unit_rent_column}`;
                    strSql += `(CASE WHEN convert(varchar(30),${rentCol}) IS NULL THEN convert(varchar(30),u.sRent)
                                     WHEN convert(varchar(30),${rentCol}) = '' THEN convert(varchar(30),u.sRent)
                                     ELSE convert(varchar(30),${rentCol}) END) AS minRent,
                               (CASE WHEN convert(varchar(30),${rentCol}) IS NULL THEN convert(varchar(30),u.sRent)
                                     WHEN convert(varchar(30),${rentCol}) = '' THEN convert(varchar(30),u.sRent)
                                     ELSE convert(varchar(30),${rentCol}) END) AS avgRent,
                               (CASE WHEN convert(varchar(30),${rentCol}) IS NULL THEN convert(varchar(30),u.sRent)
                                     WHEN convert(varchar(30),${rentCol}) = '' THEN convert(varchar(30),u.sRent)
                                     ELSE convert(varchar(30),${rentCol}) END) AS maxRent,`;
                }

                if (config.unittype_marketingdesc_column) {
                    strSql += `CASE 
                        WHEN ut.${config.unittype_marketingdesc_column} IS NULL THEN ut.sCode
                        WHEN sDesc = '' THEN ut.sCode
                        ELSE ut.${config.unittype_marketingdesc_column}
                    END AS marketingDescription, `;
                } else {
                    const strMarketingLabel = await this.assignUnitLabelsFromDataReader(dbConnectionDetails);
                    if (strMarketingLabel) {
                        strSql += `ut.${strMarketingLabel} AS marketingDescription, `;
                    } else {
                        strSql += `'' AS marketingDescription, `;
                    }
                }

                strSql += `u.dSqFt AS minSquareFeet,
                    u.dSqFt AS avgSquareFeet,
                    u.dSqFt AS maxSquareFeet,
                    u.sDeposit0 AS deposit0,
                    u.sDeposit1 AS deposit1,
                    u.sDeposit2 AS deposit2,
                    u.sDeposit3 AS deposit3,
                    u.sDeposit4 AS deposit4,
                    u.sDeposit5 AS deposit5,
                    u.sDeposit6 AS deposit6,
                    u.sDeposit7 AS deposit7,
                    u.sDeposit8 AS deposit8,
                    u.sDeposit9 AS deposit9,
                    NULL AS notes,
                    ISNULL(u.iRentReady, 0) AS isRentReady,
                    CASE WHEN upper(u.sCode) NOT LIKE '%WAIT%' AND upper(u.sStatus) NOT IN ('DOWN', 'VACANT UNRENTED READY', 'VACANT UNRENTED NOT READY')
                    THEN 1
                    ELSE 0
                    END AS isLeased,
                    CASE WHEN upper(u.sCode) NOT LIKE '%WAIT%' AND upper(u.sStatus) IN ('OCCUPIED NO NOTICE', 'NOTICE UNRENTED', 'NOTICE RENTED')
                    THEN 1
                    ELSE 0
                    END AS isOccupied,
                    CASE WHEN upper(u.sCode) LIKE '%WAIT%' OR u.dtAvailable IS NOT NULL AND upper(u.sStatus) NOT IN ('MODEL', 'DOWN', 'ADMIN')
                    THEN 1
                    ELSE 0
                    END AS isAvailable,
                    u.amenity1, u.amenity2, u.amenity3, u.amenity4, u.amenity5, u.amenity6, u.amenity7, u.amenity8, u.amenity9, u.amenity10,
                    u.amenity11, u.amenity12, u.amenity13, u.amenity14, u.amenity15, u.amenity16, u.amenity17, u.amenity18, u.amenity19, u.amenity20,`;

                if (hasBedsAndBaths) {
                    strSql += `ut.iBeds AS bedrooms, ut.iBaths AS bathrooms,`;
                } else {
                    strSql += `NULL AS bedrooms, NULL AS bathrooms,`;
                }

                strSql += `u.dtStamp AS updatedOn,
                    u.dtAvailable AS availableOn,
                    MAX(th.dtMoveIn) OVER (PARTITION BY u.hmy) AS moveInDate,
                    ROW_NUMBER() OVER (PARTITION BY u.hmy ORDER BY u.hmy) AS rowNumber,
                    u.dtHoldUntil AS holdUntil,
                    CASE WHEN u.sStatus IS NULL THEN CASE
                        WHEN ux.hMy IS NULL THEN 'VACANT UNRENTED READY'
                        ELSE 'OCCUPIED NO NOTICE' END
                    ELSE u.sStatus END AS vacancyStatus,
                    CASE `;

                if (hasBedsAndBaths) {
                    strSql += `WHEN u.sStatus IS NULL THEN ux.dtMoveOut`;
                } else {
                    strSql += `WHEN u.sStatus IS NULL THEN NULL`;
                }

                strSql += ` ELSE (SELECT dtMoveOut FROM tenant WHERE hmyperson = (SELECT TOP 1 hTent FROM unit_status WHERE hUnit = u.hmy AND dtEnd IS NULL))
                    END AS moveOutDate,
                    u.dtVacant AS vacantOn,
                    (SELECT MAX(CASE 
                            WHEN dtActualCompl IS NULL THEN dtExpectedCompl
                            ELSE dtActualCompl
                        END)
                    FROM mrdy_detail WITH (NOLOCK)
                    WHERE hprop = u.hProperty AND hunit = u.hmy
                    ) AS readyOnFromDetail,
                    u.dtReady AS readyOn,`;

                if (config.pullFloorInfoFromUnitTable !== '1') {
                    strSql += `hFloor as floorRemotePrimaryKey`;
                } else {
                    const floorFieldQuery = `SELECT MIN(element) AS element FROM label WITH (NOLOCK) 
                        WHERE subtype = 'UNIT32 FIELDS' AND text IN ('Floor', 'Floor Level') AND element BETWEEN 0 AND 9`;
                    const floorFieldResult = await pool.request().query(floorFieldQuery);
                    
                    if (floorFieldResult.recordset && floorFieldResult.recordset.length > 0 && floorFieldResult.recordset[0].element != null) {
                        const element = floorFieldResult.recordset[0].element;
                        const customField = `sField${element}`;
                        strSql += `CASE ${customField}
                            WHEN NULL THEN ''
                            WHEN '' THEN ''
                            ELSE 'F' + convert(varchar, ${element}) + '~..~' + convert(varchar, hProperty) + '~..~' + convert(varchar, ${customField})
                        END as floorRemotePrimaryKey`;
                    } else {
                        strSql += `'' as floorRemotePrimaryKey`;
                    }
                }

                if (config.custom_unit_ranking_column) {
                    strSql += `, u.${config.custom_unit_ranking_column} AS portalDisplayRank`;
                } else {
                    strSql += `, '' AS portalDisplayRank`;
                }

                if (isExcludeFromPortal) {
                    strSql += `, u.bportalexcluded AS excludeFromPortal`;
                } else {
                    strSql += `, '' AS excludeFromPortal`;
                }

                if (config.floorPlanNameField) {
                    strSql += `, u.${config.floorPlanNameField} AS floorPlanName`;
                } else {
                    strSql += `, '' AS floorPlanName`;
                }

                strSql += `, a.saddr1 As unitAddressLine1,
                    a.saddr2 As unitAddressLine2,
                    a.scity As unitCity,
                    a.sstate As unitState,
                    a.szipcode As unitZipCode`;
            }

            strSql += `, CASE ISNULL(u.Exclude,0) WHEN 0 THEN 0 ELSE 1 END AS isExclude
                FROM Unit u WITH (NOLOCK) 
                LEFT JOIN tenant_history th WITH (NOLOCK) ON th.hUnit = u.hMy 
                LEFT JOIN Addr a WITH (NOLOCK) ON u.hmy=a.hpointer AND a.itype=4
                LEFT JOIN unitxref ux WITH (NOLOCK) ON u.HMY=ux.hUnit 
                    AND GETDATE() BETWEEN ISNULL(ux.dtLeaseFrom, GETDATE()) AND ISNULL(ux.dtLeaseTo, GETDATE())`;

            if (hasBedsAndBaths) {
                strSql += ` AND GETDATE() <= ISNULL(ux.dtInactive, GETDATE())`;
            }

            strSql += ` AND ux.hTenant IS NOT NULL 
                LEFT JOIN dbo.UnitType AS ut ON ut.hMy = u.hUnitType
                WHERE u.hProperty IN (${intPropertyRemotePrimaryKey})`;

            if (config.doNotPullWaitListUnits === '1') {
                strSql += ` AND upper(u.sCode) NOT LIKE '%WAIT%'`;
            }

            strSql += `) AS tt WHERE rowNumber = 1`;

            if (differentialExtension && differentialExtension.trim() !== '' && differentialExtension !== '0') {
                strSql += ` AND remotePrimaryKey > ${differentialExtension}`;
            }

            const result = await pool.request().query(strSql);
            await objResult.assignPropertyUnitsFromDataReader(result.recordset || [], intPropertyRemotePrimaryKey);

            const unitRemotePrimaryKeys = [];
            let count = 0;
            let listCount = 0;

            for (const unit of objResult.propertyUnits) {
                if (count === 0 || count === 999) {
                    unitRemotePrimaryKeys[listCount] = '';
                    count = 0;
                    listCount++;
                }
                unitRemotePrimaryKeys[listCount - (listCount > 0 ? 0 : 0)] += (unitRemotePrimaryKeys[listCount - (listCount > 0 ? 0 : 0)] ? ',' : '') + unit.remotePrimaryKey;
                count++;
            }

            if (unitRemotePrimaryKeys.length > 0 && config.custom_unit_description_table && config.custom_unit_description_column) {
                const memoList = {};

                for (let j = 0; j < unitRemotePrimaryKeys.length; j++) {
                    let unitKeys = unitRemotePrimaryKeys[j];
                    if (unitKeys.endsWith(',')) {
                        unitKeys = unitKeys.substring(0, unitKeys.lastIndexOf(','));
                    }

                    if (!unitKeys) continue;

                    const notesQuery = `SELECT ${config.custom_unit_description_column}, hFileRcd as remotePrimaryKey 
                        FROM ${config.custom_unit_description_table} WITH (NOLOCK) 
                        WHERE iFileType=4 AND hFileRcd IN (${unitKeys}) 
                        AND ${config.custom_unit_description_column} != '' 
                        AND ${config.custom_unit_description_column} IS NOT NULL 
                        ORDER BY udate ASC`;

                    try {
                        const notesResult = await pool.request().query(notesQuery);
                        this.getNotesFromDataReader(notesResult.recordset || [], config.custom_unit_description_column, memoList);
                    } catch (error) {
                        logError("Error fetching unit notes: " + error.message);
                    }
                }

                for (let i = 0; i < objResult.propertyUnits.length; i++) {
                    const remotePrimaryKey = objResult.propertyUnits[i].remotePrimaryKey;
                    if (memoList[remotePrimaryKey]) {
                        objResult.propertyUnits[i].notes = memoList[remotePrimaryKey];
                    }
                }
            }

            const amenitiesList = {};

            for (let j = 0; j < unitRemotePrimaryKeys.length; j++) {
                let unitKeys = unitRemotePrimaryKeys[j];
                if (unitKeys.endsWith(',')) {
                    unitKeys = unitKeys.substring(0, unitKeys.lastIndexOf(','));
                }

                if (!unitKeys) continue;

                let amenitiesQuery = `SELECT UA.HMY AS REMOTEPRIMARYKEY, UA.SCODE AS amenityCode,`;

                if (config.unitAmenity_custom_desc_column) {
                    amenitiesQuery += `UA.${config.unitAmenity_custom_desc_column} AS AMENITYNAME, `;
                    amenitiesQuery += `UA.${config.unitAmenity_custom_desc_column} AS DESCRIPTION, `;
                } else {
                    amenitiesQuery += `UA.SNAME AS AMENITYNAME, `;
                    amenitiesQuery += `UA.SAMENITY AS DESCRIPTION, `;
                }

                amenitiesQuery += `U.HMY AS UNITREMOTEPRIMARYKEY, U.sCode AS unitNumber, UA.CPRIOR, UA.DTPRIOR, UA.CCURRENT, UA.DTCURRENT, UA.CNEW, 
                    UA.DTNEW, UA.NOTES1 
                    FROM UNITBUT_AMENITY UA WITH (NOLOCK), UNIT U WITH (NOLOCK) 
                    WHERE UA.HCODE = U.HMY AND UA.HCODE IN (${unitKeys}) 
                    AND U.HPROPERTY IN (${intPropertyRemotePrimaryKey}) 
                    ORDER BY UA.SCODE`;

                try {
                    const amenitiesResult = await pool.request().query(amenitiesQuery);
                    this.assignAmenitiesFromDataReader(amenitiesResult.recordset || [], amenitiesList, config.unitAmenity_custom_desc_column);
                } catch (error) {
                    logError("Error fetching amenities: " + error.message);
                }
            }

            for (let i = 0; i < objResult.propertyUnits.length; i++) {
                const remotePrimaryKey = objResult.propertyUnits[i].remotePrimaryKey;
                objResult.propertyUnits[i].amenities = amenitiesList[remotePrimaryKey] || [];
            }

            return objResult;

        } catch (error) {
            console.error("Error in getPropertyUnits:", error.message);
            logError("Error in getPropertyUnits: " + error.message);
            throw error;
        }
    }

    static assignAmenitiesFromDataReader(rows, amenitiesList, customDescColumn) {
        rows.forEach(row => {
            if (customDescColumn) {
                if (!row.AMENITYNAME || row.AMENITYNAME === '' || 
                    row.AMENITYNAME.toString().toUpperCase().includes('DO NOT SHOW')) {
                    return;
                }
            }

            const newAmenity = {
                remotePrimaryKey: row.REMOTEPRIMARYKEY ? row.REMOTEPRIMARYKEY.toString() : '',
                amenityName: row.AMENITYNAME ? row.AMENITYNAME.toString() : '',
                description: row.DESCRIPTION ? row.DESCRIPTION.toString() : '',
                currentAmount: row.CCURRENT ? parseFloat(row.CCURRENT) : 0,
                unitNumber: row.unitNumber ? row.unitNumber.toString() : '',
                amenityCode: row.amenityCode ? row.amenityCode.toString() : ''
            };

            const unitKey = row.UNITREMOTEPRIMARYKEY.toString().trim();
            if (!amenitiesList[unitKey]) {
                amenitiesList[unitKey] = [];
            }
            amenitiesList[unitKey].push(newAmenity);
        });
    }

    static getNotesFromDataReader(rows, columnName, memoList) {
        rows.forEach(row => {
            if (row.remotePrimaryKey && row[columnName]) {
                const rpk = row.remotePrimaryKey.toString();
                const notes = row[columnName].toString();

                if (!memoList[rpk]) {
                    memoList[rpk] = notes;
                } else {
                    memoList[rpk] = memoList[rpk] + ',' + notes;
                }
            }
        });
    }

    static async getUnitOccupancyHistory(result, dbConnectionDetails) {
        try {
            if (!result.propertyUnits || result.propertyUnits.length === 0) {
                return;
            }

            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            
            let unitHmys = '';
            let propRemotePrimaryKey = '';
            const unitList = {};

            for (const unit of result.propertyUnits) {
                if (!unitList[unit.remotePrimaryKey]) {
                    unitList[unit.remotePrimaryKey] = unit;
                }
                if (!unitHmys.includes(unit.remotePrimaryKey)) {
                    unitHmys += unit.remotePrimaryKey + ',';
                }
                if (!propRemotePrimaryKey && unit.propertyRemotePrimaryKey) {
                    propRemotePrimaryKey = unit.propertyRemotePrimaryKey;
                }
            }

            if (unitHmys.endsWith(',')) {
                unitHmys = unitHmys.substring(0, unitHmys.lastIndexOf(','));
            }

            if (!unitHmys) {
                return;
            }

            const strSql = `SELECT
                hUnit AS unitRemotePrimaryKey,
                hTent AS tenantRemotePrimaryKey,
                MAX(dtSignDate) AS leaseSignDate,
                dtLeaseFrom AS leaseStartDate,
                MAX(dtMoveIn) AS moveInDate,
                MAX(dtNotice) AS noticeDate,
                '' AS renewalDate,
                MAX(dtMoveOut) AS moveOutDate,
                dtLeaseTo AS leaseEndDate
            FROM
                tenant_history WITH (NOLOCK)
            WHERE
                hTent IN (SELECT hmyPerson FROM tenant WITH (NOLOCK) WHERE iStatus IN (0, 1, 2, 3, 4, 6) AND hProperty = ${propRemotePrimaryKey}) AND 
                hUnit IN (${unitHmys}) AND
                bRentedEvent <> -1 AND
                bUnRentedEvent <> -1
            GROUP BY
                hUnit, hTent, dtLeaseFrom, dtLeaseTo`;

            const historyResult = await pool.request().query(strSql);
            const rows = historyResult.recordset || [];

            rows.forEach(row => {
                const detail = {
                    customerRemotePrimaryKey: row.tenantRemotePrimaryKey ? row.tenantRemotePrimaryKey.toString() : '',
                    leaseSignDate: row.leaseSignDate ? formatDate(row.leaseSignDate) : '',
                    leaseStartDate: row.leaseStartDate ? formatDate(row.leaseStartDate) : '',
                    moveInDate: row.moveInDate ? formatDate(row.moveInDate) : '',
                    noticeDate: row.noticeDate ? formatDate(row.noticeDate) : '',
                    renewalDate: row.renewalDate ? row.renewalDate.toString() : '',
                    moveOutDate: row.moveOutDate ? formatDate(row.moveOutDate) : '',
                    leaseEndDate: row.leaseEndDate ? formatDate(row.leaseEndDate) : ''
                };

                if (row.unitRemotePrimaryKey) {
                    const unitKey = row.unitRemotePrimaryKey.toString();
                    if (unitList[unitKey]) {
                        if (!unitList[unitKey].occupancyDetails) {
                            unitList[unitKey].occupancyDetails = [];
                        }
                        unitList[unitKey].occupancyDetails.push(detail);
                    }
                }
            });

        } catch (error) {
            console.error("Error in getUnitOccupancyHistory:", error.message);
            logError("Error in getUnitOccupancyHistory: " + error.message);
        }
    }

    static async getUnitStatusFromLeaseStatus(result, intPropertyRemotePrimaryKey, dbConnectionDetails) {
        try {
            if (!result.propertyUnits || result.propertyUnits.length === 0) {
                return;
            }

            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            
            let unitHmys = '';
            const unitList = {};

            for (const unit of result.propertyUnits) {
                if (!unitList[unit.remotePrimaryKey]) {
                    unitList[unit.remotePrimaryKey] = unit;
                }
                if (!unitHmys.includes(unit.remotePrimaryKey)) {
                    unitHmys += unit.remotePrimaryKey + ',';
                }
            }

            if (unitHmys.endsWith(',')) {
                unitHmys = unitHmys.substring(0, unitHmys.lastIndexOf(','));
            }

            if (!unitHmys) {
                return;
            }

            const propOptionsQuery = `SELECT hValue FROM propOptions WITH (NOLOCK) 
                WHERE hProp IN (${intPropertyRemotePrimaryKey}) AND UPPER(sType) IN ('APPPERUNIT')`;
            
            const propOptionsResult = await pool.request().query(propOptionsQuery);
            let oneAppPerUnit = 0;
            if (propOptionsResult.recordset && propOptionsResult.recordset.length > 0) {
                oneAppPerUnit = parseInt(propOptionsResult.recordset[0].hValue) || 0;
            }

            const strSql = `SELECT 
                CASE iStatus
                    WHEN 0 THEN 'Current'
                    WHEN 2 THEN 'Future'
                    WHEN 4 THEN 'Notice'
                    WHEN 5 THEN 'Vacant'
                    WHEN 6 THEN 'Applicant'
                END AS leaseStatus, 
                hmyPerson,
                dtLeaseFrom,
                dtMoveOut,
                hUnit,
                CASE iStatus
                    WHEN 0 THEN 1
                    WHEN 2 THEN 2
                    WHEN 4 THEN 3
                    WHEN 6 THEN 4
                    ELSE 5
                END AS orderKey
            FROM 
                tenant WITH (NOLOCK) 
            WHERE 
                hProperty IN (${intPropertyRemotePrimaryKey}) AND 
                iStatus IN (0,2,4,5,6)
            ORDER BY
                hUnit ASC,
                orderKey ASC, 
                dtLeaseFrom DESC, 
                hmyPerson DESC`;

            const leaseStatusResult = await pool.request().query(strSql);
            const rows = leaseStatusResult.recordset || [];

            rows.forEach(row => {
                if (!row.hUnit) return;

                const unitRpk = row.hUnit.toString();
                if (!unitList[unitRpk]) return;

                const unit = unitList[unitRpk];
                const leaseStatus = row.leaseStatus ? row.leaseStatus.toUpperCase() : '';

                switch (leaseStatus) {
                    case 'CURRENT':
                        unit.isLeased = true;
                        unit.isOccupied = true;
                        unit.isAvailable = false;
                        unit.isOnNotice = false;
                        if (row.dtMoveOut) {
                            unit.vacantOn = formatDate(row.dtMoveOut);
                        }
                        delete unitList[unitRpk];
                        break;

                    case 'FUTURE':
                        unit.isLeased = true;
                        unit.isOccupied = false;
                        unit.isAvailable = false;
                        unit.isOnNotice = false;
                        if (row.dtMoveOut) {
                            unit.vacantOn = formatDate(row.dtMoveOut);
                        }
                        delete unitList[unitRpk];
                        break;

                    case 'NOTICE':
                        unit.isOccupied = true;
                        unit.isAvailable = true;
                        unit.isOnNotice = true;
                        if (row.dtMoveOut) {
                            unit.vacantOn = formatDate(row.dtMoveOut);
                        }
                        break;

                    case 'VACANT':
                        unit.isLeased = false;
                        unit.isOccupied = false;
                        unit.isAvailable = true;
                        unit.isOnNotice = false;
                        if (row.dtMoveOut) {
                            unit.vacantOn = formatDate(row.dtMoveOut);
                        }
                        delete unitList[unitRpk];
                        break;

                    case 'APPLICANT':
                        if (oneAppPerUnit === 1) {
                            unit.isLeased = true;
                            unit.isAvailable = false;
                        }
                        if (row.dtMoveOut) {
                            unit.vacantOn = formatDate(row.dtMoveOut);
                        }
                        break;
                }
            });

        } catch (error) {
            console.error("Error in getUnitStatusFromLeaseStatus:", error.message);
            logError("Error in getUnitStatusFromLeaseStatus: " + error.message);
        }
    }

    static async assignUnitLabelsFromDataReader(dbConnectionDetails) {
        try {
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            
            const strSql = `SELECT DISTINCT element, text FROM label WITH (NOLOCK) 
                WHERE upper(text) = 'MARKETING DESCRIPTION' 
                AND upper(subtype) = 'UNITTYPE FIELDS'`;
        
            const result = await pool.request().query(strSql);
            const recordset = result.recordset || [];
            
            if (recordset.length > 0) {
                const element = recordset[0].element;
                if (element >= 0 && element <= 9) {
                    return `SFIELD${element}`;
                }
            }
        } catch (error) {
            console.error("Error in assignUnitLabelsFromDataReader:", error.message);
            logError("Error in assignUnitLabelsFromDataReader: " + error.message);
        }
        
        return '';
    }

    static async verifyColumnExists(pool, tableName, columnName) {
        try {
            const query = `SELECT COUNT(*) AS columnExists 
                FROM INFORMATION_SCHEMA.COLUMNS 
                WHERE TABLE_NAME = '${tableName}' AND COLUMN_NAME = '${columnName}'`;
            
            const result = await pool.request().query(query);
            return result.recordset && result.recordset.length > 0 && 
                   parseInt(result.recordset[0].columnExists) > 0;
        } catch (error) {
            logError("Error checking column existence: " + error.message);
            return false;
        }
    }

    static async checkClientVersion(pool) {
        try {
            const query = `SELECT count(*) AS columnExists FROM SYSOBJECTS
                INNER JOIN SYSCOLUMNS ON SYSOBJECTS.ID = SYSCOLUMNS.ID 
                WHERE SYSOBJECTS.NAME = 'unitType' AND SYSCOLUMNS.NAME IN ('IBeds', 'IBaths')`;
            
            const result = await pool.request().query(query);
            return result.recordset && result.recordset.length > 0 && 
                   parseInt(result.recordset[0].columnExists) > 1;
        } catch (error) {
            logError("Error checking client version: " + error.message);
            return false;
        }
    }
}

module.exports = CGetPropertyUnitsHandler;
