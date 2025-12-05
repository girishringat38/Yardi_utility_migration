const crypto = require('crypto');
const algorithm = 'des-ede3-cbc';
const sql = require('mssql');
const fs = require('fs');
const moment = require('moment'); 
const path = require('path');
const config = require("../../default.config");
const Routes = require("../routes/Routes");

class CommonVariables {
    static encrypt_decrypt_salt = 'dGy6Ki2HU9gT0PHVB4QW+NO8aHY5YX7U';
    static InitializationVector = 'pSuKRy58our=';
}

class authentication {
    static getKey() {
        return Buffer.from(CommonVariables.encrypt_decrypt_salt, 'base64');
    }
    static getIV() {
        return Buffer.from(CommonVariables.InitializationVector, 'base64');
    }

    static encrypt(text) {
        const key = this.getKey();
        const iv = this.getIV();
        const cipher = crypto.createCipheriv(algorithm, key, iv);
        let encrypted = cipher.update(text, 'utf8', 'base64');
        encrypted += cipher.final('base64');
        return encrypted; 
    }

    static decrypt(encryptedData) {
        const key = this.getKey();
        const iv = this.getIV();
        const decipher = crypto.createDecipheriv(algorithm, key, iv);
        let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }     
}

// function getConfigsDetails(){
//     const filePath = path.join(__dirname,'../config', 'settings.json');
//     const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
//     const query_Timeout= data.advanceSettings.QueryTimeout || 300 ;
//     const connection_Timeout = data.advanceSettings.ConnectionTimeout ||240;
//     const Maximum_Connection_Pool_Size = data.advanceSettings.MaximumConnectionPoolSize||120;
//     const Disable_Connection_Pooling = data.advanceSettings.Disable_Connection_Pooling ||false;
//     const writeOffTransactionCodes = data.Payment_Settings.writeOffTransactionCodes;
//     const petTransactionCodes = data.Payment_Settings.petTransactionCodes;
//     const givePreferenceToUnitLevelMarketRentAmount = data.Advanced.givePreferenceToUnitLevelMarketRentAmount ||false;
//     const doNotPullChildPropertyTransactions = data.Advanced.doNotPullChildPropertyTransactions ||false;
//     const filterOutInvalidASCIICharacters = data.Advanced.filterOutInvalidASCIICharacters ||false;
//     return {query_Timeout, connection_Timeout, Maximum_Connection_Pool_Size, Disable_Connection_Pooling, 
//         writeOffTransactionCodes,petTransactionCodes, givePreferenceToUnitLevelMarketRentAmount,
//         doNotPullChildPropertyTransactions, filterOutInvalidASCIICharacters}; 
// }
//  const { query_Timeout, connection_Timeout, Maximum_Connection_Pool_Size, Disable_Connection_Pooling,
//     writeOffTransactionCodes,petTransactionCodes, givePreferenceToUnitLevelMarketRentAmount,
//         doNotPullChildPropertyTransactions, filterOutInvalidASCIICharacters } = getConfigsDetails();
//  console.log('query_Timeout:', query_Timeout, 'connection_Timeout:', connection_Timeout, 'Maximum_Connection_Pool_Size:', Maximum_Connection_Pool_Size, 'Disable_Connection_Pooling:', Disable_Connection_Pooling );

function getDBConncetionDetails(decryptedDbName) {
    const filePath = path.join(__dirname, '../../storage', 'dbConnections.json');
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const dbConnection = data.dsDbConnections.dtConnectionDetails.find(
        connection => connection.DatabaseName === decryptedDbName
    );
    if (!dbConnection) {
        throw new Error(`No connection details found for database: ${decryptedDbName}`);
    }
    return {
        DBuser: dbConnection.DatabaseUId,
        DBpassword: dbConnection.DatabasePwd,
        DBName: dbConnection.DatabaseName,
        server: dbConnection.DatabaseServer
    };
}

