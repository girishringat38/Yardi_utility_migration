const fs = require("fs");
const config = require("../../../default.config");

class ConfigurationServices {
  static getDatabaseConnectionDetails() {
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
          console.log(fileData, dbConnectionFile);
          resolve({
            status: true,
            message: "Database connection details fetched successfully.",
            data: JSON.parse(fileData),
          });
        } else {
          reject({
            status: false,
            message: "Invalid data format!",
          });
        }
      });
    });
  }

  // other operations
}

module.exports = ConfigurationServices;
