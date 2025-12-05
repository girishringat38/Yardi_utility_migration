const PropertyWsdlItems = require("../../../controllers/External/Property/propertyDto");
const {logError, createYardiDatabaseConnection, formatDate} = require("../../../utils/common");

class CGetPropertiesHandler {
    static async getPropertiesService(propertyId, isSimpleSearch, dbConnectionDetails, pullAmenities) {       
        const startTime = Date.now();
        let objResult = new PropertyWsdlItems.getPropertiesResult();

        try {
            if (!propertyId || isSimpleSearch) {
                const resultData = await this.getPropertyNames(dbConnectionDetails);
                await objResult.assignCompanyPropertiesFromDataReader(resultData, true);
            } 
            else {
                objResult = await this.getPropertyInfo(propertyId, pullAmenities, dbConnectionDetails);
            }

            const endTime = Date.now();

            const getPropertiesServiceResult = {
                resultInfo: {
                    successful: true,
                    TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
                    messages: ''
                },                        
                companyProperties: objResult.companyProperties || []
            };

            return { getPropertiesServiceResult };

        } catch (error) {
            console.error("Error in getPropertiesService:", error.message);
            logError("Error in getPropertiesService: " + error.message);
            
            const endTime = Date.now();
            return {
                getPropertiesServiceResult: {
                    resultInfo: {
                        successful: false,
                        TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
                        messages: error.message
                    },
                    companyProperties: []
                }
            };
        }
    }

    static async getPropertyNames(dbConnectionDetails) {
        try {
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            
            const strSql = `SELECT hMy AS remotePrimaryKey,
                               CASE 
                                   WHEN sAddr1 IS NULL OR sAddr1 = '' THEN
                                       CASE 
                                           WHEN sCode IS NULL OR sCode = '' THEN 'Unnamed property'
                                           ELSE sCode
                                       END
                                   ELSE sAddr1
                               END AS propertyName,
                               sCode AS lookupCode,
                               sAddr2 AS streetLine1,
                               sExtraAddrLine as streetLine2,
                               sCity as city,
                               sState as state,
                               sZipCode as zipCode
                          FROM Property WITH (NOLOCK) 
                          WHERE iType = 3 AND (bInactive != -1 OR bInactive IS NULL) 
                          ORDER BY propertyName`;

            const result = await pool.request().query(strSql);
            const recordset = result.recordset || [];
            
            if (recordset.length > 0) {
                return recordset;
            } else {
                throw new Error('No property found');
            }
        } catch (error) {
            console.error("Error in getPropertyNames:", error.message);
            logError("Error in getPropertyNames: " + error.message);
            throw error;
        }
    }

