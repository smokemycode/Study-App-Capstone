import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useForm } from "../hooks/useForm.js";
import TextField from "../components/TextField.jsx";
import Alert from "../components/Alert.jsx";
import Logo from "../components/Logo.jsx";
import { GoogleLogin } from "@react-oauth/google";

export default function WelcomePage() {
  const { user, login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const { values, handleChange } = useForm({
    email: "",
    password: "",
    remember: true,
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(values.email, values.password, values.remember);
      navigate("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle(credentialResponse) {
    setError('');
    try {
      await googleLogin(credentialResponse.credential, values.remember);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-page">
      <Logo size="large" />
      <h1>Welcome to StudyForge</h1>
      <p className="muted">Sign in to keep studying.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <Alert>{error}</Alert>
        <TextField
          label="Email"
          name="email"
          type="email"
          value={values.email}
          onChange={handleChange}
          required
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={handleChange}
          required
        />
        <label className="checkbox">
          <input
            type="checkbox"
            name="remember"
            checked={values.remember}
            onChange={handleChange}
          />
          Keep me signed in
        </label>
        <button type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <p className='auth-divider'>or</p>
      <div className='google-btn'>
        <GoogleLogin
          onSuccess={handleGoogle}
          onError={() => setError('Google sign-in failed. Try again.')}
          theme='filled_blue'
          shape='rectangular'
          size='large'
          width='250'
          text='signin_with'
        />
      </div>
      <p className='auth-switch'>
        New here? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}
