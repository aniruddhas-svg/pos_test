
import { useState } from "react";
import { useNavigate } from "react-router-dom";

import LoginForm from "../components/LoginForm";
import { postApiData, API_ENDPOINTS } from "../services/api";

function Login() {
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const payload = {
        username: loginId.trim(),
        password: password
      };

      const data = await postApiData(
        API_ENDPOINTS.LOGIN,
        payload
      );

      if (data.success) {
        localStorage.setItem("token", data.accessToken);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("isLoggedIn", "true");

        navigate("/pos");
      } else {
        setError(data.message || "Invalid login credentials");
      }

    } catch (error) {
      console.error("Login Error:", error);
      setError(error.message || "Login failed. Please try again.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginForm
      loginId={loginId}
      setLoginId={setLoginId}
      password={password}
      setPassword={setPassword}
      loading={loading}
      error={error}
      onLogin={handleLogin}
    />
  );
}

export default Login;
