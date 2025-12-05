const PropertyWsdlItems = require("../../../controllers/External/Property/propertyDto");
const {logError, createYardiDatabaseConnection, formatDate} = require("../../../utils/common");

class CGetRentableItemsHandler {
    static async getRentableItemsService(propertyRemotePrimaryKey, dbConnectionDetails) {
        const startTime = Date.now();
        let objResult = new PropertyWsdlItems.getRentableItemsResult();

        try {
            if (!propertyRemotePrimaryKey || propertyRemotePrimaryKey.trim() === '') {
                throw new Error('PropertyRemotePrimaryKey cannot be null');
            }

            objResult = await this.getRentableItems(propertyRemotePrimaryKey, dbConnectionDetails);

            const endTime = Date.now();

            const getRentableItemsServiceResult = {
                resultInfo: {
                    successful: true,
                    TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
                    messages: ''
                },
                rentableItemsTypes: objResult.rentableItemsTypes || []
            };

            return { getRentableItemsServiceResult };

        } catch (error) {
            console.error("Error in getRentableItemsService:", error.message);
            logError("Error in getRentableItemsService: " + error.message);
            
            const endTime = Date.now();
            return {
                getRentableItemsServiceResult: {
                    resultInfo: {
                        successful: false,
                        TimeTakenInSecs: ((endTime - startTime) / 1000).toFixed(7),
                        messages: error.message
                    },
                    rentableItemsTypes: []
                }
            };
        }
    }

