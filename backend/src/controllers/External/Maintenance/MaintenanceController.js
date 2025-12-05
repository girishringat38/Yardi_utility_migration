const xml = require('xml');
const json2xml = require('json2xml');
const express = require('express');
const xml2js = require('xml2js');
const app = express();
app.use(express.json());
const { executeReader,logError, authentication, getDBConnectionDetailsDirect, logDecryptedDbName } = require("../../../utils/common");
const MaintenancePrioritiesServices = require("../../../services/External/Maintenance/CGetMaintenancePrioritiesHandler");
const MaintenanceRequestsServices   = require("../../../services/External/Maintenance/CGetMaintenanceRequestsHandler");
const MaintenanceStatusesServices   = require("../../../services/External/Maintenance/CGetMaintenanceStatusesHandler");
const MaintenanceProblemsServices   = require("../../../services/External/Maintenance/CGetMaintenanceProblemsHandler");

class MaintenanceController {
  static async getMaintenancePrioritiesService (req, res) {
    console.log("Inside the getMaintenancePrioritiesService controller");
    try {
      req.body = await MaintenanceController.getParsedata(req);
      const { dbName, serviceName } = req.body;  
      const authHeader = req.headers['authorization'];

      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);
            
      // Handle both direct and encrypted database names
      let directDbName;
      try {
        // Try to decrypt first (in case it's encrypted)
        directDbName = authentication.decrypt(dbName.trim());
        console.log("Decrypted database name:", directDbName);
      } catch (decryptError) {
        // If decryption fails, use the dbName as-is (direct database name)
        directDbName = dbName.trim();
        console.log("Using direct database name:", directDbName);
      }
      
      // Get database connection details directly
      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);
      console.log("Database connection details retrieved for:", directDbName);
    //   const decryptedDbName = authentication.decrypt(dbName);
    //   logDecryptedDbName(decryptedDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const maintenance = [];          
      const priorities = await MaintenancePrioritiesServices.getMaintenancePrioritiesServicehandle(directDbName, dbConnectionDetails);          
      maintenance.push(priorities.getMaintenancePrioritiesResult.companyMaintenancePriorities);

      if (maintenance.length === 0) {
        return res.status(404).json({ error: 'companyMaintenancePriorities not found' });
      }

      const companyMaintenancePriorities = maintenance.flat();

