const ConnectionInfoServices = require("../../services/Internal/ConnectionInfoServices");

class ConnectionInfoController {
  static async getConnectionInfoList(req, res) {
    try {
      const connectionInfoDetails =
        await ConnectionInfoServices.getConnectionInfoDetails();
      res.status(200).json(connectionInfoDetails);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async getConnectionInfoById(req, res) {
    const { id } = req.params;
    try {
      const connectionInfoDetails =
        await ConnectionInfoServices.getConnectionInfoDetails(id);
      res.status(200).json(connectionInfoDetails);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  static async insertOrUpdateConnectionInfoDetails(req, res) {
    const connectionId = undefined != req.params.id ? req.params.id : null;
    try {
      const responseParamters =
        await ConnectionInfoServices.insertOrUpdateConnectionInfoDetails(
          req.body,
          connectionId
        );
      res.status(200).json(responseParamters);
    } catch (error) {
      res.json(error);
    }
  }

  static async deleteConnectionInfoDetails(req, res) {
    const connectionId = undefined != req.params.id ? req.params.id : 0;
    try {
      const responseParamters =
        await ConnectionInfoServices.deleteConnectionInfoDetails(connectionId);
      res.status(200).json(responseParamters);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = ConnectionInfoController;