function logDecryptedDbName(decryptedDbName) {
    const { DBuser, DBpassword, server, DBName } = getDBConncetionDetails(decryptedDbName);
    console.log('Decrypted DB Name:',decryptedDbName);
    console.log('DBuser:', DBuser);
    console.log('DBpassword:', DBpassword);
    console.log('DBName:', DBName);
    console.log('Server:',server);
}

const logDirectories = {
    Error: path.join(__dirname, '../../../logs', 'Error_logs'),
    Update: path.join(__dirname, '../../../logs', 'Update_logs'),
    SQL: path.join(__dirname, '../../../logs', 'SQL_logs')
};

function logMessage(category, message) {
    try {       
        let logDir = logDirectories[category]; 
        
        if (!logDir) {
           
            logDir = path.join(__dirname, 'Logs');
        }

        if (!fs.existsSync(logDir)) {
            fs.mkdirSync(logDir, { recursive: true });  
        }

        const currentDate = moment().format('DDMMYYYY');

        let logFileName;

        if (category === 'SQL') {
            logFileName = path.join(logDir, `LogFiles_${currentDate}.Yardi.CoreSqls.log`);
        } else if (category === 'Error') {
            logFileName = path.join(logDir, `LogFiles_${currentDate}.Yardi.CoreError.log`);
        } else if (category === 'Update') {
            logFileName = path.join(logDir, `LogFiles_${currentDate}.Yardi.CoreUpdate.log`);
        }
        const logEntry = `${moment().format('YYYY-MM-DD HH:mm:ss')}\n ${message}\n`;
        fs.appendFileSync(logFileName, logEntry, 'utf8');
    } catch (err) {
        console.error(`Failed to write log: ${err.message}`);
    }
}

async function executeReader(command) {
    let stopWatchStart = moment();
    let stopWatchEnd;

    //const dbTimeout = query_Timeout; 

    let pool;
        let result;
        try {
           pool = await sql.connect(config.sqlConfig);
           const request = pool.request(); 
           request.queryTimeout = 600000;         
           stopWatchEnd = moment();
           logQuery(command, stopWatchEnd.diff(stopWatchStart, 'milliseconds'), '');
            result = await request.query(command);            
        return result.recordset;
    } catch (error) {
        if (!stopWatchEnd) stopWatchEnd = moment();
        logError(error.message, stopWatchEnd.diff(stopWatchStart, 'milliseconds'), '');
        logError('Error fetching data:', error.message);
        return [];
    } finally {
        if (pool) {
            pool.close();
        }
    }
}

function logError(error) {
    logMessage('Error',`Message:${error}\n 
-------------------------------
-------------------------------\n`);
}

function cleanInput(strIn) {
    try {
      if (!strIn) {
        return strIn;
      }
      return strIn.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, '');
    } catch (error) {
      return strIn;
    }
}

function getDBConnectionDetailsDirect(dbName) {
    const filePath = path.join(__dirname, '../../storage', 'dbConnections.json');
    const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
    const dbConnection = data.dsDbConnections.dtConnectionDetails.find(
        connection => connection.DatabaseName === dbName
    );
    if (!dbConnection) {
        throw new Error(`No connection details found for database: ${dbName}`);
    }
    console.log("Database Connection Details (Direct):");
    console.log(`DBuser: ${dbConnection.DatabaseUId}`);
    console.log(`DBpassword: ${dbConnection.DatabasePwd}`);
    console.log(`DBName: ${dbConnection.DatabaseName}`);
    console.log(`Server: ${dbConnection.DatabaseServer}`);
    console.log(`Port: ${dbConnection.Port}`);
    console.log(`DbType: ${dbConnection.DbType}`);
    console.log(`YardiSystemType: ${dbConnection.YardiSystemType}`);
    return {
        DBuser: dbConnection.DatabaseUId,
        DBpassword: dbConnection.DatabasePwd,
        DBName: dbConnection.DatabaseName,
        server: dbConnection.DatabaseServer,
        port: dbConnection.Port,
        dbType: dbConnection.DbType,
        yardiSystemType: dbConnection.YardiSystemType
    };
}

