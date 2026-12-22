
import { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import { UserContext } from "../context/usercontext.jsx";
import "../Signin.css";

function Signin() {
  const navigate = useNavigate();

  // UserContext se loginUser function lena
  const { loginUser } = useContext(UserContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Login form submit
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    // Email validation
    const cleanEmail = email.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(cleanEmail)) {
      setError("Please enter a valid email address!");
      return;
    }

    // Password validation
    if (!password.trim()) {
      setError("Password is required!");
      return;
    }

    try {
      setLoading(true);

      // Backend login API
      const response = await API.post("/auth/login", {
        email: cleanEmail,
        password,
      });

      // Token save karna
      localStorage.setItem("token", response.data.token);

      // User ko Context mein save karna
      loginUser(response.data.user);

      // Login successful: Dashboard open
      navigate("/home", { replace: true });

    } catch (err) {
      console.log("Login error:", err);

      setError(
        err.response?.data?.message ||
        "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-page">
      <div className="signin-card">

        <h1 className="signin-logo">Instagram</h1>

        <p className="signin-heading">
          Welcome Back!
        </p>

        <p className="signin-subtitle">
          Login to connect with your friends.
        </p>

        <form onSubmit={handleLogin}>

          {/* Email */}
          <div className="signin-input-group">
            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {/* Password */}
          <div className="signin-input-group">
            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {/* Error message */}
          {error && (
            <p className="signin-error">
              {error}
            </p>
          )}

          {/* Login button */}
          <button
            type="submit"
            className="signin-button"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Sign In"}
          </button>

        </form>

        {/* Signup link */}
        <p className="signin-footer">
          Don't have an account?{" "}
          <Link to="/signup">Sign Up</Link>
        </p>

      </div>
    </div>
  );
}

export default Signin;