    static async getPropertyInfo(remotePrimaryKeys, pullAmenities, dbConnectionDetails) {
        try {
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            let getAllProperties = false;
            let getAllEntity = true; 
            let propertyKeys = '';

            if (!remotePrimaryKeys) {
                getAllProperties = true;
            } else {
                propertyKeys = remotePrimaryKeys.toString().trim();
                if (propertyKeys.endsWith(',')) {
                    propertyKeys = propertyKeys.substring(0, propertyKeys.lastIndexOf(','));
                }
                if (propertyKeys.startsWith(',')) {
                    propertyKeys = propertyKeys.substring(1).trim();
                }
            }

            const objResult = new PropertyWsdlItems.getPropertiesResult();

            let strSql = `SELECT hMy AS remotePrimaryKey,
                               CASE 
                                   WHEN sAddr1 IS NULL OR sAddr1 = '' THEN
                                       CASE 
                                           WHEN sCode IS NULL OR sCode = '' THEN 'Unnamed property'
                                           ELSE sCode
                                       END
                                   ELSE sAddr1
                               END AS propertyName,
                               sCode AS lookupCode, 
                               sAddr2 AS streetLine1,
                               sExtraAddrLine as streetLine2,
                               sCity as city,
                               sState as state,
                               sZipCode as zipCode
                          FROM Property WITH (NOLOCK) 
                          WHERE iType = 3 AND (bInactive != -1 OR bInactive IS NULL)`;
            
            if (!getAllProperties) {
                strSql += ` AND hMy IN (${propertyKeys})`;
            }
            
            strSql += ` ORDER BY propertyName`;

            let result = await pool.request().query(strSql);
            await objResult.assignCompanyPropertiesFromDataReader(result.recordset || [], true);

            if (objResult.companyProperties.length === 0) {
                throw new Error('Property is Inactive or Disabled');
            }

            if (getAllProperties) {
                propertyKeys = objResult.companyProperties.map(prop => prop.remotePrimaryKey).join(',');
            }

            let lstAccountingCtrl = [];
            if (getAllEntity) {
                const strSqlAccCtrl = `SELECT 
                                   hprop,
                                   dtMMYY1 AS arPostMonth,
                                   dtMMYY2 AS apPostMonth,    
                                   dtMMYY3 AS journalPostMonth,
                                   ifundType AS Funding
                              FROM 
                                   lockout WITH (NOLOCK)
                              WHERE hprop in (${propertyKeys})`;

                try {
                    result = await pool.request().query(strSqlAccCtrl);
                    lstAccountingCtrl = this.assignAccountingControlsFromDataReader(result.recordset || []);
                } catch (ex) {
                    throw new Error("Error in property accounting controls: " + ex.message);
                }
            }

            let lstPropertyOptions = {};
            if (getAllEntity) {
                const strSqlPropOpt = `Select 
                                sType,
                                hValue,
                                hProp
                            From 
                                PropOptions WITH (NOLOCK)
                            Where 
                                hProp in (${propertyKeys})
                            And 
                                upper(sType) in ('LEASETERMROUND','B30DAY','BPRORATERENT','BCHARGEMOVEIN','BCHARGEMOVEOUT','ROUNDPREVEOMDATE','MOVEINCHARGENEXTMONTHDATE','RENTCHGCODE','TAXONRENT','TAXCHGCODE','TAXRATE','MAXHOLDDAYS','MTMFEE','MTMPERCENT','MTMCHGCODE','EARLYTERMFEE','EARLYTERMFEETYPE','EARLYTERMCHGCODE','DDEPOSITINTEREST','DAYSNOTICE',
                                                     'HPAYABLECASHACCT','HRECEIPTCASHACCT','HSECDEPCASHACCT','HPAYABLEAPACCT','TRANPERBATCH','RESPERUNIT','APPPERUNIT','MAKEREADY','NSFCHECKS','LEASERENEWALTYPE','LEASETERMMONTHS','POTAXACCT','POTAXPCT','LEASETERMMINIMUM','CONCCHGCODE','EARLYTERMFEE','NSFBANKFEE','NSFBANKFEEACCT','NSFFEE','NSFCHGCODE','NSFRENEWALRESET','LATERUNNIGHTLY','BLATEIGNORERECEIPTDATE','ILATEFLOATDAYS','SLATEFEEUSEFLAG','HLATEFEECODE','LATEGRACEDAYS','ILATEGRACEDAY2','ILATEMAXDAYS','DLATEMINDUEAMT','ILATETYPE2','DLATEPERCENT2','ILATETYPEMAX','DLATEMAXPERCENT')`;

                try {
                    result = await pool.request().query(strSqlPropOpt);
                    lstPropertyOptions = this.assignPropertyOptionsFromDataReader(result.recordset || []);
                } catch (ex) {
                    throw new Error("Error in property options: " + ex.message);
                }
            }

            let contactsList = {};
            if (getAllEntity) {
                const strSqlContacts = `SELECT x.hMy AS remotePrimaryKey,
                           CASE x.bPrimary
                           WHEN 1 THEN 1
                           ELSE NULL
                           END AS contactType,
                           x.hRecord As propRemotePrimaryKey,
                           c.sLastName AS nameLast,
                           c.sFirstName + ' ' + c.sLastName AS nameFull,
                           c.sFirstName AS nameFirst,
                           c.sTitle AS title,
                           c.sPhoneNum0 AS phoneNumber1,
                           c.sPhoneNum1 AS phoneNumber2,
                           c.sPhoneNum2 AS phoneNumber3,
                           c.sPhoneNum3 AS phoneNumber4,
                           c.sPhoneNum4 AS phoneNumber5,
                           c.sPhoneNum5 AS phoneNumber6,
                           c.sPhoneNum6 AS phoneNumber7,
                           c.sPhoneNum7 AS phoneNumber8,
                           c.sPhoneNum8 AS phoneNumber9,
                           c.sPhoneNum9 AS phoneNumber10,
                           c.sEmail AS emailAddress,
                           c.sAddr1 AS streetLine1,
                           c.sAddr2 AS streetLine2,
                           c.sAddr3 AS streetLine3,
                           c.sAddr4 AS streetLine4,
                           c.sCity AS city,
                           c.sState AS state,
                           c.sZipCode AS zipCode
                      FROM ContactXref x WITH (NOLOCK), Contact c WITH (NOLOCK)
                     WHERE x.iType = 3
                       AND x.hRecord IN (${propertyKeys}) 
                       AND x.hContact = c.hmy
                     UNION
                    SELECT hMy AS remotePrimaryKey,
                           CASE iType
                           WHEN 1 THEN 4
                           WHEN 3 THEN 2
                           ELSE NULL
                           END AS contactType,
                           hProp As propRemotePrimaryKey,
                           NULL AS nameLast,
                           sContact AS nameFull,
                           NULL AS nameFirst,
                           NULL AS title,
                           sPhoneNum0 AS phoneNumber1,
                           sPhoneNum1 AS phoneNumber2,
                           sPhoneNum2 AS phoneNumber3,
                           sPhoneNum3 AS phoneNumber4,
                           NULL AS phoneNumber5,
                           NULL AS phoneNumber6,
                           NULL AS phoneNumber7,
                           NULL AS phoneNumber8,
                           NULL AS phoneNumber9,
                           NULL AS phoneNumber10,
                           NULL AS emailAddress,
                           sAddr1 AS streetLine1,
                           sAddr2 AS streetLine2,
                           NULL AS streetLine3,
                           NULL AS streetLine4,
                           sCity AS city,
                           sState AS state,
                           sZipCode AS zipCode
                       FROM Prop_Address WITH (NOLOCK)
                      WHERE hProp IN (${propertyKeys}) 
                       AND (sContact <> ''
                              OR sPhoneNum0 <> ''
                              OR sAddr1 <> ''
                              OR sCity <> '' )
                     ORDER BY contactType, nameLast`;

                result = await pool.request().query(strSqlContacts);
                contactsList = this.assignContactsFromDataReader(result.recordset || []);
            }

            let unitTypesList = {};
            if (getAllEntity) {
                const strMarketingLabel = await this.assignUnitLabelsFromDataReader(dbConnectionDetails);
                
                let strSqlUnitTypes = `SELECT DISTINCT ut.hMy AS remotePrimaryKey,
                           u.hProperty As propRemotePrimaryKey,
                           1 AS unitStatusType,
                           CASE 
                           WHEN sDesc IS NULL OR sDesc = '' THEN ut.sCode
                           ELSE sDesc
                           END AS name,
                           ut.sCode AS lookupCode,                           
                           ut.sDesc AS description,
                           ut.sRent AS minRent,
                           ut.sRent AS maxRent,
                           ut.sDeposit AS minDeposit,
                           ut.sDeposit AS maxDeposit,
                           ut.dSqFt AS minSquareFeet,
                           ut.dSqFt AS maxSquareFeet,
                           ut.dSqFt AS avgSquareFeet, `;

                if (strMarketingLabel) {
                    strSqlUnitTypes += `ut.${strMarketingLabel} AS marketingDescription, `;
                } else {
                    strSqlUnitTypes += `'' AS marketingDescription, `;
                }
                
                const strUnitTypeFieldSql = `SELECT count(*) AS columnExists FROM SYSOBJECTS
                                            INNER JOIN SYSCOLUMNS ON SYSOBJECTS.ID = SYSCOLUMNS.ID 
                                            WHERE SYSOBJECTS.NAME = 'unitType' AND SYSCOLUMNS.NAME IN ('IBeds', 'IBaths')`;
                
                const fieldCheckResult = await pool.request().query(strUnitTypeFieldSql);
                const hasBedsAndBaths = fieldCheckResult.recordset && fieldCheckResult.recordset.length > 0 && 
                                       parseInt(fieldCheckResult.recordset[0].columnExists) > 1;
                
                if (hasBedsAndBaths) {
                    strSqlUnitTypes += `ut.IBEDS AS bedrooms, ut.IBATHS AS bathrooms, `;
                } else {
                    strSqlUnitTypes += `'' AS bedrooms, '' AS bathrooms, `;
                }
                
                strSqlUnitTypes += `'Category: ' + ut.sField0 + '<br>' +
                           'Type: ' + ut.sField1 + '<br>' +
                           'Features: ' + ut.sField2 + '<br>' +
                           'Options: ' + ut.sField3 + '<br>' AS notes
                    FROM UnitType ut WITH (NOLOCK), Unit u WITH (NOLOCK)
                    WHERE 
                        ut.hMy = u.hUnitType AND 
                        (ISNULL(u.Exclude, 0) = 0 OR (upper(u.sCode) LIKE '%WAIT%' )) AND
                        u.hProperty IN ( ${propertyKeys} )`;

                result = await pool.request().query(strSqlUnitTypes);
                unitTypesList = this.assignUnitTypesFromDataReaderService(result.recordset || []);
            }

            if (getAllEntity && Object.keys(unitTypesList).length > 0) {
                const unitTypeKeys = [];
                let count = 0;
                let listCount = 0;

                for (const key in unitTypesList) {
                    const tempList = unitTypesList[key];
                    for (const uType of tempList) {
                        if (count === 0 || count === 999) {
                            unitTypeKeys[listCount] = '';
                            count = 0;
                            listCount++;
                        }
                        unitTypeKeys[listCount - (listCount > 0 ? 0 : 0)] += (unitTypeKeys[listCount - (listCount > 0 ? 0 : 0)] ? ',' : '') + uType.remotePrimaryKey;
                        count++;
                    }
                }

                for (let j = 0; j < unitTypeKeys.length; j++) {
                    const strSqlAppFees = `SELECT
                                ud.hMy AS remotePrimaryKey,
                                ud.hUnitType AS unitTypeRemotePrimaryKey,
                                ud.hChgCode AS chargeCodeRemotePrimaryKey,
                                (Select sCode from ChargTyp with (nolock) where hmy = ud.hChgCode) AS chargeCodeCode,
                                (Select sName from ChargTyp with (nolock) where hmy = ud.hChgCode) AS chargeCodeName,
                                ud.hAcct AS accountRemotePrimaryKey,
                                (Select sCode from Acct with (nolock) where hmy = ud.hAcct) AS accountCode,
                                (Select sDesc from Acct with (nolock) where hmy = ud.hAcct) AS accountDescription,
                                ud.sRemarks AS description,
                                ud.dAmount AS amount,
                                (ud.bTax * -1) AS isTaxable,
                                (ud.bRecur * -1) AS isRecurring,
                                (ud.bRequired * -1) AS isRequired,
                                (ud.bModify * -1) AS isModifiable
                            FROM UnitDet ud WITH (NOLOCK) 
                            WHERE ud.hUnitType IN (${unitTypeKeys[j]}) 
                            AND ud.bMoveIn = -2
                            AND ud.hChgCode > 0`;

                    try {
                        result = await pool.request().query(strSqlAppFees);
                        unitTypesList = this.assignApplicationFeesFromDataReader(result.recordset || [], unitTypesList);
                    } catch (error) {
                        logError("Error in getApplicationFees: " + error.message);
                    }
                }
            }

            let leadSourcesList = {};
            if (getAllEntity) {
                const usedLeadSourceList = await this.getUsedLeadSources(propertyKeys, dbConnectionDetails);
                
                const strSqlLeadSources = `SELECT DISTINCT
                            REPLACE(LTRIM(RTRIM(sSource)),' ','_')  AS remotePrimaryKey,
                            hProp As propRemotePrimaryKey, 
                            sSource AS sourceName,
                            sSource AS description,
                            dtInactive AS dtInactive,
                            CASE WHEN dtInactive <= GETDATE() THEN 0
                                WHEN dtInactive > GETDATE() THEN 1
                                ELSE 1
                            END AS IsPublish 
                      FROM SourceNames WITH (NOLOCK) 
                      WHERE hProp IN ( ${propertyKeys} ) 
                            AND sSource IS NOT NULL
                     UNION
                     SELECT DISTINCT
                            REPLACE(LTRIM(RTRIM(p.sSource)),' ','_')  AS remotePrimaryKey,
                            p.hProperty AS propRemotePrimaryKey,
                            p.sSource AS sourceName,
                            p.sSource AS description,
                            NULL AS dtInactive,
                            1 AS IsPublish
                        FROM
                            tenant t WITH (NOLOCK)
                            LEFT OUTER JOIN prospect p WITH (NOLOCK) ON P.hTenant = T.HMYPERSON AND p.hProperty=t.hProperty 
                        WHERE
                            p.hProperty IN ( ${propertyKeys} )
                            AND LTRIM(RTRIM(p.sSource)) IS NOT NULL AND LTRIM(RTRIM(p.sSource)) <> ''`;

                result = await pool.request().query(strSqlLeadSources);
                leadSourcesList = this.assignLeadSourcesFromDataReader(result.recordset || [], usedLeadSourceList);
            }

            let buildingsList = {};
            if (getAllEntity) {
                const strSqlBuildings = `SELECT hMy AS remotePrimaryKey,
                           NULL AS buildingType,
                           hProp AS propRemotePrimaryKey,
                           sBldgId AS buildingName,
                           sBldgId + ', ' + sAddr1 + '<br>NOTES:<br>' + sNotes AS description,
                           NULL AS numberOfUnits,
                           dSQFT AS totalSquareFeet
                      FROM BUILDING WITH (NOLOCK) 
                     WHERE hProp IN (${propertyKeys})`;

                result = await pool.request().query(strSqlBuildings);
                buildingsList = this.assignBuildingsFromDataReader(result.recordset || []);
            }

            let leaseTermsList = {};
            if (getAllEntity) {
                const strSqlLeaseTerms = `SELECT DISTINCT
                            iLeaseTerm as name,
                            hProperty as propertyRemotePrimaryKey
                        FROM
                            prospect WITH (NOLOCK)
                        WHERE
                            hProperty IN (${propertyKeys})
                         UNION 
                        SELECT DISTINCT
                            iLeaseTerm as name,
                            hProperty as propertyRemotePrimaryKey
                        FROM
                            TENANT WITH (NOLOCK)
                        WHERE
                            hProperty IN (${propertyKeys})`;

                result = await pool.request().query(strSqlLeaseTerms);
                leaseTermsList = this.assignLeaseTermsFromDataReader(result.recordset || []);
            }

            let leasingAgentsList = {};
            if (getAllEntity) {
                const strSqlLeasingAgents = `SELECT sname AS remotePrimaryKey,
                           hProp AS propRemotePrimaryKey,
                           sname AS agentName,
                           null AS dtInactive
                      FROM AGENTNAMES WITH (NOLOCK) 
                     WHERE hProp IN (${propertyKeys})
                     UNION	
                       SELECT Distinct sAgent AS remotePrimaryKey,
                           hProperty AS propRemotePrimaryKey,
                           sAgent AS agentName,
                           null AS dtInactive
                      FROM prospect WITH (NOLOCK) 
                     WHERE hProperty IN (${propertyKeys}) and sAgent is not null`;

                result = await pool.request().query(strSqlLeasingAgents);
                leasingAgentsList = this.assignAgentNamesFromDataReader(result.recordset || []);
            }

            let resultCodesList = {};
            if (getAllEntity) {
                const strSqlResultCodes = `SELECT  
                            hmy As remotePrimaryKey,
                            hProperty AS propRemotePrimaryKey,
                            sReason As name,
                            bContactResult AS isContactResult,
                            bCancelApplication AS isCancelReason,
                            bDeny AS isDenyReason
                        FROM Cancel_Reasons WITH (NOLOCK) 
                        WHERE sReason IS NOT NULL AND dtInactive IS NULL AND hProperty IN (${propertyKeys})`;

                result = await pool.request().query(strSqlResultCodes);
                resultCodesList = this.assignResultCodesFromDataReader(result.recordset || []);
            }

            let amentiesList = {};
            if (getAllEntity && pullAmenities) {
                const strSqlAmenities = `SELECT hmy AS remotePrimaryKey, 
                            scode,
                            hcode AS propRemotePrimaryKey,
                            sname AS amenityName, 
                            samenity AS description,
                            cprior as priorAmount, 
                            ccurrent as currentAmount,
                            cnew as proposedAmount
                        FROM
                            PROPBUT_AMENITY WITH (NOLOCK)
                        WHERE hcode IN (${propertyKeys}) ORDER BY scode`;

                result = await pool.request().query(strSqlAmenities);
                amentiesList = this.assignAmentiesListFromDataReader(result.recordset || []);
            }

            let floorList = {};
            if (getAllEntity) {
                const strSqlFloors = `SELECT 
                            hmy AS remotePrimaryKey, 
                            iLevel AS floorLevel,
                            sCode AS lookupCode,
                            CASE 
                                WHEN sDesc IS NULL OR sDesc = '' THEN sCode
                                ELSE sDesc
                            END AS description,
                            hBldg AS buildingRemotePrimaryKey,
                            hProp AS propertyRemotePrimaryKey
                         FROM Floors WITH (NOLOCK)
                         WHERE hProp IN (${propertyKeys}) ORDER BY hProp`;

                result = await pool.request().query(strSqlFloors);
                floorList = this.assignFloorListFromDataReader(result.recordset || []);
            }

            let contactTypeList = {};
            if (getAllEntity) {
                const strSqlContactTypes = `SELECT 
                              hmy AS remotePrimaryKey,
                              hproperty AS propertyRemotePrimaryKey,
                              sContact AS name  
                        FROM 
                              contact_Types WITH (NOLOCK) 
                        WHERE 
                              hProperty IN (${propertyKeys}) AND 
                              (GETDATE() < dtInactive OR dtInactive IS NULL)`;

                result = await pool.request().query(strSqlContactTypes);
                contactTypeList = this.assignContactTypesFromDataReader(result.recordset || []);
            }

            let petList = {};
            if (getAllEntity) {
                const strSqlPets = `SELECT 
                            DISTINCT sPetType AS code,
                            sPetType AS name,
                            hproperty AS propertyRemotePrimaryKey
                        FROM Person_Pet TH WITH (NOLOCK), TENANT T WITH (NOLOCK) 
                        WHERE TH.hMyPerson = T.HMYPERSON
                        AND hproperty IN (${propertyKeys})`;

                try {
                    result = await pool.request().query(strSqlPets);
                    petList = this.assignPetListFromDataReader(result.recordset || []);
                } catch (error) {
                    logError("Error in getPets: " + error.message);
                }
            }

            let moveOutReasonList = [];
            if (getAllEntity) {
                const strSqlMoveOut = `Select 
                           element AS remotePrimaryKey, 
                           text AS name 
                      From label 
                      Where type = 'PMLABEL' 
                            And subtype = 'REASON FOR MOVEOUT' 
                      Order by element`;

                result = await pool.request().query(strSqlMoveOut);
                moveOutReasonList = this.assignMoveOutReasonListFromDataReader(result.recordset || []);
            }

            for (let i = 0; i < objResult.companyProperties.length; i++) {
                const remotePrimaryKey = objResult.companyProperties[i].remotePrimaryKey;

                for (const prop of lstAccountingCtrl) {
                    if (prop.remotePrimaryKey === remotePrimaryKey) {
                        objResult.companyProperties[i].arPostMonth = prop.arPostMonth;
                        objResult.companyProperties[i].apPostMonth = prop.apPostMonth;
                        objResult.companyProperties[i].journalPostMonth = prop.journalPostMonth;
                        objResult.companyProperties[i].Funding = prop.Funding;
                        break;
                    }
                }

                objResult.companyProperties[i].contacts = (contactsList[remotePrimaryKey] || []).map(c => ({contact: c}));
                objResult.companyProperties[i].leadSources = (leadSourcesList[remotePrimaryKey] || []).map(ls => ({leadSource: ls}));
                objResult.companyProperties[i].buildings = (buildingsList[remotePrimaryKey] || []).map(b => ({building: b}));
                objResult.companyProperties[i].leasingAgents = (leasingAgentsList[remotePrimaryKey] || []).map(la => ({leasingAgent: la}));
                objResult.companyProperties[i].resultCodes = (resultCodesList[remotePrimaryKey] || []).map(rc => ({resultCode: rc}));
                
                const unitTypes = (unitTypesList[remotePrimaryKey] || []).map(ut => {
                    if (ut.applicationFees && ut.applicationFees.length > 0) {
                        ut.applicationFees = ut.applicationFees.map(fee => ({applicationFee: fee}));
                    }
                    return {unitType: ut};
                });
                objResult.companyProperties[i].unitTypes = unitTypes;
                objResult.companyProperties[i].leaseTerms = (leaseTermsList[remotePrimaryKey] || []).map(lt => ({leaseTerm: lt}));
                objResult.companyProperties[i].amenities = (amentiesList[remotePrimaryKey] || []).map(a => ({amenity: a}));
                objResult.companyProperties[i].floors = (floorList[remotePrimaryKey] || []).map(f => ({floorInfo: f}));
                objResult.companyProperties[i].contactTypes = (contactTypeList[remotePrimaryKey] || []).map(ct => ({contactType: ct}));
                objResult.companyProperties[i].pets = (petList[remotePrimaryKey] || []).map(p => ({pet: p}));
                objResult.companyProperties[i].reasonForLeavings = moveOutReasonList.map(r => ({reasonForLeaving: r}));

                const getOptionValue = (optionName) => {
                    return lstPropertyOptions[`${optionName}~..~${remotePrimaryKey}`];
                };

                objResult.companyProperties[i].roundingLeaseTerm = getOptionValue('LEASETERMROUND') || '';
                objResult.companyProperties[i].is30DayMonth = getOptionValue('B30DAY') === '1.0000';
                objResult.companyProperties[i].isChargeMoveInDay = getOptionValue('BCHARGEMOVEIN') === 'Yes';
                objResult.companyProperties[i].isChargeMoveOutDay = getOptionValue('BCHARGEMOVEOUT') === 'Yes';
                objResult.companyProperties[i].isProrateRent = getOptionValue('BPRORATERENT') === 'Yes';
                objResult.companyProperties[i].roundtoPrevEOMifDateOn = getOptionValue('ROUNDPREVEOMDATE') || '';
                objResult.companyProperties[i].moveInChargeNextMonthDate = getOptionValue('MOVEINCHARGENEXTMONTHDATE') || '';
                objResult.companyProperties[i].maxUnitHoldDays = getOptionValue('MAXHOLDDAYS') || '';

                let rentChgCode = getOptionValue('RENTCHGCODE') || '';
                if (rentChgCode.includes('.')) rentChgCode = rentChgCode.substring(0, rentChgCode.indexOf('.'));
                objResult.companyProperties[i].rentChargeCode = rentChgCode === '0' ? '' : rentChgCode;

                objResult.companyProperties[i].isSalesTax = getOptionValue('TAXONRENT') === 'Yes';

                const taxOnRent = lstPropertyOptions[`TAXONRENT~..~${remotePrimaryKey}`];
                if (taxOnRent === 'Yes') {
                    let taxChgCode = getOptionValue('TAXCHGCODE') || '';
                    if (taxChgCode.includes('.')) taxChgCode = taxChgCode.substring(0, taxChgCode.indexOf('.'));
                    objResult.companyProperties[i].saleTaxChargeCode = taxChgCode;
                    objResult.companyProperties[i].salesTaxRemotePrimaryKey = remotePrimaryKey + '~..~' + taxChgCode;
                    objResult.companyProperties[i].salesTaxChargeCodeName = 'TAXCHGCODE';
                    objResult.companyProperties[i].saleTaxRate = getOptionValue('TAXRATE') || '0';
                } else {
                    objResult.companyProperties[i].saleTaxChargeCode = '';
                    objResult.companyProperties[i].salesTaxRemotePrimaryKey = '';
                    objResult.companyProperties[i].salesTaxChargeCodeName = '';
                    objResult.companyProperties[i].saleTaxRate = '0';
                }

                objResult.companyProperties[i].taxName = '';
                objResult.companyProperties[i].mtmFlatFee = getOptionValue('MTMFEE') || '';
                objResult.companyProperties[i].mtmRentPercentage = getOptionValue('MTMPERCENT') || '';

                let mtmChgCode = getOptionValue('MTMCHGCODE') || '';
                if (mtmChgCode.includes('.')) mtmChgCode = mtmChgCode.substring(0, mtmChgCode.indexOf('.'));
                objResult.companyProperties[i].mtmChargeCodeRemotePrimaryKey = mtmChgCode === '0' ? '' : mtmChgCode;

                objResult.companyProperties[i].earlyTermFee = getOptionValue('EARLYTERMFEE') || '';

                let earlyTermFeeType = getOptionValue('EARLYTERMFEETYPE') || '';
                if (earlyTermFeeType) {
                    if (earlyTermFeeType.includes('.')) {
                        earlyTermFeeType = earlyTermFeeType.substring(0, earlyTermFeeType.indexOf('.'));
                    }
                    objResult.companyProperties[i].earlyTermFeeType = earlyTermFeeType === '1' ? 'rentPercentage' : 'flatFee';
                }

                let earlyTermChgCode = getOptionValue('EARLYTERMCHGCODE') || '';
                if (earlyTermChgCode.includes('.')) earlyTermChgCode = earlyTermChgCode.substring(0, earlyTermChgCode.indexOf('.'));
                objResult.companyProperties[i].earlyTermChargeCodeRemotePrimaryKey = earlyTermChgCode === '0' ? '' : earlyTermChgCode;

                objResult.companyProperties[i].percentInterestOnDeposit = getOptionValue('DDEPOSITINTEREST') || '';
                objResult.companyProperties[i].minimumDaysNotice = getOptionValue('DAYSNOTICE') || '';
                objResult.companyProperties[i].payableCashAcct = getOptionValue('HPAYABLECASHACCT') || '';
                objResult.companyProperties[i].receiptCashAcct = getOptionValue('HRECEIPTCASHACCT') || '';
                objResult.companyProperties[i].secDepCashAcct = getOptionValue('HSECDEPCASHACCT') || '';
                objResult.companyProperties[i].payableAPAcct = getOptionValue('HPAYABLEAPACCT') || '';
                objResult.companyProperties[i].maxTranPerBatch = getOptionValue('TRANPERBATCH') || '';
                objResult.companyProperties[i].resPerUnit = getOptionValue('RESPERUNIT') === 'Yes';
                objResult.companyProperties[i].appPerUnit = getOptionValue('APPPERUNIT') === 'Yes';
                objResult.companyProperties[i].makeReady = getOptionValue('MAKEREADY') || '';
                objResult.companyProperties[i].nsfChecks = getOptionValue('NSFCHECKS') || '';
                
                const leaseRenewalType = getOptionValue('LEASERENEWALTYPE');
                objResult.companyProperties[i].leaseRenewalType = leaseRenewalType === '1' ? 'Proposal/Approved' : 'Basic';

                objResult.companyProperties[i].leaseTermMonths = getOptionValue('LEASETERMMONTHS') || '';
                objResult.companyProperties[i].poTaxAcct = getOptionValue('POTAXACCT') || '';
                objResult.companyProperties[i].poTaxPct = getOptionValue('POTAXPCT') || '';
                objResult.companyProperties[i].leaseTermMinimum = getOptionValue('LEASETERMMINIMUM') || '';
                objResult.companyProperties[i].concChgCode = getOptionValue('CONCCHGCODE') || '';
                objResult.companyProperties[i].nsfBankFee = getOptionValue('NSFBANKFEE') || '';

                let nsfBankFeeAcct = getOptionValue('NSFBANKFEEACCT') || '';
                if (nsfBankFeeAcct.includes('.')) nsfBankFeeAcct = nsfBankFeeAcct.substring(0, nsfBankFeeAcct.indexOf('.'));
                objResult.companyProperties[i].nsfBankFeeAcct = nsfBankFeeAcct === '0' ? '' : nsfBankFeeAcct;

                objResult.companyProperties[i].nsfTenantFee = getOptionValue('NSFFEE') || '';

                let nsfChgCode = getOptionValue('NSFCHGCODE') || '';
                if (nsfChgCode.includes('.')) nsfChgCode = nsfChgCode.substring(0, nsfChgCode.indexOf('.'));
                objResult.companyProperties[i].nsfChgCode = nsfChgCode === '0' ? '' : nsfChgCode;

                objResult.companyProperties[i].nsfRenewalReset = getOptionValue('NSFRENEWALRESET') === 'Yes';
                objResult.companyProperties[i].lateRunNightly = getOptionValue('LATERUNNIGHTLY') === 'Yes';
                objResult.companyProperties[i].lateIgnoreReceiptDate = getOptionValue('BLATEIGNORERECEIPTDATE') === 'Yes';
                objResult.companyProperties[i].lateFloatDays = getOptionValue('ILATEFLOATDAYS') || '';

                let lateFeeCode = getOptionValue('HLATEFEECODE') || '';
                if (lateFeeCode.includes('.')) lateFeeCode = lateFeeCode.substring(0, lateFeeCode.indexOf('.'));
                objResult.companyProperties[i].lateFeeCode = lateFeeCode === '0' ? '' : lateFeeCode;

                objResult.companyProperties[i].gracePeriod = getOptionValue('LATEGRACEDAYS') || '';
                objResult.companyProperties[i].lateGraceDay2 = getOptionValue('ILATEGRACEDAY2') || '';
                objResult.companyProperties[i].lateMaxDays = getOptionValue('ILATEMAXDAYS') || '';
                objResult.companyProperties[i].lateMinDueAmt = getOptionValue('DLATEMINDUEAMT') || '';
                objResult.companyProperties[i].lateType2 = getOptionValue('ILATETYPE2') || '';
                objResult.companyProperties[i].latePercent2 = getOptionValue('DLATEPERCENT2') || '';
                objResult.companyProperties[i].lateTypeMax = getOptionValue('ILATETYPEMAX') || '';
                objResult.companyProperties[i].lateMaxPercent = getOptionValue('DLATEMAXPERCENT') || '';
            }

            objResult.resultInfo.successful = true;
            return objResult;

        } catch (error) {
            console.error("Error in getPropertyInfo:", error.message);
            logError('Error in getPropertyInfo: ' + error.message);
            throw error;
        }
    }

