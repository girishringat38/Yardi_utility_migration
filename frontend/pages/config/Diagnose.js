import React, { useState, useEffect } from "react";
import Header from "../../components/Header";
import SubTitle from "../../components/common/SubTitle";
import Button from "../../components/common/Button";
import Link from "next/link";
import axios from "axios";
import withAuth from "../../utils/withAuth";


function Diagnose({token}) {
  const defaultQueryTimeout = 30000;
  const defaultConnectionTimeout = 2400;
  const defaultMaximumConnectionPoolSize = 120;
  const defaultDisableConnectionPooling = false;
  
  const [QueryTimeout, setQueryTimeout] = useState(defaultQueryTimeout);
  const [ConnectionTimeout, setConnectionTimeout] = useState(defaultConnectionTimeout);
  const [MaximumConnectionPoolSize, setMaximumConnectionPoolSize] = useState(defaultMaximumConnectionPoolSize); 
  const [Disable_Connection_Pooling, setDisable_Connection_Pooling] = useState(defaultDisableConnectionPooling);
  const [UpSertQueryTimeout, setUpSertQueryTimeout] = useState(30000);
  const [ApplicationConnectionPoolName, setApplicationConnectionPoolName] = useState('psolutions');
  const [CacheCustomerInformation, setCacheCustomerInformation] = useState(false);
  const [CacheArTransactions, setCacheArTransactions] = useState(false);
  const [CacheUnitInformation, setCacheUnitInformation] = useState(false);
  const [DontZipCacheObjects, setDontZipCacheObjects] = useState(false);
  const [DontStorePaymentIdsOnDisk, setDontStorePaymentIdsOnDisk] = useState(false);
  const [EnableMutex, setEnableMutex] = useState(false);
  const [CustomMaxRequestLength, setCustomMaxRequestLength] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [logFiles, setLogFiles] = useState([]);
  const [isErrorLogModalOpen, setIsErrorLogModalOpen] = useState(false);
  const [errorLogFiles, setErrorLogFiles] = useState([]);
  const [isUpdateLogModalOpen, setIsUpdateLogModalOpen] = useState(false);
  const [updateLogFiles, setUpdateLogFiles] = useState([]);
  const apiAuthToken = token;

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get(`${process.env.API_BASE_URL}/internal/get-saved-settings`, {
          headers: {
            Authorization: `Bearer ${apiAuthToken}`,
          },
        });
        const settings = response.data;
        setQueryTimeout(settings.advanceSettings.QueryTimeout || defaultQueryTimeout);
        setConnectionTimeout(settings.advanceSettings.ConnectionTimeout || defaultConnectionTimeout);
        setMaximumConnectionPoolSize(settings.advanceSettings.MaximumConnectionPoolSize || defaultMaximumConnectionPoolSize);
        setDisable_Connection_Pooling(settings.advanceSettings.Disable_Connection_Pooling || defaultDisableConnectionPooling);
        setUpSertQueryTimeout(settings.advanceSettings.UpSertQueryTimeout || 30000);
        setApplicationConnectionPoolName(settings.advanceSettings.ApplicationConnectionPoolName || 'psolutions');
        setCacheCustomerInformation(settings.advanceSettings.CacheCustomerInformation || false);
        setCacheArTransactions(settings.advanceSettings.CacheArTransactions || false);
        setCacheUnitInformation(settings.advanceSettings.CacheUnitInformation || false);
        setDontZipCacheObjects(settings.advanceSettings.DontZipCacheObjects || false);
        setDontStorePaymentIdsOnDisk(settings.advanceSettings.DontStorePaymentIdsOnDisk || false);
        setEnableMutex(settings.advanceSettings.EnableMutex || false);
        setCustomMaxRequestLength(settings.advanceSettings.CustomMaxRequestLength || '');
      } catch (error) {
        console.error('Error fetching settings:', error);
        //alert('Failed to fetch settings');
      }
    };

    fetchSettings();
  }, [apiAuthToken]);


  const handleSave = async () => {  
    try {
      const response = await axios.post(`${process.env.API_BASE_URL}/internal/SaveConfig/Advance`, {
        QueryTimeout,
        ConnectionTimeout,
        Disable_Connection_Pooling,
        MaximumConnectionPoolSize,
        UpSertQueryTimeout,
        ApplicationConnectionPoolName,
        CacheCustomerInformation,
        CacheArTransactions,
        CacheUnitInformation,
        DontZipCacheObjects,
        DontStorePaymentIdsOnDisk,
        EnableMutex,
        CustomMaxRequestLength
      },
      {
        headers: {
          Authorization: `Bearer ${apiAuthToken}`,
        },
      });
       
    } catch (error) {
      console.error('Error saving configuration:', error);
      //alert('Failed to save configuration');
    }
  };

  const fetchLogFiles = async () => {
    try {
      const response = await axios.get(`${process.env.API_BASE_URL}/internal/sql-log`, 
      {
        headers: {
          Authorization: `Bearer ${apiAuthToken}`,
        },
      });
      setLogFiles(response.data);
    } catch (error) {
      console.error('Error fetching log files:', error);
    }
  };

  const openLogModal = async () => {
    await fetchLogFiles();
    setIsModalOpen(true);
  };

  const downloadLogFile = async (filename) => {
    try {
        const response = await axios.get(`${process.env.API_BASE_URL}/internal/sql-log?filename=${filename}`, {
            responseType: 'blob', // Important for downloading files
            headers: {
                Authorization: `Bearer ${apiAuthToken}`,
            },
        });
  
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename); 
        document.body.appendChild(link);
        link.click(); 
        link.remove();
      } 
    catch (error) {
        console.error('Error downloading log file:', error);
    }
  };

  const fetchErrorLogFiles = async () => {
    try {
      const response = await axios.get(`${process.env.API_BASE_URL}/internal/error-log`, 
      {
        headers: {
          Authorization: `Bearer ${apiAuthToken}`,
        },
      });
      setErrorLogFiles(response.data);
    } catch (error) {
      console.error('Error fetching error log files:', error);
    }
  };

  const openErrorLogModal = async () => {
    await fetchErrorLogFiles();
    setIsErrorLogModalOpen(true);
  };

  const downloadErrorLogFile = async (filename) => {
    try {
        const response = await axios.get(`${process.env.API_BASE_URL}/internal/error-log?filename=${filename}`, {
            responseType: 'blob', // Important for downloading files
            headers: {
                Authorization: `Bearer ${apiAuthToken}`,
            },
        });
  
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename); 
        document.body.appendChild(link);
        link.click();
        link.remove(); 
      } 
    catch (error) {
        console.error('Error downloading log file:', error);
    }
  };

  const fetchUpdateLogFiles = async () => {
    try {
      const response = await axios.get(`${process.env.API_BASE_URL}/internal/update-log`,
      {
        headers: {
          Authorization: `Bearer ${apiAuthToken}`,
        },
      });
      setUpdateLogFiles(response.data);
    } catch (error) {
      console.error('Error fetching update log files:', error);
    }
  };

  const openUpdateLogModal = async () => {
    await fetchUpdateLogFiles();
    setIsUpdateLogModalOpen(true);
  };

  const downloadUpdateLogFile = async (filename) => {
    try {
        const response = await axios.get(`${process.env.API_BASE_URL}/internal/update-log?filename=${filename}`, {
            responseType: 'blob', // Important for downloading files
            headers: {
                Authorization: `Bearer ${apiAuthToken}`,
            },
        });
  
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename); 
        document.body.appendChild(link);
        link.click(); 
        link.remove(); 
      } 
    catch (error) {
        console.error('Error downloading log file:', error);
    }
  };

  return (
    <div className="content content-width-400">
      <Header titleText="Diagnose" />
      <main className="mainComponent">   
        <div style={{ textAlign: "right" }}>
          <Link href="/config/logout">Logout</Link>
        </div>   
        <Link href="/config/settings">Back</Link>
        <SubTitle extraClass="subTitleLeft" titleText="Download Logs" />

        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>         
            <label style={{ marginRight: '40px' }}>Click to Download Sql Log</label>
            <Button
              type="button"
              name="Click to Download Sql Log"
              value="Download"
              classes="form_input_button_bar text_align_center bg-none"     
              onClick={openLogModal}    
            />                    
        </div>

       {isModalOpen && (
          <div className="modal">
            <div className="modal-content">
              <span className="close" onClick={() => setIsModalOpen(false)}>&times;</span>
              <h2>SQL Log File to Download</h2>
              <ul>
                {logFiles.map((file, index) => (
                  <li key={index}>
                    {file}
                    <Button
                      type="button"
                      name={`download_${file}`}
                      value="Download"
                      classes="form_input_button_bar text_align_center bg-none"
                      onClick={() => downloadLogFile(file)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>         
            <label style={{ marginRight: '30px' }}>Click to Download Error Log</label>
            <Button
              type="button"
              name="Click to Download Error Log"
              value="Download"
              classes="form_input_button_bar text_align_center bg-none"   
              onClick={openErrorLogModal}      
            />                    
        </div>

        {/* Modal for listing error log files */}
        {isErrorLogModalOpen && (
          <div className="modal">
            <div className="modal-content">
              <span className="close" onClick={() => setIsErrorLogModalOpen(false)}>&times;</span>
              <h2>Error Log File to Download</h2>
              <ul>
                {errorLogFiles.map((file, index) => (
                  <li key={index}>
                    {file}
                    <Button
                      type="button"
                      name={`download_${file}`}
                      value="Download"
                      classes="form_input_button_bar text_align_center bg-none"
                      onClick={() => downloadErrorLogFile(file)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>         
            <label style={{ marginRight: '20px' }}>Click to Download Update Log</label>
            <Button
              type="button"
              name="Click to Download Update Log"
              value="Download"
              classes="form_input_button_bar text_align_center bg-none"
              onClick={openUpdateLogModal}          
            />                    
        </div>

        {/* Modal for listing update log files */}
        {isUpdateLogModalOpen && (
          <div className="modal">
            <div className="modal-content">
              <span className="close" onClick={() => setIsUpdateLogModalOpen(false)}>&times;</span>
              <h2>Update Log File to Download</h2>
              <ul>
                {updateLogFiles.map((file, index) => (
                  <li key={index}>
                    {file}
                    <Button
                      type="button"
                      name={`download_${file}`}
                      value="Download"
                      classes="form_input_button_bar text_align_center bg-none"
                      onClick={() => downloadUpdateLogFile(file)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        <SubTitle extraClass="subTitleLeft" titleText="Advanced Settings (Contact PSI before you change this)" />
        <div style={{ textAlign: "right" }}>
        <div>
            <label htmlFor="Default_Query_Timeout">Default Query Timeout (secs):</label>
            <input
              type="text"
              id="Default_Query_Timeout"
              name="Default_Query_Timeout"
              style={{ width: '90px', height: '15px' }}
              value={QueryTimeout}
              onChange={(e) => setQueryTimeout(e.target.value)}
            />
         </div>
          <div>
            <label htmlFor="UpSert_Query_Timeout">UpSert Query Timeout (secs):</label>
            <input
              type="text"
              id="UpSert_Query_Timeout"
              name="UpSert_Query_Timeout"
              style={{ width: '90px', height: '15px' }}
              value={UpSertQueryTimeout}
              onChange={(e) => setUpSertQueryTimeout(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Default_Connection_Timeout">Default Connection Timeout (secs):</label>
            <input
              type="text"
              id="Default_Connection_Timeout"
              name="Default_Connection_Timeout"
              style={{ width: '90px', height: '15px' }}
              value={ConnectionTimeout}
              onChange={(e) => setConnectionTimeout(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Disable_Connection_Pooling">Disable Connection Pooling:</label>
            <input
              type="checkbox"
              id="Disable_Connection_Pooling"
              name="Disable_Connection_Pooling"
              checked={Disable_Connection_Pooling}
              onChange={(e) => setDisable_Connection_Pooling(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Maximum_Connection_Pool_Size:">Maximum Connection Pool Size:</label>
            <input
              type="text"
              id="Maximum_Connection_Pool_Size"
              name="Maximum_Connection_Pool_Size" 
              style={{ width: '90px', height: '15px' }}   
              value={MaximumConnectionPoolSize}          
              onChange={(e) => setMaximumConnectionPoolSize(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Application_Connection_Pool_Name">Application Connection Pool Name:</label>
            <input
              type="text"
              id="Application_Connection_Pool_Name"
              name="Application_Connection_Pool_Name"
              style={{ width: '90px', height: '15px' }}
              value={ApplicationConnectionPoolName}
              onChange={(e) => setApplicationConnectionPoolName(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="Cache_Customer_Information">Cache Customer Information:</label>
            <input
              type="checkbox"
              id="Cache_Customer_Information"
              name="Cache_Customer_Information"
              checked={CacheCustomerInformation}
              onChange={(e) => setCacheCustomerInformation(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Cache_Ar_Transactions">Cache Ar Transactions:</label>
            <input
              type="checkbox"
              id="Cache_Ar_Transactions"
              name="Cache_Ar_Transactions"
              checked={CacheArTransactions}
              onChange={(e) => setCacheArTransactions(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Cache_Unit_Information">Cache Unit Information:</label>
            <input
              type="checkbox"
              id="Cache_Unit_Information"
              name="Cache_Unit_Information"
              checked={CacheUnitInformation}
              onChange={(e) => setCacheUnitInformation(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Dont_Zip_Cache_Objects">Don't Zip Cache Objects:</label>
            <input
              type="checkbox"
              id="Dont_Zip_Cache_Objects"
              name="Dont_Zip_Cache_Objects"
              checked={DontZipCacheObjects}
              onChange={(e) => setDontZipCacheObjects(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Dont_Store_Payment_Ids_On_Disk">Don't Store Payment Ids on Disk:</label>
            <input
              type="checkbox"
              id="Dont_Store_Payment_Ids_On_Disk"
              name="Dont_Store_Payment_Ids_On_Disk"
              checked={DontStorePaymentIdsOnDisk}
              onChange={(e) => setDontStorePaymentIdsOnDisk(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Enable_Mutex">Enable Mutex:</label>
            <input
              type="checkbox"
              id="Enable_Mutex"
              name="Enable_Mutex"
              checked={EnableMutex}
              onChange={(e) => setEnableMutex(e.target.checked)}
            />
          </div>
          <div>
            <label htmlFor="Custom_Max_Request_Length">Custom Max Request Length:</label>
            <input
              type="text"
              id="Custom_Max_Request_Length"
              name="Custom_Max_Request_Length"
              style={{ width: '90px', height: '15px' }}
              value={CustomMaxRequestLength}
              onChange={(e) => setCustomMaxRequestLength(e.target.value)}
            />
          </div>
        </div>         

        <Button
          type="button"
          name="saveImageButton"
          value="Save"
          classes="form_input_button_bar text_align_right bg-none"  
          onClick={handleSave}        
        />
      </main>
    </div>       
    )
}
export default withAuth(Diagnose);
