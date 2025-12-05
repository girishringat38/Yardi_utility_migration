const PropertyServices = require("../../../services/External/Property/CGetPropertiesHandler");
const PropertyUnitsServices = require("../../../services/External/Property/CGetPropertyUnitsHandler");
const RentableItemsServices = require("../../../services/External/Property/CGetRentableItemsHandler");
const { authentication, logError, getDBConnectionDetailsDirect } = require("../../../utils/common");
const json2xml = require('json2xml');
const xml2js = require('xml2js');

class PropertyController {
  static async getProperties(req, res) {
    try {
      req.body = await PropertyController.getParsedata(req);
      const { remoteprimarykeys, dbName, isSimpleSearch, pullAmenities } = req.body;
      
      const isSimple = isSimpleSearch === true || isSimpleSearch === 'true' || 
                       isSimpleSearch === 1 || isSimpleSearch === '1';
      
      const shouldPullAmenities = pullAmenities === undefined || pullAmenities === null ? true : 
                                   (pullAmenities === true || pullAmenities === 'true' || 
                                    pullAmenities === 1 || pullAmenities === '1');
            
      if (!isSimple) {
        if (!remoteprimarykeys || remoteprimarykeys.trim() === '') {
          return res.status(400).json({ error: 'Property ID (remoteprimarykeys) is required' });
        }
      }
      
      const authHeader = req.headers['authorization'];

      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);
            
      let directDbName;
      try {
        directDbName = authentication.decrypt(dbName.trim());
      } catch (decryptError) {
        directDbName = dbName.trim();
      }

      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const properties = [];
    
      if (!isSimple) {
        const propertyIds = remoteprimarykeys
          .split(/[,~..~]+/)   
          .map(id => id.trim())
          .filter(id => id.length > 0);

        for (let propertyId of propertyIds) {
          const property = await PropertyServices.getPropertiesService(propertyId, false, dbConnectionDetails, shouldPullAmenities);
         
          if (!property || !property.getPropertiesServiceResult || !property.getPropertiesServiceResult.companyProperties) {
            continue;
          }
          properties.push(property.getPropertiesServiceResult.companyProperties);
        }
      } else {
        const property = await PropertyServices.getPropertiesService(null, true, dbConnectionDetails, shouldPullAmenities);       
        if (property && property.getPropertiesServiceResult && property.getPropertiesServiceResult.companyProperties) {
          properties.push(property.getPropertiesServiceResult.companyProperties);
        }
      }
      
      if (properties.length === 0) {
        return res.status(404).json({ error: 'Properties not found' });
      }

      const companyProperties = properties.flat();

      const propertiesList = companyProperties.map(prop => ({companyProperty: prop}));

      const xmlResponse = json2xml({
        getPropertiesServiceResult: {
          resultInfo: {
            successful: true,
            TimeTakenInSecs: '0.0000000',
            messages: ''
          },
          companyProperties: propertiesList 
        }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error details: ", error);
      
      if (error.message === '1Invalid username or password' || error.message === '2Invalid username or password') {
        return res.status(401).json({ error: 'Invalid username or password' });
      }
      logError("Error in getProperties controller: " + error.message);
      return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
  }

  static async getPropertyUnits(req, res) {
    try {
      req.body = await PropertyController.getParsedata(req);
      const { propertyRemotePrimaryKey, dbName, differentialQueue, differentialExtension, pullUnitStatusFromLeaseStatus } = req.body;
      
      if (!propertyRemotePrimaryKey || propertyRemotePrimaryKey.trim() === '') {
        return res.status(400).json({ error: 'Property ID (propertyRemotePrimaryKey) is required' });
      }
      
      const authHeader = req.headers['authorization'];

      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);
            
      let directDbName;
      try {
        directDbName = authentication.decrypt(dbName.trim());
      } catch (decryptError) {
        directDbName = dbName.trim();
      }

      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const diffQueue = differentialQueue || '';
      const diffExtension = differentialExtension || '0';
      
      const shouldPullUnitStatus = pullUnitStatusFromLeaseStatus === true || 
                                    pullUnitStatusFromLeaseStatus === 'true' || 
                                    pullUnitStatusFromLeaseStatus === 1 || 
                                    pullUnitStatusFromLeaseStatus === '1';

      const propertyUnits = [];
    
      const propertyIds = propertyRemotePrimaryKey
        .split(/[,~..~]+/)   
        .map(id => id.trim())
        .filter(id => id.length > 0);

      for (let propertyId of propertyIds) {
        const units = await PropertyUnitsServices.getPropertyUnitsService(
          propertyId, 
          diffQueue, 
          diffExtension,
          shouldPullUnitStatus,
          dbConnectionDetails
        );
       
        if (!units || !units.getPropertyUnitsServiceResult || !units.getPropertyUnitsServiceResult.propertyUnits) {
          continue;
        }
        propertyUnits.push(units.getPropertyUnitsServiceResult.propertyUnits);
      }
      
      if (propertyUnits.length === 0) {
        return res.status(404).json({ error: 'Property units not found' });
      }

      const allPropertyUnits = propertyUnits.flat();

      const propertyUnitsList = allPropertyUnits.map(unit => {
        const transformedUnit = { ...unit };
        
        if (transformedUnit.occupancyDetails && Array.isArray(transformedUnit.occupancyDetails)) {
          transformedUnit.occupancyDetails = transformedUnit.occupancyDetails.map(detail => ({
            occupancyDetail: detail
          }));
        }
        
        if (transformedUnit.amenities && Array.isArray(transformedUnit.amenities)) {
          transformedUnit.amenities = transformedUnit.amenities.map(amenity => ({
            amenity: amenity
          }));
        }
        
        if (transformedUnit.deposits && Array.isArray(transformedUnit.deposits)) {
          transformedUnit.deposits = transformedUnit.deposits.map(deposit => ({
            deposit: deposit
          }));
        }
        
        return { propertyUnit: transformedUnit };
      });

      const xmlResponse = json2xml({
        getPropertyUnitsServiceResult: {
          resultInfo: {
            successful: true,
            TimeTakenInSecs: '0.0000000',
            messages: '',
            containsHistoricalData: true
          },
          propertyUnits: propertyUnitsList 
        }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error details: ", error);
      
      if (error.message === '1Invalid username or password' || error.message === '2Invalid username or password') {
        return res.status(401).json({ error: 'Invalid username or password' });
      }
      logError("Error in getPropertyUnits controller: " + error.message);
      return res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
  }

  static async getRentableItems(req, res) {
    try {
      req.body = await PropertyController.getParsedata(req);
      const { propertyRemotePrimaryKey, dbName } = req.body;
      
      if (!propertyRemotePrimaryKey || propertyRemotePrimaryKey.trim() === '') {
        return res.status(400).json({ error: 'Property ID (propertyRemotePrimaryKey) is required' });
      }
      
      const authHeader = req.headers['authorization'];

      if (!authHeader) {
        return res.status(401).json({ error: 'Authorization header is required' });
      }

      const [usernameEncrypted, passwordEncrypted] = Buffer.from(authHeader.split(' ')[1], 'base64').toString().split(':');
      const username = authentication.decrypt(usernameEncrypted);
      const password = authentication.decrypt(passwordEncrypted);
            
      let directDbName;
      try {
        directDbName = authentication.decrypt(dbName.trim());
      } catch (decryptError) {
        directDbName = dbName.trim();
      }

      const dbConnectionDetails = getDBConnectionDetailsDirect(directDbName);

      if (!username || !password) {
        return res.status(401).json({ error: 'Invalid username or password' });
      }

      const rentableItems = await RentableItemsServices.getRentableItemsService(
        propertyRemotePrimaryKey,
        dbConnectionDetails
      );

      if (!rentableItems || !rentableItems.getRentableItemsServiceResult) {
        return res.status(404).json({ error: 'Rentable items not found' });
      }

      const rentableItemsTypes = rentableItems.getRentableItemsServiceResult.rentableItemsTypes || [];

      const rentableItemsTypesList = rentableItemsTypes.map(itemType => {
        const transformedItemType = { ...itemType };
        
        if (transformedItemType.rentableItems && Array.isArray(transformedItemType.rentableItems)) {
          transformedItemType.rentableItems = transformedItemType.rentableItems.map(item => ({
            rentableItem: item
          }));
        }
        
        if (transformedItemType.rentableItemSelection && Array.isArray(transformedItemType.rentableItemSelection)) {
          transformedItemType.rentableItemSelection = transformedItemType.rentableItemSelection.map(selection => ({
            rentableItemSelection: selection
          }));
        }
        
        return { rentableItemType: transformedItemType };
      });

      const xmlResponse = json2xml({
        getRentableItemsServiceResult: {
          resultInfo: {
            successful: true,
            TimeTakenInSecs: '0.0000000',
            messages: ''
          },
          rentableItemsTypes: rentableItemsTypesList 
        }
      });

      res.set('Content-Type', 'application/xml');
      res.send(xmlResponse);

    } catch (error) {
      console.error("Error details: ", error);
      
      if (error.message === '1Invalid username or password' || error.message === '2Invalid username or password') {
        return res.status(401).json({ error: 'Invalid username or password' });
      }
      logError("Error in getRentableItems controller: " + error.message);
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
module.exports = PropertyController;