    static assignAccountingControlsFromDataReader(rows) {
        const companyProperties = [];
        
        rows.forEach(row => {
            const newProp = {
                remotePrimaryKey: row.hprop ? row.hprop.toString() : '',
                arPostMonth: row.arPostMonth ? formatDate(row.arPostMonth) : '',
                apPostMonth: row.apPostMonth ? formatDate(row.apPostMonth) : '',
                journalPostMonth: row.journalPostMonth ? formatDate(row.journalPostMonth) : '',
                Funding: row.Funding ? (parseFloat(row.Funding) === 0.0000 ? "Native" : "InterCo") : "Native"
            };
            companyProperties.push(newProp);
        });

        return companyProperties;
    }

    static assignPropertyOptionsFromDataReader(rows) {
        const propertyOptionList = {};
        
        rows.forEach(row => {
            if (row.sType && row.hValue != null && row.hProp) {
                const sType = row.sType.toString().toUpperCase();
                const sProp = row.hProp.toString();
                
                let value;
                if (sType === 'LEASETERMROUND') {
                    const numValue = parseFloat(row.hValue);
                    value = numValue === 1.0000 ? "EOM" : (numValue === 2.0000 ? "Prev EOM" : "None");
                } else if (['RENTCHGCODE', 'TAXCHGCODE', 'TAXRATE', 'ROUNDPREVEOMDATE', 'MOVEINCHARGENEXTMONTHDATE', 
                           'MAXHOLDDAYS', 'MTMFEE', 'MTMPERCENT', 'MTMCHGCODE', 'EARLYTERMFEE', 'EARLYTERMFEETYPE', 
                           'EARLYTERMCHGCODE', 'DDEPOSITINTEREST', 'DAYSNOTICE', 'HPAYABLECASHACCT', 'HRECEIPTCASHACCT', 
                           'HSECDEPCASHACCT', 'HPAYABLEAPACCT', 'TRANPERBATCH', 'LEASETERMMONTHS', 'POTAXACCT', 
                           'POTAXPCT', 'LEASETERMMINIMUM', 'CONCCHGCODE', 'NSFBANKFEE', 'NSFBANKFEEACCT', 'NSFFEE', 
                           'NSFCHGCODE', 'ILATEFLOATDAYS', 'SLATEFEEUSEFLAG', 'HLATEFEECODE', 'LATEGRACEDAYS', 
                           'ILATEGRACEDAY2', 'ILATEMAXDAYS', 'DLATEMINDUEAMT', 'ILATETYPE2', 'DLATEPERCENT2', 
                           'ILATETYPEMAX', 'DLATEMAXPERCENT'].includes(sType)) {
                    value = row.hValue.toString();
                } else {
                    const numValue = parseFloat(row.hValue);
                    value = numValue === 1.0000 ? "Yes" : "No";
                }

                if (!propertyOptionList[`${sType}~..~${sProp}`]) {
                    propertyOptionList[`${sType}~..~${sProp}`] = value;
                }
            }
        });

        return propertyOptionList;
    }