    static async getRentableItems(propertyRemotePrimaryKey, dbConnectionDetails) {
        try {
            const pool = await createYardiDatabaseConnection(dbConnectionDetails);
            const objResult = new PropertyWsdlItems.getRentableItemsResult();

            // Verify if the fields exist in the database
            const isProspectReservedFieldExists = await this.verifyColumnExists(pool, 'rentableItems', 'hProspectReserved');
            const isTenantReservedFieldExists = await this.verifyColumnExists(pool, 'rentableItems', 'hTenantReserved');
            const isReservedUntilFieldExists = await this.verifyColumnExists(pool, 'rentableItems', 'dtReservedUntil');

            // Build the main query
            let strSql = `SELECT rt.HMY AS rentableItemTypeRPKey,
                rt.HPROP AS propertyRemotePrimaryKey,
                rt.HCHARGECODE AS chargeCodeRemotePrimaryKey,
                rt.SCODE AS rentableItemType_lookupCode,
                rt.SDESC AS rentableItemType_Description,
                rt.CRENT AS rentableItemType_RentAmount,
                rt.dDeposit AS rentableItemType_DepositAmount,
                CASE
                WHEN rt.btax = -1 THEN '1'
                ELSE '0'
                END AS isTaxable,
                ri.HMY AS rentableItemRemotePrimaryKey,
                ri.HRENTABLEITEMTYPE AS rentableItemTypeRPK,
                ri.SCODE AS rentableItem_lookupCode,
                ri.SDESC AS rentableItem_Description,
                ri.HCURRENTCAMRULE AS leaseChargeId,
                ri.CRENT AS rentableItem_RentAmount,`;

            if (isReservedUntilFieldExists) {
                strSql += `       ri.dtReservedUntil AS reservedDate,`;
            } else {
                strSql += `       NULL AS reservedDate,`;
            }

            if (isProspectReservedFieldExists) {
                strSql += `       'P' + convert (varchar, ri.hProspectReserved) AS prospectRemotePrimaryKey,`;
            } else {
                strSql += `       NULL AS prospectRemotePrimaryKey,`;
            }

            if (!isTenantReservedFieldExists) {
                strSql += `  CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                    WHEN 0 THEN NULL
                    ELSE (SELECT hTenant FROM CAMRULE WITH (NOLOCK) WHERE hmy = ri.HCURRENTCAMRULE)
                END AS personRemotePrimaryKey,`;
            } else {
                strSql += `CASE ISNULL (ri.hTenantReserved, 0)
                    WHEN 0 THEN
                    CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                    WHEN 0 THEN NULL
                    ELSE (SELECT hTenant FROM CAMRULE WITH (NOLOCK) WHERE hmy = ri.HCURRENTCAMRULE)
                    END
                    ELSE ri.hTenantReserved
                    END AS personRemotePrimaryKey,`;
            }

            strSql += `CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                         WHEN 0 THEN NULL
                         ELSE (SELECT DtFrom FROM CAMRULE WITH (NOLOCK) WHERE hmy = ri.HCURRENTCAMRULE)
                    END AS startDate,
                    CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                         WHEN 0 THEN NULL
                         ELSE (SELECT DtTo FROM CAMRULE WITH (NOLOCK) WHERE hmy = ri.HCURRENTCAMRULE)
                    END AS EndDate,
                    CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                         WHEN 0 THEN NULL
                         ELSE (SELECT DtFrom FROM CAMRULE WITH (NOLOCK) WHERE hmy = ri.HCURRENTCAMRULE)
                    END AS chargeStartDate,
                    CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                         WHEN 0 THEN NULL
                         ELSE (SELECT DtTo FROM CAMRULE WITH (NOLOCK) WHERE hmy = ri.HCURRENTCAMRULE)
                    END AS chargeEndDate,
                    CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                         WHEN 0 THEN NULL
                         ELSE ri.HCURRENTCAMRULE
                    END AS ChargeRemotePrimaryKey,
                    CASE ISNULL (ri.HCURRENTCAMRULE, 0)
                         WHEN 0 THEN NULL
                         ELSE (SELECT ISNULL( DEstimated, 0) FROM CAMRULE WITH (NOLOCK) WHERE hmy = ri.HCURRENTCAMRULE)
                    END AS ChargeAmount   
                FROM
                    RENTABLEITEMSTYPE rt WITH (NOLOCK)
                    LEFT OUTER JOIN RENTABLEITEMS ri WITH (NOLOCK) ON  rt.hmy =ri.hrentableitemType
                WHERE
                     rt.hprop= '${propertyRemotePrimaryKey}'`;

            const result = await pool.request().query(strSql);
            objResult.assignRentableItemTypeFromDataReaderService(result.recordset || []);

            // Generate RentableItemType array for selections
            if (objResult.rentableItemsTypes.length > 0) {
                let strRentableItemTypeRPkeys = '';
                
                for (let intCounter = 0; intCounter < objResult.rentableItemsTypes.length; intCounter++) {
                    strRentableItemTypeRPkeys += ",'" + objResult.rentableItemsTypes[intCounter].remotePrimaryKey + "'";
                }

                if (strRentableItemTypeRPkeys) {
                    // Remove first comma
                    strRentableItemTypeRPkeys = strRentableItemTypeRPkeys.substring(1);

                    // Build selection query
                    let strSqlQuery = '';

                    // For Current Resident
                    strSqlQuery = `                          
                        SELECT  RI.HRENTABLEITEMTYPE AS rentableItemTypeRPKey,
                            'P' + convert (varchar, PR.HMY)  AS prospectRemotePrimaryKey,
                            CI.HTENANT AS personRemotePrimaryKey,
                            CI.DTFROM  AS reservedDate,
                            COUNT(*) AS rentableItemTypeQuantity 
                        FROM 
                            RENTABLEITEMS RI WITH (NOLOCK) 
                            INNER JOIN CAMRULE CI WITH (NOLOCK) on RI.HCURRENTCAMRULE = CI.HMY 
                            LEFT OUTER JOIN TENANT T WITH (NOLOCK) ON T.HMYPERSON =CI.HTENANT   
                            LEFT OUTER JOIN PROSPECT PR WITH (NOLOCK) ON CI.HTENANT = PR.HTENANT 
                        WHERE  RI.HPROP = '${propertyRemotePrimaryKey}'  AND RI.HRENTABLEITEMTYPE  IN (${strRentableItemTypeRPkeys}) AND (RI.HCURRENTCAMRULE IS NOT NULL AND RI.HCURRENTCAMRULE <> 0) AND T.ISTATUS NOT IN (2,8) 
                        GROUP BY 
                            RI.HRENTABLEITEMTYPE,PR.HMY, CI.HTENANT,CI.DTFROM  `;

                    // For prospect, applicant
                    strSqlQuery += `   
                        UNION ALL
                            SELECT PC.HRENTSCHEDULE AS rentableItemTypeRPKey,
                                'P' + convert (varchar, PC.HPROSPECT) AS prospectRemotePrimaryKey, `;

                    if (isProspectReservedFieldExists) {
                        strSqlQuery += `
                                (
                                    SELECT TOP 1 HTENANTRESERVED FROM RENTABLEITEMS WITH (NOLOCK) WHERE HPROSPECTRESERVED = PC.HPROSPECT ) AS personRemotePrimaryKey,`;
                    } else {
                        strSqlQuery += ` 
                                PR.HTENANT AS personRemotePrimaryKey,`;
                    }

                    strSqlQuery += ` 
                                pr.DTPREFMOVEIN AS reservedDate, 
                                SUM(PC.DQUAN) AS rentableItemTypeQuantity 
                            FROM PROSPECT_CHARGE PC WITH (NOLOCK)
                                LEFT OUTER JOIN PROSPECT PR WITH (NOLOCK) 
                                ON  PC.HPROSPECT = PR.HMY 
                            WHERE PC.ITYPE=1 AND PC.HRENTSCHEDULE <> 0 AND 
                                PR.HPROPERTY ='${propertyRemotePrimaryKey}' and PC.HRENTSCHEDULE in (${strRentableItemTypeRPkeys}) AND UPPER(PR.sstatus) in ('APPROVED','PROSPECT','APPLIED') `;

                    if (isProspectReservedFieldExists) {
                        strSqlQuery += ` 
                                GROUP BY PC.HRENTSCHEDULE ,PC.HPROSPECT,pr.DTPREFMOVEIN  `;
                    } else {
                        strSqlQuery += ` 
                            GROUP BY PC.HRENTSCHEDULE ,PC.HPROSPECT,PR.HTENANT,PR.DTPREFMOVEIN `;
                    }

                    // For resident waitlist and future
                    strSqlQuery += `   
                            UNION ALL
                                SELECT RE.rentableItemTypeRPKey,
                                       RE.prospectRemotePrimaryKey,
                                       RE. personRemotePrimaryKey,
                                       RE.reservedDate,
                                       SUM(RE.rentableItemTypeQuantity)  as rentableItemTypeQuantity
                                 FROM 
                                 (
                                    SELECT PC.HRENTSCHEDULE AS rentableItemTypeRPKey, `;

                    if (isProspectReservedFieldExists) {
                        if (isReservedUntilFieldExists) {
                            strSqlQuery += `    (SELECT TOP 1 DTRESERVEDUNTIL FROM RENTABLEITEMS WITH (NOLOCK) WHERE HPROSPECTRESERVED = PC.HPROSPECT ) AS reservedDate, `;
                        } else {
                            strSqlQuery += `         NULL AS reservedDate ,`;
                        }
                    } else {
                        strSqlQuery += ` 
                                PR.DTPREFMOVEIN AS reservedDate, `;
                    }

                    strSqlQuery += ` 
                                    'P' + convert (varchar, PC.HPROSPECT) AS prospectRemotePrimaryKey,
                                    PR.HTENANT AS personRemotePrimaryKey,
                                    SUM(PC.DQUAN) AS rentableItemTypeQuantity 
                              FROM  PROSPECT_CHARGE PC WITH (NOLOCK)
                                    LEFT OUTER JOIN PROSPECT PR WITH (NOLOCK) 
                                                ON  PC.HPROSPECT = PR.HMY 
                                    LEFT OUTER JOIN TENANT T on Pr.htenant = t.hmyperson 
                              WHERE PC.ITYPE=1 AND PC.HRENTSCHEDULE <> 0 AND 
                                    PR.HPROPERTY ='${propertyRemotePrimaryKey}' and PC.HRENTSCHEDULE in (${strRentableItemTypeRPkeys}) AND UPPER(PR.sstatus) in ('RESIDENT') AND T.ISTATUS IN (2,8) `;

                    if (isProspectReservedFieldExists) {
                        strSqlQuery += ` 
                                    GROUP BY PC.HRENTSCHEDULE ,PC.HPROSPECT,PR.HTENANT  `;
                    } else {
                        strSqlQuery += ` 
                                    GROUP BY PC.HRENTSCHEDULE ,PC.HPROSPECT,PR.HTENANT, PR.DTPREFMOVEIN  `;
                    }

                    // Displaying rentable item for future resident before move in
                    strSqlQuery += ` 
                              UNION ALL 
                                   SELECT  RI.HRENTABLEITEMTYPE AS rentableItemTypeRPKey,
                                            CI.DTFROM  AS reservedDate,
                                            'P' + convert (varchar, PR.HMY) AS prospectRemotePrimaryKey,
                                            CI.HTENANT AS personRemotePrimaryKey,
                                            COUNT(*) AS rentableItemTypeQuantity 
                                   FROM RENTABLEITEMS RI WITH (NOLOCK) INNER JOIN CAMRULE CI WITH (NOLOCK) ON RI.HCURRENTCAMRULE = CI.HMY
                                        LEFT OUTER JOIN TENANT T WITH (NOLOCK) ON T.HMYPERSON =CI.HTENANT 
                                        LEFT OUTER JOIN PROSPECT PR  WITH (NOLOCK) ON CI.HTENANT = PR.HTENANT
                              WHERE   RI.HPROP = '${propertyRemotePrimaryKey}'  AND RI.HRENTABLEITEMTYPE  IN (${strRentableItemTypeRPkeys}) AND (RI.HCURRENTCAMRULE IS NOT NULL AND RI.HCURRENTCAMRULE <> 0) AND T.ISTATUS IN (2,8) 
                                   GROUP BY RI.HRENTABLEITEMTYPE, PR.HMY, CI.HTENANT,CI.DTFROM
                        )RE GROUP BY  RE.rentableItemTypeRPKey,  RE.prospectRemotePrimaryKey, RE. personRemotePrimaryKey,  RE.reservedDate  `;

                    const selectionResult = await pool.request().query(strSqlQuery);
                    objResult.assignRentableItemSelectionFromDataReader(selectionResult.recordset || []);
                }
            }

            return objResult;

        } catch (error) {
            console.error("Error in getRentableItems:", error.message);
            logError("Error in getRentableItems: " + error.message);
            throw error;
        }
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
}

module.exports = CGetRentableItemsHandler;

