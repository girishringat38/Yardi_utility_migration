import React, { useState } from "react";
import Header from "../../components/Header";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import axios from "axios";
import { useRouter } from "next/router";
import jwt from "jwt-simple";
import Cookies from "js-cookie";


function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const router = useRouter();
  let _authType ;

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios
        .post(`${process.env.API_BASE_URL}/internal/authenticate-user`, {
          username: username,
          password: password,
        })
        .then((res) => {
          const responseData = res.data;
          _authType = responseData.data.auth_type; 
          sessionStorage.setItem('authType', _authType);  
          return responseData;
          
        })
        .catch((error) => {
          console.error("Error:", error);
          setError("An error occurred. Please try again.");
        });

      if (!response.status || undefined == response.status) {
        setError(response.message);
      } else {
        const payload = { username: username };
        handleLogin(payload);
        router.push("/config/settings");
      }
    } catch (err) {
      setError("An error occurred. Please try again...");
    }
  };

  const handleLogin = (param) => {
    setLoggedIn(true);
    let authToken = generateJwt(param);
    Cookies.set("AUTH_TOKEN", authToken, { expires: 1 });
    sessionStorage.setItem("isAuthenticated", true);
  };

  const generateJwt = (payloadParameters) => {
    let sharedToken = "4d0b219516a4e93ed8b833116f4446240cdca73fe309f1d62deed7f00d189bf5";//process.env.API_INTERNAL_AUTH_TOKEN;
    const jwToken = jwt.encode(payloadParameters, sharedToken);

    return jwToken;
  };

  return (
    <div className="content content-width-350">
      <Header titleText="Authentication" />
      <main className="mainComponent">
        <form className="formContent" id="loginForm" onSubmit={handleSubmit}>
          {error && <div className="error_message">{error}</div>}
          <Input
            classes="form_input form_input_justify_end"
            label="User Name"
            type="text"
            name="user_name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            isRequired={true}
          />
          <Input
            classes="form_input form_input_justify_end"
            label="Password"
            type="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            isRequired={true}
          />
          <Button
            classes="form_input_button_bar text_align_right padding-5"
            type="submit"
            value="Login"
          />
        </form>
      </main>
    </div>
  );
}
export default Login;
