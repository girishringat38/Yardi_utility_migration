const fs = require('fs');
const path = require('path');
const {credentials} = require('./src/controllers/Internal/UpdateConfigController');

module.exports = {
    credentials,
    API_INTERNAL_AUTH_TOKEN: "4d0b219516a4e93ed8b833116f4446240cdca73fe309f1d62deed7f00d189bf5",
    storage: {
        database_connection: path.join(__dirname, 'storage/dbConnections.json'),
      },
      sqlConfig: {
        user: 'sa',
        password: '%Q2w3e4',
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
          encrypt: false,
          trustServerCertificate: true,
          requestTimeout: 600000
        },
        development:{
          host:'0.0.0.0',
          port:8090,
          project:{
              token:'token123456789'
          }
        } 
      }
};