function parseYardiUsername(yardiUsername) {
    if (!yardiUsername || !yardiUsername.includes('~..~')) {
        return yardiUsername; 
    }
    return yardiUsername.split('~..~')[0];
}

async function createYardiDatabaseConnection(dbConnectionDetails) {
    try {
        const dbConfig = {
            user: parseYardiUsername(dbConnectionDetails.DBuser),
            password: dbConnectionDetails.DBpassword || config.sqlConfig.password,
            database: dbConnectionDetails.DBName,
            server: dbConnectionDetails.server,
            dialect: "mssql",
            dialectOptions: {
                instanceName: "SQLEXPRESS"
            },
            pool: {
                max: 10,
                min: 0,
                idleTimeoutMillis: 30000000000000
            },
            options: {
                database: dbConnectionDetails.DBName,
                encrypt: false,
                trustServerCertificate: true,
                enableArithAbort: true,
                connectTimeout: 30000,
                requestTimeout: 600000
            }
        };

        const pool = await sql.connect(dbConfig);
        return pool;
    } catch (error) {
        console.error("Error creating Yardi database connection:", error.message);
        logError("Error creating Yardi database connection: " + error.message);
        throw error;
    }
}

// Global cache for column existence checks
let _DBColumnExists = {};

async function verifyColumnExistsInDatabase(tableName, fieldName, decryptedDbName) {
    let isFieldExists = false;
    let _strQuery = "";
    
    try {
        // Check if this is SQL Server or Oracle database
        const dbDetails = getDBConnectionDetailsDirect(decryptedDbName);
        const isSqlServer = !dbDetails.dbType || dbDetails.dbType.toLowerCase() !== 'oracle';
        
        if (isSqlServer) {
            _strQuery = `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS WITH(NOLOCK) WHERE TABLE_NAME = '${tableName}' AND COLUMN_NAME = '${fieldName}'`;
        } else {
            _strQuery = `SELECT COLUMN_NAME FROM all_tab_cols WHERE upper(TABLE_NAME) = upper('${tableName}') AND upper(COLUMN_NAME) = upper('${fieldName}')`;
        }
        
        const strKey = decryptedDbName + "~..~" + tableName + "~..~" + fieldName;
        
        if (_DBColumnExists && _DBColumnExists[strKey] !== undefined) {
            isFieldExists = (_DBColumnExists[strKey] === "1") ? true : false;
        } else {
            const result = await executeReader(_strQuery, decryptedDbName);
            const strColName = result.length > 0 ? result[0].COLUMN_NAME : null;
            
            if (!_DBColumnExists[strKey]) {
                _DBColumnExists[strKey] = (strColName ? "1" : "0");
            }
            isFieldExists = strColName ? true : false;
        }
    } catch (error) {
        console.error("Error in verifyColumnExistsInDatabase:", error);
        logError("Error in verifyColumnExistsInDatabase: " + error.message);
    }
    
    return isFieldExists;
}

// Format date in the same format as maintenance API: M/D/YYYY H:MM AM/PM
function formatDate(dateValue) {
    if (!dateValue) return '';
    
    try {
        const date = new Date(dateValue);
        const utcDate = new Date(Date.UTC(
            date.getUTCFullYear(),
            date.getUTCMonth(),
            date.getUTCDate(),
            date.getUTCHours(),
            date.getUTCMinutes()
        ));
        const hours = utcDate.getUTCHours();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const formattedHours = hours % 12 || 12;
        return `${utcDate.getUTCMonth() + 1}/${utcDate.getUTCDate()}/${utcDate.getUTCFullYear()} ${formattedHours}:${utcDate.getUTCMinutes().toString().padStart(2, '0')} ${ampm}`;
    } catch (error) {
        return '';
    }
}

module.exports = { authentication, CommonVariables, logDecryptedDbName, logDirectories, logMessage, executeReader, cleanInput, logError, getDBConnectionDetailsDirect, parseYardiUsername, createYardiDatabaseConnection, verifyColumnExistsInDatabase, formatDate}; 
