const ConfigurationServices = require("../../services/Internal/ConfigurationServices");

class ConfigurationController {
  static async getDatabaseConnections(req, res) {
    try {
      const dbConnectionDetails =
        await ConfigurationServices.getDatabaseConnectionDetails();
      res.status(200).json(dbConnectionDetails);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ConfigurationController;