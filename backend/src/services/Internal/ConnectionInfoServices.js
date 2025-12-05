
const fs = require("fs");
const config = require("../../../default.config");
const sql = require('mssql');
const { compileFunction } = require("vm");

class ConnectionInfoServices {
  constructor() {
    // Initialize any class properties if needed
  }
  static getConnectionInfoDetails(connectionId = null) {
    return new Promise((resolve, reject) => {
      let dbConnectionFile = config.storage.database_connection || NULL;

      fs.readFile(dbConnectionFile, "utf-8", (error, fileData) => {
        if (error) {
          console.error("Error reading file:", error);
          reject({
            status: false,
            message: "Error retrieving data!",
          });
          return;
        }

        if (fileData) {
          let connectionDetailsArray = [];
          let connectionInfoFileDetails = JSON.parse(fileData);

          if (
            connectionInfoFileDetails &&
            undefined !=
              connectionInfoFileDetails.dsDbConnections.dtConnectionDetails
          ) {
            connectionDetailsArray =
              connectionInfoFileDetails.dsDbConnections.dtConnectionDetails;
          }

          if (connectionId) {
            connectionDetailsArray = connectionDetailsArray.find(
              (item) => item.Id.toString() === connectionId
            );

            if (!connectionDetailsArray) {
              reject({
                status: false,
                message:
                  "Error finding the record with Id:" + connectionId + "! ",
              });
              return;
            }
          }

          resolve({
            status: true,
            message: "Connection Info details fetched successfully.",
            data: connectionDetailsArray,
          });
        } else {
          reject({
            status: false,
            message: "Invalid data format! Could not read the file data.",
          });
        }
      });
    });
  }

  static insertOrUpdateConnectionInfoDetails(
    newConnectionDetails,
    connectionId = null
  ) {
    return new Promise( (resolve, reject) => {
      let dbConnectionFile = config.storage.database_connection || NULL;
      fs.readFile(dbConnectionFile, "utf-8", async (error, fileData) => {
        if (error) {
          console.error("Error reading file:", error);
          reject({
            status: false,
            message: "Error retrieving data!",
          });
          return;
        }

        let connectionDetailsArray = [];
        let connectionInfoData = JSON.parse(fileData);
        try {
          if (
            connectionInfoData &&
            undefined != connectionInfoData.dsDbConnections.dtConnectionDetails
          ) {
            connectionDetailsArray =
              connectionInfoData.dsDbConnections.dtConnectionDetails;
          }

          if (connectionId) {
            const index = connectionDetailsArray.findIndex(
              (item) => item.Id.toString() === connectionId
            );

            if (index !== -1) {
              console.log("Indexlog");
              let dbConnectionUid =
                connectionInfoData.dsDbConnections.dtConnectionDetails[
                  index
                ].DatabaseUId.split("~..~");
              dbConnectionUid[0] = newConnectionDetails.username;

              const newConnectionInfo = {
                Id: connectionId,
                DatabaseName: newConnectionDetails.database_name,
                DatabaseServer: newConnectionDetails.server_name,
                DatabaseUId: dbConnectionUid.join("~..~"),
                DatabasePwd: newConnectionDetails.password,
                YardiSystemType: newConnectionDetails.version,
                Port: "",
                DbType: newConnectionDetails.database_type,
              };

              connectionInfoData.dsDbConnections.dtConnectionDetails[index] =
                newConnectionInfo;
            } else {
              console.log("ElseIndexlog");
              reject({
                status: false,
                message:
                  "Error finding the record with Id:" + connectionId + "! ",
              });
              return;
            }
          } else {
            console.log("else2Indexlog")
            const newConnectionInfo = {
              Id:
                [] == connectionDetailsArray
                  ? 1
                  : connectionDetailsArray.length + 1,
              DatabaseName: newConnectionDetails.database_name,
              DatabaseServer: newConnectionDetails.server_name,
              DatabaseUId: newConnectionDetails.username,
              DatabasePwd: newConnectionDetails.password,
              YardiSystemType: newConnectionDetails.version,
              Port: "",
              DbType: newConnectionDetails.database_type,
            };
            console.log(newConnectionInfo.DatabaseServer,"-",newConnectionInfo.DatabaseUId,"-",newConnectionInfo.DatabasePwd,"-",newConnectionInfo.DatabaseName,"-",newConnectionInfo.DbType);
            const databaseService = new ConnectionInfoServices();
            let isDB= await databaseService.isDatabaseExists(newConnectionInfo.DatabaseServer,newConnectionInfo.DatabaseUId,newConnectionInfo.DatabasePwd,newConnectionInfo.DatabaseName,newConnectionInfo.DbType,300,null)
        if(isDB){
            connectionInfoData.dsDbConnections.dtConnectionDetails = [
              ...connectionDetailsArray,
              newConnectionInfo,
            ];
          } else {
            console.log('123Database does not exist or check failed.');
            reject({
              status: false,
              message:"Database does not exist or check failed.",});
            return;
        }
          }
        } catch (parseError) {
          reject({
            status: false,
            message: "Error parsing and retrieving data! " + parseError,
          });
          return;
        }
          
        fs.writeFile(
          dbConnectionFile,
          JSON.stringify(connectionInfoData, null, 2),
          (writeError) => {
            if (writeError) {
              console.error("Error writing in file:", writeError);
              reject({
                status: false,
                message: "Error updating the connection info details!",
              });
              return;
            }

            resolve({
              status: true,
              message: "Connection Info details updated successfully.",
              data: connectionInfoData,
            });
          }
        );
      });
    });
  }

