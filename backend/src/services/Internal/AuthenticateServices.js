const config = require('../../../default.config');

class AuthenticateServices {
  static async authenticate(username, password, auth_type = 'auth') {
    let authValidUsername, authValidPassword, integrationValidUsername, integrationValidPassword ;
    const authCredentials = config.credentials[auth_type];
    const integrationCredentials = config.credentials['integration'];

    if (authCredentials || integrationCredentials) {
      authValidUsername = authCredentials.username;
      authValidPassword = authCredentials.password;
      integrationValidUsername = integrationCredentials.username;
      integrationValidPassword = integrationCredentials.password;
    } else {
      return {
        status: false,
        message: 'Invalid authentication type!',
      };
    }

    let isauthenticated = (authValidUsername === username && authValidPassword === password) ;
    if(!isauthenticated){
      isauthenticated=(integrationValidUsername === username && integrationValidPassword === password);
      if(isauthenticated){
      auth_type = 'integration';
      }
    }

    if (isauthenticated) {
      return {
        status: true,
        message: 'User authentication is successful.',
        data: {auth_type: auth_type},
      };
    }

    return {
      status: false,
      message: 'Invalid username or password!',
    };
  }
}
module.exports = AuthenticateServices;
