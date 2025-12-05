const express = require("express");
const router = express.Router();
const jwt = require("jwt-simple");
const { getMaintenanceProblems, 
  getMaintenanceRequests, 
  getMaintenanceStatuses, 
  getMaintenancePriorities, 
  getChargeCodes,
  getCustomersService,
  getMappingDataService} = require('../utils/swagger');

const config = require("../../default.config");
const sharedToken = config.API_INTERNAL_AUTH_TOKEN;

const authenticateApiRequest = (req, res, next) => {
  const objHeaders = req.headers["authorization"];
  const token = objHeaders && objHeaders.split(" ")[1];

  if (!token) {
    return res.status(401).send("Access denied: Auth token not found!");
  }

  try {
    const payload = jwt.decode(token, sharedToken);
    next();
  } catch (error) {
    return res.status(403).send("Invalid token provided!");
  }
};


const AuthenticateController = require("../controllers/Internal/AuthenticateController");
const ConfigurationController = require("../controllers/Internal/ConfigurationController");
const ConnectionInfoController = require("../controllers/Internal/ConnectionInfoController");
const UpdateConfigController = require("../controllers/Internal/UpdateConfigController");
const SaveConfigController = require("../controllers/Internal/SaveConfigController");
const MaintenanceController = require("../controllers/External/Maintenance/MaintenanceController");
const DiagnosticsController = require("../controllers/External/Diagnostics/DiagnosticsController");
const { PaymentController } = require("../controllers/External/Payments/PaymentsController");
const PropertyController = require("../controllers/External/Property/PropertyController");

router.post(
  "/Yardi/property/getPropertiesService",
  PropertyController.getProperties    
);

router.post(
  "/Yardi/property/getPropertyUnitsService",
  PropertyController.getPropertyUnits    
);

router.post(
  "/Yardi/property/getRentableItemsService",
  PropertyController.getRentableItems    
);

router.post(
  "/Yardi/maintenance/getMaintenancePrioritiesService",
  MaintenanceController.getMaintenancePrioritiesService
);

router.post(
  "/Yardi/maintenance/getMaintenanceRequestsService",
  MaintenanceController.getMaintenanceRequests
);

router.post(
  "/Yardi/maintenance/getMaintenanceStatusesService",
  MaintenanceController.getMaintenanceStatuses
);

router.post(
  "/Yardi/maintenance/getMaintenanceProblemsService",
  MaintenanceController.getMaintenanceProblems
);

router.post(
  "/Yardi/diagnostics/getMappingDataService",
  DiagnosticsController.getMappingDataService
);

router.post(
  "/Yardi/payments/getChargeCodesService",
  PaymentController.getChargeCodesService
);

router.put(
  "/internal/update-config", 
  UpdateConfigController.updateConfig
);

router.post(
  "/internal/authenticate-user",
  AuthenticateController.authenticateUser
);
router.get(
  "/internal/get-db-connections",
  ConfigurationController.getDatabaseConnections
);

router.get(
  "/internal/connection-info",
  ConnectionInfoController.getConnectionInfoList
);
router.get(
  "/internal/connection-info/:id",
  ConnectionInfoController.getConnectionInfoById
);
router.post(
  "/internal/connection-info",
  ConnectionInfoController.insertOrUpdateConnectionInfoDetails
);
router.put(
  "/internal/connection-info/:id",
  ConnectionInfoController.insertOrUpdateConnectionInfoDetails
);
router.delete(
  "/internal/connection-info/:id",
  ConnectionInfoController.deleteConnectionInfoDetails
);

router.get(
  "/internal/sql-log",
  SaveConfigController.handleSqlLogRequest
);

router.get(
  "/internal/error-log",
  SaveConfigController.handleErrorLogRequest
);

router.get(
  "/internal/update-log",
  SaveConfigController.handleUpdateLogRequest
);

router.get(
  "/internal/get-credentials", 
  UpdateConfigController.getCredentials
);

router.post(
  "/internal/SaveConfig",
  SaveConfigController.getSaveConfigs
);

router.post(
  "/internal/SaveConfig/Advance",
  SaveConfigController.getSaveAdvanceConfigs
);

router.get(
  "/internal/GetSettings",
  SaveConfigController.getSavedSettings
);

router.get(
  "/internal/get-saved-settings",
  SaveConfigController.getSavedSettings
);

router.get(
  "/internal/get-credentials", 
  UpdateConfigController.getCredentials
);

/**
 * @swagger
 * /api/maintenanceProblems/{id}:
 *   get:
 *     summary: Retrieve a maintenance problem by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the maintenance problem to retrieve
 *         required: true
 *         schema:
 *           type: string
 *       - name: dbName
 *         in: query
 *         description: The database name to connect to (e.g., 'URP60', 'CampusUDS')
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A successful response
 *         content:
 *           application/xml:
 *             schema:
 *               type: object
 *               properties:
 *                 maintenanceProblems:
 *                   type: object
 *       404:
 *         description: Maintenance problem not found
 */ 
