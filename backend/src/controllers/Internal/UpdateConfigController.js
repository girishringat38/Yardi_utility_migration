const fs = require('fs');
const path = require('path');
const credentialsPath = path.join(__dirname, '../../config/credentials.json');

let credentials;
const loadCredentials = () => {
  try {
    const data = fs.readFileSync(credentialsPath, 'utf8');
    credentials = JSON.parse(data);
  } catch (err) {
    console.error('Failed to read or parse credentials:', err);
    throw err; 
  }
};
loadCredentials();

const updateConfig = (req, res) => {
  const {
    auth_username,
    auth_password,
    auth_confirm_password,
    integration_username,
    integration_password,
    integration_confirm_password,
  } = req.body;

  if (auth_password || auth_confirm_password) {
    if (!auth_username || !auth_password || !auth_confirm_password) {
      return res.status(400).json({ message: 'All Entrata User fields are required' });
    }
    if (auth_password !== auth_confirm_password) {
      return res.status(400).json({ message: 'Entrata User passwords do not match' });
    }
    credentials.auth = {
      username: auth_username || credentials.auth.username,
      password: auth_password || credentials.auth.password,
    };
  }

  if (integration_password || integration_confirm_password) {
    if (!integration_username || !integration_password || !integration_confirm_password) {
      return res.status(400).json({ message: 'All Integration Utility fields are required' });
    }
    if (integration_password !== integration_confirm_password) {
      return res.status(400).json({ message: 'Integration Utility passwords do not match' });
    }
    credentials.integration = {
      username: integration_username || credentials.integration.username,
      password: integration_password || credentials.integration.password,
    };
  }

  fs.writeFile(credentialsPath, JSON.stringify(credentials, null, 2), (err) => {
    if (err) {
      console.error('Failed to save credentials:', err);
      return res.status(500).json({ message: 'Failed to save credentials' });
    }
    return res.status(200).json({ message: 'Credentials updated successfully' });
  });
};

const getCredentials = (req, res) => {
  return res.status(200).json(credentials);
};
module.exports = { updateConfig, getCredentials, credentials };

