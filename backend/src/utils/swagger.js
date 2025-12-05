import swaggerJsDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import axios from 'axios';

const fetchDataFromApi = async (url, requestXml, basicAuth) => {
  try {
    console.log("Making API call to:", url);
    console.log("Request XML:", requestXml);
    const response = await axios.post(url, requestXml, {
      headers: {
        'Content-Type': 'application/xml',
        'Accept': 'application/xml',
        'Authorization': `Basic ${basicAuth}`,
      },
    });
    return response.data;
  } catch (error) {
    console.error("Error fetching data:");
    console.error("Status:", error.response?.status);
    console.error("Status Text:", error.response?.statusText);
    console.error("Response Data:", error.response?.data);
    console.error("Full Error:", error.message);
    throw new Error("An error occurred while fetching data.");
  }
};

export const getMaintenanceProblems = async (maintenanceProblemId, dbName) => {
  const requestXml = `
    <requestCriteria>
        <dbName>${dbName}</dbName>
        <serviceName>retrieveMaintenanceProblems</serviceName>
        <remoteprimarykeys>${maintenanceProblemId}</remoteprimarykeys>
    </requestCriteria>
  `;
  const username = "PZC4duhSVF4=";
  const password = "fyptLBVQVTdP2IHKsL5iLg==";
  const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');

  return await fetchDataFromApi("http://localhost:3000/api/Yardi/maintenance/getMaintenanceProblemsService", requestXml, basicAuth);
};

export const getMaintenanceRequests = async (maintenanceRequestsId, unitId, dbName) => {
  const requestXml = `
    <requestCriteria>
        <dbName>${dbName}</dbName>
        <serviceName>retrieveMaintenanceRequests</serviceName>
        <openWorkOrdersOnly></openWorkOrdersOnly>
        <remoteprimarykeys>${maintenanceRequestsId}</remoteprimarykeys>
        <unitRemotePrimaryKeys>${unitId}</unitRemotePrimaryKeys>
    </requestCriteria>
  `;
  const username = "PZC4duhSVF4=";
  const password = "fyptLBVQVTdP2IHKsL5iLg==";
  const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');

  return await fetchDataFromApi("http://localhost:3000/api/Yardi/maintenance/getMaintenanceRequestsService", requestXml, basicAuth);
};

export const getMaintenanceStatuses = async (maintenanceStatusesId, dbName) => {
  const requestXml = `
    <requestCriteria>
        <dbName>${dbName}</dbName>
        <serviceName>retrieveMaintenanceProblems</serviceName>
        <remoteprimarykeys>${maintenanceStatusesId}</remoteprimarykeys>
    </requestCriteria>
  `;
  const username = "PZC4duhSVF4=";
  const password = "fyptLBVQVTdP2IHKsL5iLg==";
  const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');

  return await fetchDataFromApi("http://localhost:3000/api/Yardi/maintenance/getMaintenanceStatusesService", requestXml, basicAuth);
};

export const getMaintenancePriorities = async (dbName) => {
  const requestXml = `
    <requestCriteria>
        <dbName>${dbName}</dbName>
        <serviceName>retrieveMaintenanceProblems</serviceName>
    </requestCriteria>
  `;
  const username = "PZC4duhSVF4=";
  const password = "fyptLBVQVTdP2IHKsL5iLg==";
  const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');

  return await fetchDataFromApi("http://localhost:3000/api/Yardi/maintenance/getMaintenancePrioritiesService", requestXml, basicAuth);
};

export const getChargeCodes = async (ChargeCodesId, dbBackupFromDate, customerStatus, dbName) => {
  const requestXml = `
    <requestCriteria>
        <dbName>${dbName}</dbName>
        <serviceName>retrieveMaintenanceProblems</serviceName>
        <propertyRemotePrimaryKeys>${ChargeCodesId}</propertyRemotePrimaryKeys>
        <dbBackupFromDate>${dbBackupFromDate}</dbBackupFromDate>
        <customerStatusWithFullLedger>${customerStatus}</customerStatusWithFullLedger>
    </requestCriteria>
  `;
  const username = "PZC4duhSVF4=";
  const password = "fyptLBVQVTdP2IHKsL5iLg==";
  const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');

  return await fetchDataFromApi("http://localhost:3000/api/Yardi/payments/getChargeCodesService", requestXml, basicAuth);
};

export const getMappingDataService = async (propertyRemotePrimaryKeys, entityname, dbName) => {
  const requestXml = `
    <requestCriteria>
      <dbName>${dbName}</dbName>
      <serviceName>retrieveMappingData</serviceName>
      <entityname>${entityname}</entityname>
      <propertyRemotePrimaryKeys>${propertyRemotePrimaryKeys}</propertyRemotePrimaryKeys>
    </requestCriteria>
  `;

  const username = "PZC4duhSVF4="; 
  const password = "fyptLBVQVTdP2IHKsL5iLg=="; 
  const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');

  return await fetchDataFromApi("http://localhost:3000/api/Yardi/diagnostics/getMappingDataService", requestXml, basicAuth);
};

export const getCustomersService = async (propertyRemotePrimaryKey, isSsnTruncated, includeLedger, customerStatus, pullActivityLog, dbBackupFromDate, dbName) => {
  const requestXml = `
    <requestCriteria>
      <dbName>${dbName}</dbName>
      <serviceName>retrieveCustomer</serviceName>
      <propertyRemotePrimaryKey>${propertyRemotePrimaryKey}</propertyRemotePrimaryKey>
      <isSsnTruncated>${isSsnTruncated}</isSsnTruncated>
      <includeLedger>${includeLedger}</includeLedger>
      <customerStatus>${customerStatus}</customerStatus>
      <pullActivityLog>${pullActivityLog}</pullActivityLog>
      <dbBackupFromDate>${dbBackupFromDate}</dbBackupFromDate>
    </requestCriteria>
  `;

  const username = "PZC4duhSVF4=";
  const password = "fyptLBVQVTdP2IHKsL5iLg==";
  const basicAuth = Buffer.from(`${username}:${password}`).toString('base64');

  return await fetchDataFromApi("http://localhost:3000/api/Yardi/customers/getCustomersService", requestXml, basicAuth);
};

const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'My API',
      version: '1.0.0',
      description: 'API documentation',
    },
    servers: [
      {
        url: 'http://localhost:3000',
      },
    ],
  },
  apis: ['./routes/*.js'],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
export { swaggerDocs, swaggerUi };