router.get("/maintenanceProblems/:id", async (req, res) => {
  try {
    const maintenanceProblemId = req.params.id;
    const dbName = req.query.dbName;
    
    // Validate required parameters
    if (!dbName) {
      return res.status(400).send('<error>dbName parameter is required</error>');
    }
    
    const data = await getMaintenanceProblems(maintenanceProblemId, dbName);
    if (!data) {
      return res.status(404).send('<error>Maintenance Problems not found</error>');
    }
    res.type('application/xml');
    res.send(data);
  } catch (error) {
    console.error(error);
    res.status(500).send('<error>Internal Server Error</error>');
  }
});

/**
 * @swagger
 * /api/maintenanceRequests/{id}:
 *   get:
 *     summary: Retrieve a maintenance Request by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the maintenance Request to retrieve
 *         required: true
 *         schema:
 *           type: string
 *       - name: unitRemotePrimaryKeys
 *         in: query
 *         description: The unit ID to retrieve the maintenance request for
 *         required: false
 *         schema:
 *           type: string
 *       - name: dbName
 *         in: query
 *         description: The database name to connect to (e.g., 'URP60', 'CampusUDS')
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A successful response
 *         content:
 *           application/xml:
 *             schema:
 *               type: object
 *               properties:
 *                 maintenanceRequests:
 *                   type: object
 *       404:
 *         description: Maintenance Request not found
 */ 
router.get("/maintenanceRequests/:id", async (req, res) => {
  try {
    const maintenanceRequestsId = req.params.id;
    const unitId = req.query.unitRemotePrimaryKeys;
    const dbName = req.query.dbName;
    
    // Validate required parameters
    if (!dbName) {
      return res.status(400).send('<error>dbName parameter is required</error>');
    }
    
    const data = await getMaintenanceRequests(maintenanceRequestsId, unitId, dbName);
    if (!data) {
      return res.status(404).send('<error>Maintenance Requests not found</error>');
    }
    res.type('application/xml');
    res.send(data);
  } catch (error) {
    console.error(error);
    res.status(500).send('<error>Internal Server Error</error>');
  }
});

/**
 * @swagger
 * /api/maintenanceStatuses/{id}:
 *   get:
 *     summary: Retrieve a maintenance Statuses by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the maintenance Statuses to retrieve
 *         required: true
 *         schema:
 *           type: string
 *       - name: dbName
 *         in: query
 *         description: The database name to connect to (e.g., 'URP60', 'CampusUDS')
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A successful response
 *         content:
 *           application/xml:
 *             schema:
 *               type: object
 *               properties:
 *                 maintenanceStatuses:
 *                   type: object
 *       404:
 *         description: Maintenance Statuses not found
 */
router.get("/maintenanceStatuses/:id", async (req, res) => {
  try {
    const maintenanceStatusesId = req.params.id;
    const dbName = req.query.dbName;
    
    // Validate required parameters
    if (!dbName) {
      return res.status(400).send('<error>dbName parameter is required</error>');
    }
    
    const data = await getMaintenanceStatuses(maintenanceStatusesId, dbName);
    if (!data) {
      return res.status(404).send('<error>Maintenance Statuses not found</error>');
    }
    res.type('application/xml');
    res.send(data);
  } catch (error) {
    console.error(error);
    res.status(500).send('<error>Internal Server Error</error>');
  }
});

/**
 * @swagger
 * /api/maintenancePriorities:
 *   get:
 *     summary: Retrieve a maintenance Priorities by ID
 *     parameters:
 *       - name: dbName
 *         in: query
 *         description: The database name to connect to (e.g., 'URP60', 'CampusUDS')
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A successful response
 *         content:
 *           application/xml:
 *             schema:
 *               type: object
 *               properties:
 *                 maintenancePriorities:
 *                   type: object
 *       404:
 *         description: Maintenance Priorities not found
 */
router.get("/maintenancePriorities", async (req, res) => {
  try {
    const dbName = req.query.dbName;
    
    // Validate required parameters
    if (!dbName) {
      return res.status(400).send('<error>dbName parameter is required</error>');
    }
    
    const data = await getMaintenancePriorities(dbName);
    if (!data) {
      return res.status(404).send('<error>Maintenance Priorities not found</error>');
    }
    res.type('application/xml');
    res.send(data);
  } catch (error) {
    console.error(error);
    res.status(500).send('<error>Internal Server Error</error>');
  }
});

/**
 * @swagger
 * /api/ChargeCodes/{id}:
 *   get:
 *     summary: Retrieve a ChargeCodes by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the ChargeCodes to retrieve
 *         required: true
 *         schema:
 *           type: string
 *       - name: dbBackupFromDate
 *         in: query
 *         description: The dbBackupFromDate to retrieve the ChargeCodes for
 *         required: false
 *         schema:
 *           type: string
 *       - name: customerStatusWithFullLedger
 *         in: query
 *         description: The customerStatusWithFullLedger to retrieve the ChargeCodes for
 *         required: false
 *         schema:
 *           type: string
 *       - name: dbName
 *         in: query
 *         description: The database name to connect to (e.g., 'URP60', 'CampusUDS')
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A successful response
 *         content:
 *           application/xml:
 *             schema:
 *               type: object
 *               properties:
 *                 ChargeCodes:
 *                   type: object
 *       404:
 *         description: ChargeCodes not found
 */