      const xmlResponse = json2xml({
          getMaintenancePrioritiesServiceResult: {
            resultInfo: {
              successful: true,
              TimeTakenInSecs: '0.0000000',
              messages: ''
            },
            companyMaintenancePriorities: companyMaintenancePriorities       
          }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error details: ", error);  

      if (error.message === '1Invalid username or password' || error.message === '2Invalid username or password') {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      logError("Error in getMaintenancePrioritiesService controller: " + error.message);

      return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
  }

  static async getMaintenanceRequests(req, res) {
    try {
      req.body = await MaintenanceController.getParsedata(req);
      const {
        remoteprimarykeys, dbName, serviceName, openWorkOrdersOnly, unitRemotePrimaryKeys, fromDateTime, toDateTime } = req.body;

        const authHeader = req.headers['authorization'];
      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');

      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);
            // Use direct database name instead of decrypting
      const directDbName = dbName.trim(); 
      console.log("Using direct database name:", directDbName);
            
            // Get database connection details directly
      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);
      console.log("Database connection details retrieved for:", directDbName);
      // const decryptedDbName = authentication.decrypt(dbName);
      // logDecryptedDbName(decryptedDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const maintenance = [];          
      //const property = await MaintenancePrioritiesServices.getMaintenancePrioritiesServicehandle(directDbName, dbConnectionDetails);          
      const request = await MaintenanceRequestsServices.getMaintenanceRequestsServicehandle({
              propertyRemotePrimaryKeys: remoteprimarykeys,
              openWorkOrdersOnly,
              unitRemotePrimaryKeys,
              fromDateTime,
              toDateTime,
              serviceName
            }, directDbName, dbConnectionDetails);
      maintenance.push(request.getMaintenanceRequestsResult.companyMaintenanceRequests);

      if (maintenance.length === 0) {
        return res.status(404).json({ error: 'companyMaintenanceRequests not found' });
      }

      const companyMaintenanceRequests = maintenance.flat();

      const xmlResponse = json2xml({
          getMaintenanceRequestsServiceResult: {
            resultInfo: {
              successful: true,
              TimeTakenInSecs: '0.0000000',
              messages: ''
            },
            companyMaintenanceRequests: companyMaintenanceRequests.map(MaintenanceRequests => ({
              companyMaintenanceRequest: MaintenanceRequests 
            }))      
          }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error details: ", error);  

      if (error.message === '1Invalid username or password' || error.message === '2Invalid username or password') {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      logError("Error in getMaintenancePrioritiesService controller: " + error.message);

      return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
  }

  static async getMaintenanceStatuses(req, res) {
    try {
      req.body = await MaintenanceController.getParsedata(req);
      const { remoteprimarykeys, dbName, serviceName } = req.body;

      const authHeader = req.headers['authorization'];
      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');

      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);

      // Directly use the decrypted dbName
      const directDbName = dbName.trim(); 
      console.log("Using direct database name:", directDbName);

      // Retrieve the database connection details
      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);
      console.log("Database connection details retrieved for:", directDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const maintenanceStatuses = await MaintenanceStatusesServices.getMaintenanceStatusesServiceHandle({
        propertyRemotePrimaryKeys: remoteprimarykeys,
        serviceName,
      }, directDbName, dbConnectionDetails);

      if (!maintenanceStatuses || !maintenanceStatuses.companyMaintenanceStatuses) {
        return res.status(404).json({ error: 'No maintenance statuses found' });
      }

      const companyMaintenanceStatuses = maintenanceStatuses.companyMaintenanceStatuses;

      const xmlResponse = json2xml({
        getMaintenanceStatusesServiceResult: {
          resultInfo: maintenanceStatuses.resultInfo,
          companyMaintenanceStatuses: companyMaintenanceStatuses.map(status => ({
            companyMaintenanceStatus: status
          }))
        }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error details: ", error);

      if (error.message === 'Invalid username or password') {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      logError("Error in getMaintenanceStatuses controller: " + error.message);

      return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
  }

  static async getMaintenanceProblems(req, res) {
    try {
      req.body = await MaintenanceController.getParsedata(req);
      const { remoteprimarykeys, dbName, serviceName } = req.body;

      const authHeader = req.headers['authorization'];
      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');

      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);

      // Directly use the decrypted dbName
      const directDbName = dbName.trim(); 
      console.log("Using direct database name:", directDbName);

      // Retrieve the database connection details
      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);
      console.log("Database connection details retrieved for:", directDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const maintenanceProblems = await MaintenanceProblemsServices.getMaintenanceProblemsServicehandle({
        propertyRemotePrimaryKeys: {
          Value: remoteprimarykeys
        },
        serviceName,
      }, directDbName, dbConnectionDetails);

      if (!maintenanceProblems || !maintenanceProblems.getMaintenanceProblemsResult || !maintenanceProblems.getMaintenanceProblemsResult.companyMaintenanceProblems) {
        return res.status(404).json({ error: 'No maintenance problems found' });
      }

      const companyMaintenanceProblems = maintenanceProblems.getMaintenanceProblemsResult.companyMaintenanceProblems;

      const xmlResponse = json2xml({
        getMaintenanceProblemsServiceResult: {
          resultInfo: maintenanceProblems.getMaintenanceProblemsResult.resultInfo,
          companyMaintenanceProblems: companyMaintenanceProblems.map(problem => ({
            companyMaintenanceProblem: problem
          }))
        }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error details: ", error);

      if (error.message === 'Invalid username or password') {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      logError("Error in getMaintenanceProblems controller: " + error.message);

      return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
  }

  static async getParsedata(req) {
    return new Promise((resolve, reject) => {
      if (req.headers['content-type'] && req.headers['content-type'].includes('application/xml')) {
        let xmlData = '';
        req.on('data', chunk => {
          xmlData += chunk;
        });
        req.on('end', () => {
          if (!xmlData) {
            return reject({ error: 'Empty XML body' });
          }
          xml2js.parseString(xmlData, { explicitArray: false }, (err, result) => {
            if (err) {
              return reject({ error: 'Invalid XML format' });
            }
            resolve(result.requestCriteria || {});
          });
        });
      } else {
        reject({ error: 'Content-Type must be application/xml' });
      }
    });
  }
}
module.exports = MaintenanceController;