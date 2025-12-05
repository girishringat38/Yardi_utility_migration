const AuthenticateServices = require("../../services/Internal/AuthenticateServices");

class AuthenticateController {
  static async authenticateUser(req, res) {
    const reqUsername = req.body.username;
    const reqPassword = req.body.password;
    const authType = req.body.auth_type || 'auth'; 

    if (!reqUsername || typeof reqUsername !== 'string') {
      res.status(400).json({ status: false, error: "Username field is required!" });
      return;
    }

    if (!reqPassword || typeof reqPassword !== 'string') {
      res.status(400).json({ status: false, error: "Password field is required!" });
      return;
    }

    if (!['auth', 'integration'].includes(authType)) {
      res.status(400).json({ status: false, error: "Invalid authentication type!" });
      return;
    }

    try {
      const isUserAuthenticated = await AuthenticateServices.authenticate(
        reqUsername,
        reqPassword,
        authType
      );

      res.status(200).json(isUserAuthenticated);
    } catch (error) {
      res.status(500).json({ status: false, error: error.message });
    }
  }
}
module.exports = AuthenticateController;