router.get("/ChargeCodes/:id", async (req, res) => {
  try {
    const ChargeCodesId = req.params.id;
    const dbBackupFromDate = req.query.dbBackupFromDate;
    const customerStatusWithFullLedger = req.query.customerStatusWithFullLedger;
    const dbName = req.query.dbName;
    
    // Validate required parameters
    if (!dbName) {
      return res.status(400).send('<error>dbName parameter is required</error>');
    }
    
    const data = await getChargeCodes(ChargeCodesId, dbBackupFromDate, customerStatusWithFullLedger, dbName);
    if (!data) {
      return res.status(404).send('<error>Charge Codes not found</error>');
    }
    res.type('application/xml');
    res.send(data);
  } catch (error) {
    console.error(error);
    res.status(500).send('<error>Internal Server Error</error>');
  }
});

/**
 * @swagger
 * /api/MappingData/{id}:
 *   get:
 *     summary: Retrieve Mapping Data by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the mapping data to retrieve
 *         required: true
 *         schema:
 *           type: string
 *       - name: entityname
 *         in: query
 *         description: The entity name to retrieve mapping data for (e.g., 'maintenance_priorities')
 *         required: true
 *         schema:
 *           type: string
 *       - name: dbName
 *         in: query
 *         description: The database name to connect to (e.g., 'URP60', 'U2552928')
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A successful response with XML data
 *         content:
 *           application/xml:
 *             schema:
 *               type: object
 *               properties:
 *                 mappingData:
 *                   type: object
 *       404:
 *         description: Mapping Data not found
 */

router.get("/MappingData/:id", async (req, res) => {
  try {
    const mappingDataId = req.params.id;
    const entityname = req.query.entityname;
    const dbName = req.query.dbName;

    if (!dbName) {
      return res.status(400).send('<error>dbName parameter is required</error>');
    }
    
    if (!entityname) {
      return res.status(400).send('<error>entityname parameter is required</error>');
    }
    
    const data = await getMappingDataService(mappingDataId, entityname, dbName);
    if (!data) {
      return res.status(404).send('<error>Mapping Data not found</error>');
    }
    res.type('application/xml');
    res.send(data);
  } catch (error) {
    console.error(error);
    res.status(500).send('<error>Internal Server Error</error>');
  }
});

/**
 * @swagger
 * /api/Customers/{id}:
 *   get:
 *     summary: Retrieve Customers by ID
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the Customers to retrieve
 *         required: true
 *         schema:
 *           type: string
 *       - name: isSsnTruncated
 *         in: query
 *         description: Whether to truncate SSN for the Customers
 *         required: false
 *         schema:
 *           type: boolean
 *       - name: includeLedger
 *         in: query
 *         description: Whether to include the ledger for the Customers
 *         required: false
 *         schema:
 *           type: boolean
 *       - name: customerStatus
 *         in: query
 *         description: The status of the customer
 *         required: false
 *         schema:
 *           type: string
 *       - name: pullActivityLog
 *         in: query
 *         description: Whether to pull the activity log for the Customers
 *         required: false
 *         schema:
 *           type: boolean
 *       - name: dbBackupFromDate
 *         in: query
 *         description: The dbBackupFromDate for the Customers
 *         required: false
 *         schema:
 *           type: string
 *       - name: dbName
 *         in: query
 *         description: The database name to connect to (e.g., 'URP60', 'CampusUDS')
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A successful response with XML data
 *         content:
 *           application/xml:
 *             schema:
 *               type: object
 *               properties:
 *                 Customers:
 *                   type: object
 *       404:
 *         description: Customers not found
 */

router.get("/Customers/:id", async (req, res) => {
  try {
    const CustomersId = req.params.id;  
    const isSsnTruncated = req.query.isSsnTruncated === 'true'; 
    const includeLedger = req.query.includeLedger === 'true';  
    const customerStatus = req.query.customerStatus;
    const pullActivityLog = req.query.pullActivityLog === 'true';  
    const dbBackupFromDate = req.query.dbBackupFromDate;

    const dbName = req.query.dbName;
    
    // Validate required parameters
    if (!dbName) {
      return res.status(400).send('<error>dbName parameter is required</error>');
    }
    
    const data = await getCustomersService(CustomersId, isSsnTruncated, includeLedger, customerStatus, pullActivityLog, dbBackupFromDate, dbName);
    if (!data) {
      return res.status(404).send('<error>Customers not found</error>');
    }
    res.type('application/xml');
    res.send(data);
  } catch (error) {
    console.error(error);
    res.status(500).send('<error>Internal Server Error</error>');
  }
});

module.exports = router;