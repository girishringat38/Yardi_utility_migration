const path = require("path");

module.exports = {
  env: {
    API_BASE_URL: process.env.API_BASE_URL || "http://localhost:3000/api",
  },
};