  static deleteConnectionInfoDetails(connectionId) {
    return new Promise((resolve, reject) => {
      let dbConnectionFile = config.storage.database_connection || NULL;
      fs.readFile(dbConnectionFile, "utf-8", (error, fileData) => {
        if (error) {
          console.error("Error reading file:", error);
          reject({
            status: false,
            message: "Error retrieving data!",
          });
          return;
        }

        let connectionDetailsArray = [];
        let connectionInfoData = JSON.parse(fileData);
        try {
          if (
            connectionInfoData &&
            undefined != connectionInfoData.dsDbConnections.dtConnectionDetails
          ) {
            connectionDetailsArray =
              connectionInfoData.dsDbConnections.dtConnectionDetails;
          }

          const index = connectionDetailsArray.findIndex(
            (item) => item.Id.toString() === connectionId
          );
          if (index === -1) {
            reject({
              status: false,
              message:
                "Error finding the record with Id:" + connectionId + "! ",
            });
            return;
          }

          connectionDetailsArray.splice(index, 1);
          connectionInfoData.dsDbConnections.dtConnectionDetails = [
            ...connectionDetailsArray,
          ];
        } catch (parseError) {
          reject({
            status: false,
            message: "Error parsing and retrieving data! " + parseError,
          });
          return;
        }

        fs.writeFile(
          dbConnectionFile,
          JSON.stringify(connectionInfoData, null, 2),
          (writeError) => {
            if (writeError) {
              console.error("Error deleting in file:", writeError);
              reject({
                status: false,
                message: "Error deleting the connection info details!",
              });
              return;
            }

            resolve({
              status: true,
              message: "Connection Info details deleted successfully.",
              data: connectionInfoData.dsDbConnections.dtConnectionDetails,
            });
          }
        );
      });
    });
  }

  async  isDatabaseExists(strServer, strUsername, strPassword, strDbname, strDbType, oraclePort, strClientVersion) {
    try {
        let config = {
            user: strUsername,
            password: strPassword,
            server: strServer,
            database: strDbname,
            options: {
                encrypt: true, // If you're connecting to Azure SQL Database, enable this
                enableArithAbort: true, // Required setting for mssql package
                trustServerCertificate: true // Accept self-signed certificates
            }
        };

        if (strDbType === 'sql') {
          try{
            // Creating connection pool
            let pool = await sql.connect(config);
           
            // Executing test query
            let result = await pool.request().query("SELECT 'test' AS result");
            console.log(result.recordset); // Logging the result for verification
            if (!result.recordset || result.recordset.length === 0) {
              console.log("In if false case");
                            // Release the connection pool
                            pool.close();
                            return false; // Database does not exist or query failed
                          }else{
                                  // Release the connection pool
            await pool.close();

            return true; // Database exists

                          }
            
          }catch (error){
             console.log("in the if conduction catch");
             console.log(error);
             //pool.close();
            return false;

           }
        } else {
            throw new Error('Unsupported database type'); // Handle other database types as needed
        }
     } catch (error) {
         console.error('Exception occurred:', error.message);
         return false; // Handle errors or log them as necessary
     }
}
}
module.exports = ConnectionInfoServices;