    static assignContactsFromDataReader(rows) {
        const contactsList = {};
        
        rows.forEach(row => {
            const newContact = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                nameLast: row.nameLast ? row.nameLast.toString() : '',
                nameFirst: row.nameFirst ? row.nameFirst.toString() : '',
                contactType: row.contactType ? row.contactType.toString() : '',
                phoneNumber: row.phoneNumber1 ? row.phoneNumber1.toString() : '',
                emailAddress: row.emailAddress ? row.emailAddress.toString() : '',
                streetLine1: row.streetLine1 ? row.streetLine1.toString() : '',
                streetLine2: row.streetLine2 ? row.streetLine2.toString() : '',
                streetLine3: row.streetLine3 ? row.streetLine3.toString() : '',
                streetLine4: row.streetLine4 ? row.streetLine4.toString() : '',
                city: row.city ? row.city.toString() : '',
                state: row.state ? row.state.toString() : '',
                zipCode: row.zipCode ? row.zipCode.toString() : ''
            };

            const propKey = row.propRemotePrimaryKey.toString();
            if (!contactsList[propKey]) {
                contactsList[propKey] = [];
            }
            contactsList[propKey].push(newContact);
        });

        return contactsList;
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

    static assignUnitTypesFromDataReaderService(rows) {
        const unitTypesList = {};
        
        rows.forEach(row => {
            const newUnittype = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                unitStatusType: row.unitStatusType ? row.unitStatusType.toString() : '',
                name: row.name ? row.name.toString() : '',
                lookupCode: row.lookupCode ? row.lookupCode.toString() : '',
                description: row.description ? row.description.toString() : '',
                minRent: row.minRent ? parseFloat(row.minRent) : 0,
                maxRent: row.maxRent ? parseFloat(row.maxRent) : 0,
                minDeposit: row.minDeposit ? parseFloat(row.minDeposit) : 0,
                maxDeposit: row.maxDeposit ? parseFloat(row.maxDeposit) : 0,
                minSquareFeet: row.minSquareFeet ? parseFloat(row.minSquareFeet) : 0,
                maxSquareFeet: row.maxSquareFeet ? parseFloat(row.maxSquareFeet) : 0,
                avgSquareFeet: row.avgSquareFeet ? parseFloat(row.avgSquareFeet) : 0,
                notes: row.notes ? row.notes.toString() : '',
                marketingDescription: row.marketingDescription ? row.marketingDescription.toString() : '',
                bedrooms: row.bedrooms ? row.bedrooms.toString() : '',
                bathrooms: row.bathrooms ? row.bathrooms.toString() : '',
                applicationFees: []
            };

            const propKey = row.propRemotePrimaryKey.toString();
            if (!unitTypesList[propKey]) {
                unitTypesList[propKey] = [];
            }
            unitTypesList[propKey].push(newUnittype);
        });

