const SaveConfigServices = require("../../services/Internal/SaveConfigServices");

class SaveConfigController {

    static async getSaveConfigs(req, res) {
        try {
           const saveConfig  = await SaveConfigServices.getSaveConfigsDetails(req.body);
           res.status(200).json(saveConfig );
       } catch (error) {
           res.status(500).json({ error: error.message });
       }
   }

   static async getSaveAdvanceConfigs(req, res) {
       try {
           const SaveConfig = await SaveConfigServices.getSaveAdvanceConfigsDetails(req.body);
           res.status(200).json(SaveConfig);
       } catch (error) {
           res.status(500).json({ error: error.message });
       }
   }

   static async getSavedSettings(req, res) {
    try {
        const settings = await SaveConfigServices.getSavedSettings();
        res.status(200).json(settings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

    static async handleSqlLogRequest(req, res) {
        try {
            const result = await SaveConfigServices.handleSqlLogRequest(req);
            if (typeof result === 'string') {                
                res.download(result, req.query.filename, (err) => {
                    if (err) {
                        res.status(404).json({ message: 'File not found' });
                    }
                });
            } else {                
                res.status(200).json(result);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async handleErrorLogRequest(req, res) {
        try {
            const result = await SaveConfigServices.handleErrorLogRequest(req);
            if (typeof result === 'string') {                
                res.download(result, req.query.filename, (err) => {
                    if (err) {
                        res.status(404).json({ message: 'File not found' });
                    }
                });
            } else {                
                res.status(200).json(result);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    static async handleUpdateLogRequest(req, res) {
        try {
            const result = await SaveConfigServices.handleUpdateLogRequest(req);
            if (typeof result === 'string') {                
                res.download(result, req.query.filename, (err) => {
                    if (err) {
                        res.status(404).json({ message: 'File not found' });
                    }
                });
            } else {                
                res.status(200).json(result);
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }
}
module.exports = SaveConfigController;


