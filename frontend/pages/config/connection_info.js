import React, { useState, useEffect } from "react";
import Header from "../../components/Header";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import axios from "axios";
import { useRouter } from "next/router";
import { DB_CONNECTION_TYPES, DB_CONNECTION_VERSIONS } from "../constants";

function ConnectionInfo() {
  const [formData, setFormData] = useState({
    database_type: "",
    version: "",
    server_name: "",
    database_name: "",
    username: "",
    password: "",
    id: "",
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const router = useRouter();
  const { id } = router.query;

  const validateForm = () => {
    const newErrors = {};
    if (!formData.version || 0 == formData.version)
      newErrors.version = "Version is required";
    if (!formData.database_type || 0 == formData.database_type)
      newErrors.database_type = "Database Type is required";
    return newErrors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const getConnectionInfoDetailsById = async () => {
    if (id) {
      try {
        const response = await axios
          .get(`${process.env.API_BASE_URL}/internal/connection-info/${id}`)
          .then((res) => {
            const responseData = res.data;
            return responseData;
          })
          .catch((error) => {
            setFormError("Error:" + error);
          });

        if (
          !response.status ||
          undefined == response.status ||
          undefined == response.data
        ) {
          setFormError("Could not read the data recieved. ");
        } else {
          let dbConnectionUsername = response.data.DatabaseUId.split("~..~");
          setFormData({
            database_type:
              response.data.DbType && 0 != response.data.DbType
                ? response.data.DbType
                : "",
            version:
              response.data.YardiSystemType &&
              0 != response.data.YardiSystemType
                ? response.data.YardiSystemType
                : "",
            server_name: response.data.DatabaseServer
              ? response.data.DatabaseServer
              : "",
            database_name: response.data.DatabaseName
              ? response.data.DatabaseName
              : "",
            username: dbConnectionUsername[0] ? dbConnectionUsername[0] : "",
            password: response.data.DatabasePwd
              ? response.data.DatabasePwd
              : "",
            id: response.data.Id ? response.data.Id : id,
          });
        }
        console.log(formData);
      } catch (err) {
        setFormError("Please check the connection Id or try again later.");
      }
    }
  };

  useEffect(() => {
    getConnectionInfoDetailsById();
  }, [id]);

  const handleSubmitConnectionDetails = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    try {
      let response;
      if (formData.id) {
        response = await axios
          .put(
            `${process.env.API_BASE_URL}/internal/connection-info/${formData.id}`,
            formData
          )
          .then((res) => {
            const responseData = res.data;
            return responseData;
          })
          .catch((error) => {
            console.error("Error:", error);
            setFormError("An error occurred. Please try again.");
          });
      } else {
        response = await axios
          .post(
            `${process.env.API_BASE_URL}/internal/connection-info`,
            formData
          )
          .then((res) => {
            const responseData = res.data;
            return responseData;
          })
          .catch((error) => {
            console.error("Error:", error);
            setFormError("An error occurred. Please try again.");
          });
      }

      if (!response.status || undefined == response.status) {
        setFormError(response.message);
      } else {
        router.push("/config/settings");
      }
    } catch (err) {
      console.log(err);
      setFormError("An error occurred. Please try again.");
    }
  };

  const handleDeleteConnectionDetails = async (e) => {
    e.preventDefault();

    try {
      let response;
      if (formData.id) {
        response = await axios
          .delete(
            `${process.env.API_BASE_URL}/internal/connection-info/${formData.id}`,
            formData
          )
          .then((res) => {
            const responseData = res.data;
            return responseData;
          })
          .catch((error) => {
            console.error("Error:", error);
            setFormError("An error occurred. Please try again.");
          });
      }

      if (!response.status || undefined == response.status) {
        setFormError(response.message);
      } else {
        router.push("/config/settings");
      }
    } catch (err) {
      console.log(err);
      setFormError("An error occurred. Please try again.");
    }
  };

  const viewGeneralSettings = () => {
    router.push("/config/settings");
  };

  return (
    <div className="content content-width-350">
      <Header titleText="Connection Info" />
      <main className="mainComponent">
        <form
          className="formContent"
          id="dbSettings"
          onSubmit={handleSubmitConnectionDetails}
        >
          {formError && <div className="error_message">{formError}</div>}
          {errors.database_type && (
            <div className="error_message">{errors.database_type}</div>
          )}
          {errors.version && (
            <div className="error_message">{errors.version}</div>
          )}
          <div className="form_input form_input_justify_end">
            <label htmlFor="database_type">Database Type:</label>
            <select
              name="database_type"
              id="database_type"
              value={formData.database_type}
              onChange={handleInputChange}
            >
              <option value="0">select database type</option>
              {Object.keys(DB_CONNECTION_TYPES).length > 0 ? (
                Object.entries(DB_CONNECTION_TYPES).map(
                  ([value, label], index) => (
                    <option key={index} value={value}>
                      {label}
                    </option>
                  )
                )
              ) : (
                <option value="0">No data option</option>
              )}
            </select>
          </div>
          <div className="form_input form_input_justify_end">
            <label htmlFor="version">Version:</label>
            <select
              name="version"
              id="version"
              value={formData.version}
              onChange={handleInputChange}
            >
              <option value="0">select version</option>
              {Object.keys(DB_CONNECTION_VERSIONS).length > 0 ? (
                Object.entries(DB_CONNECTION_VERSIONS).map(
                  ([value, label], index) => (
                    <option key={index} value={value}>
                      {label}
                    </option>
                  )
                )
              ) : (
                <option value="0">No data option</option>
              )}
            </select>
          </div>

          <Input
            classes="form_input form_input_justify_end"
            label="Server"
            type="text"
            name="server_name"
            value={formData.server_name}
            onChange={handleInputChange}
            isRequired={true}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Database Name"
            type="text"
            name="database_name"
            value={formData.database_name}
            onChange={handleInputChange}
            isRequired={true}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Username"
            type="text"
            name="username"
            value={formData.username}
            onChange={handleInputChange}
            isRequired={true}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Password"
            type="text"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
          />
          <Input
            classes=""
            label=""
            type="hidden"
            name="id"
            value={formData.id}
            onChange={handleInputChange}
          />
          <Button
            classes="form_input_button_bar text_align_center bg-none"
            type="submit"
            value="Save"
          />
          <Button
            classes="form_input_button_bar text_align_center bg-none"
            type="button"
            value="Cancel"
            onClick={viewGeneralSettings}
          />
        </form>
      </main>
    </div>
  );
}

export default ConnectionInfo;