        return unitTypesList;
    }

    static assignApplicationFeesFromDataReader(rows, unitTypesList) {
        rows.forEach(row => {
            const newFee = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                chargeCodeRemotePrimaryKey: row.chargeCodeRemotePrimaryKey ? row.chargeCodeRemotePrimaryKey.toString() : '',
                chargeCodeCode: row.chargeCodeCode ? row.chargeCodeCode.toString() : '',
                chargeCodeName: row.chargeCodeName ? row.chargeCodeName.toString() : '',
                accountRemotePrimaryKey: row.accountRemotePrimaryKey ? row.accountRemotePrimaryKey.toString() : '',
                accountCode: row.accountCode ? row.accountCode.toString() : '',
                accountDescription: row.accountDescription ? row.accountDescription.toString() : '',
                description: row.description ? row.description.toString() : '',
                amount: row.amount ? parseFloat(row.amount) : 0,
                isTaxable: row.isTaxable ? row.isTaxable.toString() : '',
                isRecurring: row.isRecurring ? row.isRecurring.toString() : '',
                isRequired: row.isRequired ? row.isRequired.toString() : '',
                isModifiable: row.isModifiable ? row.isModifiable.toString() : ''
            };

            const unitTypeRemotePrimaryKey = row.unitTypeRemotePrimaryKey.toString();
            
            for (const key in unitTypesList) {
                const tempList = unitTypesList[key];
                for (const uType of tempList) {
                    if (uType.remotePrimaryKey === unitTypeRemotePrimaryKey) {
                        uType.applicationFees.push(newFee);
                    }
                }
            }
        });

        return unitTypesList;
    }

    static async getUsedLeadSources(propertyKeys, dbConnectionDetails) {
        try {
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            
            const strSql = `SELECT DISTINCT
                             CONVERT(varchar,p.hProperty)+'~..~'+REPLACE(LTRIM(RTRIM(p.sSource)),' ','_')  AS referenceSource
                        FROM
                            tenant t WITH (NOLOCK)
                            LEFT OUTER JOIN prospect p WITH (NOLOCK) ON P.hTenant = T.HMYPERSON and p.hProperty=t.hProperty 
                        WHERE
                            p.hProperty IN ( ${propertyKeys} ) 
                            AND LTRIM(RTRIM(p.sSource)) IS NOT NULL AND LTRIM(RTRIM(p.sSource)) <> ''
                            AND ISNULL(p.hParent,-1) = -1`;

            const usedLeadSources = {};

            const result = await pool.request().query(strSql);
            const recordset = result.recordset || [];
            
            recordset.forEach(row => {
                const leadSource = row.referenceSource ? row.referenceSource.toString() : '';
                if (leadSource) {
                    usedLeadSources[leadSource] = leadSource;
                }
            });

            return usedLeadSources;
        } catch (error) {
            console.error("Error in getUsedLeadSources:", error.message);
            logError("Error in getUsedLeadSources: " + error.message);
            return {};
        }
    }

    static assignLeadSourcesFromDataReader(rows, usedLeadSource) {
        const leadSourcesList = {};
        
        rows.forEach(row => {
            const propRemotePrimaryKey = row.propRemotePrimaryKey.toString();
            const remotePrimaryKey = row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '';

            const newLeadSource = {
                remotePrimaryKey: remotePrimaryKey,
                sourceName: row.sourceName ? row.sourceName.toString() : '',
                description: row.description ? row.description.toString() : '',
                inactiveDate: row.dtInactive ? formatDate(row.dtInactive) : '',
                IsPublish: row.IsPublish ? row.IsPublish.toString() : '0',
                isRequired: '0'
            };

            const usedKey = `${propRemotePrimaryKey}~..~${remotePrimaryKey}`;
            if (usedLeadSource[usedKey]) {
                newLeadSource.isRequired = "1";
            }

            if (!leadSourcesList[propRemotePrimaryKey]) {
                leadSourcesList[propRemotePrimaryKey] = [];
            }
            leadSourcesList[propRemotePrimaryKey].push(newLeadSource);
        });

        return leadSourcesList;
    }

    static assignBuildingsFromDataReader(rows) {
        const buildingsList = {};
        
        rows.forEach(row => {
            const newBuilding = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                buildingName: row.buildingName ? row.buildingName.toString() : '',
                numberOfUnits: row.numberOfUnits ? row.numberOfUnits.toString() : ''
            };

            const propKey = row.propRemotePrimaryKey.toString();
            if (!buildingsList[propKey]) {
                buildingsList[propKey] = [];
            }
            buildingsList[propKey].push(newBuilding);
        });

        return buildingsList;
    }

    static assignLeaseTermsFromDataReader(rows) {
        const leaseTermList = {};
        
        rows.forEach(row => {
            const objLeaseTerm = {
                name: row.name ? row.name.toString() : '',
                termMonth: row.name ? row.name.toString() : ''
            };

            const propKey = row.propertyRemotePrimaryKey.toString();
            if (!leaseTermList[propKey]) {
                leaseTermList[propKey] = [];
            }
            leaseTermList[propKey].push(objLeaseTerm);
        });

        return leaseTermList;
    }

    static assignAgentNamesFromDataReader(rows) {
        const leasingAgentsList = {};
        
        rows.forEach(row => {
            const newagentName = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                name: row.agentName ? row.agentName.toString() : '',
                inactiveDate: row.dtInactive ? formatDate(row.dtInactive) : ''
            };

            const propKey = row.propRemotePrimaryKey.toString();
            if (!leasingAgentsList[propKey]) {
                leasingAgentsList[propKey] = [];
            }
            leasingAgentsList[propKey].push(newagentName);
        });

        return leasingAgentsList;
    }

    static assignResultCodesFromDataReader(rows) {
        const resultCodesList = {};
        
        rows.forEach(row => {
            const newResultCode = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                name: row.name ? row.name.toString() : '',
                isContactResult: row.isContactResult ? Boolean(row.isContactResult) : false,
                isCancelReason: row.isCancelReason ? Boolean(row.isCancelReason) : false,
                isDenyReason: row.isDenyReason ? Boolean(row.isDenyReason) : false
            };

            const propKey = row.propRemotePrimaryKey.toString();
            if (!resultCodesList[propKey]) {
                resultCodesList[propKey] = [];
            }
            resultCodesList[propKey].push(newResultCode);
        });

        return resultCodesList;
    }

    static assignAmentiesListFromDataReader(rows) {
        const amenitiesList = {};
        
        rows.forEach(row => {
            const newAmenity = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                amenityName: row.amenityName ? row.amenityName.toString() : '',
                description: row.description ? row.description.toString() : '',
                currentAmount: row.currentAmount ? parseFloat(row.currentAmount) : 0,
                amenityCode: row.scode ? row.scode.toString() : ''
            };

            const propKey = row.propRemotePrimaryKey.toString().trim();
            if (!amenitiesList[propKey]) {
                amenitiesList[propKey] = [];
            }
            amenitiesList[propKey].push(newAmenity);
        });

        return amenitiesList;
    }

    static assignFloorListFromDataReader(rows) {
        const floorList = {};
        
        rows.forEach(row => {
            const floorInfo = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                floorLevel: row.floorLevel ? row.floorLevel.toString() : '',
                lookupCode: row.lookupCode ? row.lookupCode.toString() : '',
                description: row.description ? row.description.toString() : '',
                buildingRemotePrimaryKey: row.buildingRemotePrimaryKey ? row.buildingRemotePrimaryKey.toString() : '',
                propertyRemotePrimaryKey: row.propertyRemotePrimaryKey ? row.propertyRemotePrimaryKey.toString() : ''
            };

            const propKey = row.propertyRemotePrimaryKey.toString().trim();
            if (!floorList[propKey]) {
                floorList[propKey] = [];
            }
            floorList[propKey].push(floorInfo);
        });

        return floorList;
    }

    static assignContactTypesFromDataReader(rows) {
        const contactTypeList = {};
        
        rows.forEach(row => {
            const contactType = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                name: row.name ? row.name.toString() : ''
            };

            const propKey = row.propertyRemotePrimaryKey.toString().trim();
            if (!contactTypeList[propKey]) {
                contactTypeList[propKey] = [];
            }
            contactTypeList[propKey].push(contactType);
        });

        return contactTypeList;
    }

    static assignPetListFromDataReader(rows) {
        const petList = {};
        let nCount = 1;
        
        rows.forEach(row => {
            const propKey = row.propertyRemotePrimaryKey.toString().trim();
            
            const newPet = {
                remotePrimaryKey: `${propKey}~..~${nCount}`,
                name: row.name ? row.name.toString() : '',
                description: row.name ? row.name.toString() : '',
                code: row.code ? row.code.toString() : ''
            };

            if (!petList[propKey]) {
                petList[propKey] = [];
            }
            petList[propKey].push(newPet);
            nCount++;
        });

        return petList;
    }

    static assignMoveOutReasonListFromDataReader(rows) {
        const mReasons = [];
        
        rows.forEach(row => {
            const newReason = {
                remotePrimaryKey: row.remotePrimaryKey ? row.remotePrimaryKey.toString() : '',
                name: row.name ? row.name.toString() : ''
            };
            mReasons.push(newReason);
        });

        return mReasons;
    }
}

module.exports = CGetPropertiesHandler;
