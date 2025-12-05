import React, { useState, useEffect } from "react";
import Header from "../../components/Header";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import axios from "axios";
import { useRouter } from "next/router";
import SubTitle from "../../components/common/SubTitle";
import withAuth from "../../utils/withAuth";

function EditAccountInfo() {
  const [formData, setFormData] = useState({
    auth_username: "",
    auth_password: "",
    auth_confirm_password: "",
    integration_username: "",
    integration_password: "",
    integration_confirm_password: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const router = useRouter();

  useEffect(() => {
    loadCredentials();
  }, []);
  
  const loadCredentials = async () => {
    try {
      const response = await axios.get(`${process.env.API_BASE_URL}/internal/get-credentials`);
      if (response.status === 200) {
        const { auth, integration } = response.data;
        setFormData({
          ...formData,
          auth_username: auth.username,
          integration_username: integration.username,
        });
      }
    } catch (err) {
      console.error('Error loading credentials:', err);
      setFormError("Failed to load credentials. Please try again.");
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (
      ( formData.auth_password || formData.auth_confirm_password) &&
      (!formData.auth_username || !formData.auth_password || !formData.auth_confirm_password)
    ) {
      newErrors.auth = "All Entrata User fields are required";
    }
    if (formData.auth_password !== formData.auth_confirm_password) {
      newErrors.auth_confirm_password = "Entrata User passwords do not match";
    }
   
    if (
      ( formData.integration_password || formData.integration_confirm_password) &&
      (!formData.integration_username || !formData.integration_password || !formData.integration_confirm_password)
    ) {
      newErrors.integration = "All Integration Utility fields are required";
    }
    if (formData.integration_password !== formData.integration_confirm_password) {
      newErrors.integration_confirm_password = "Integration Utility passwords do not match";
    }
    return newErrors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      const endpoint = "/update-config"; 
      const payload = {
        ...(formData.auth_username && {
          auth_username: formData.auth_username,
          auth_password: formData.auth_password,
          auth_confirm_password: formData.auth_confirm_password,
        }),
        ...(formData.integration_username && {
          integration_username: formData.integration_username,
          integration_password: formData.integration_password,
          integration_confirm_password: formData.integration_confirm_password,
        }),
      };

      const response = await axios.put(
        `${process.env.API_BASE_URL}/internal${endpoint}`,
        payload
      );

      if (response.status === 200) {
        router.push("/config/settings");
      } else {
        setFormError(response.data.message || "An error occurred. Please try again.");
        console.error('Server response error:', response.data.message);
      }
    } catch (err) {
      console.error('Error occurred during API call:', err.response ? err.response.data : err.message);
      setFormError("An error occurred. Please try again.");
    }
  };

  const viewGeneralSettings = () => {
    router.push("/config/settings");
  };

  return (
    <div className="content content-width-350">
      <Header titleText="Account Setting" />
      <main className="mainComponent">
        <form className="formContent" id="authSetting" onSubmit={handleSubmit}>
          {formError && <div className="error_message">{formError}</div>}
          {errors.auth && <div className="error_message">{errors.auth}</div>}
          {errors.auth_confirm_password && <div className="error_message">{errors.auth_confirm_password}</div>}
          {errors.integration && <div className="error_message">{errors.integration}</div>}
          {errors.integration_confirm_password && <div className="error_message">{errors.integration_confirm_password}</div>}

          <SubTitle extraClass="subTitleRight" titleText="Entrata User" />
          <Input
            classes="form_input form_input_justify_end"
            label="Username"
            type="text"
            name="auth_username"
            value={formData.auth_username}
            onChange={handleInputChange}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Password"
            type="password"
            name="auth_password"
            value={formData.auth_password}
            onChange={handleInputChange}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Confirm Password"
            type="password"
            name="auth_confirm_password"
            value={formData.auth_confirm_password}
            onChange={handleInputChange}
          />

          <SubTitle extraClass="subTitleRight" titleText="Integration Utility" />
          <Input
            classes="form_input form_input_justify_end"
            label="Username"
            type="text"
            name="integration_username"
            value={formData.integration_username}
            onChange={handleInputChange}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Password"
            type="password"
            name="integration_password"
            value={formData.integration_password}
            onChange={handleInputChange}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Confirm Password"
            type="password"
            name="integration_confirm_password"
            value={formData.integration_confirm_password}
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
export default withAuth(EditAccountInfo);
