import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "./api";
import "./admin-login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const login = async event => {
    event.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Email and password required");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/api/auth/login", {
        email,
        password
      });

      localStorage.setItem("token", res.data.token);

      // ✅ FIXED: SPA navigation (HashRouter-safe)
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid login");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login-page">
      <a className="admin-login-back" href="#/">← Return to portfolio</a>
      <form className="admin-login-card" onSubmit={login}>
        <p className="admin-login-kicker"><span /> VCELEB / PRIVATE STUDIO</p>
        <h1>Admin<br /><em>access.</em></h1>
        <p className="admin-login-copy">Sign in to manage the showreel and studio settings.</p>
        {error && <p className="admin-login-error" role="alert">{error}</p>}
        <label htmlFor="admin-email">Email address</label>
        <input id="admin-email" type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
        <label htmlFor="admin-password">Password</label>
        <input id="admin-password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required />
        <button type="submit" disabled={loading}>{loading ? "Connecting…" : "Enter the studio ↗"}</button>
        <p className="admin-login-foot">AUTHORIZED ACCESS ONLY <span>·</span> V / 26</p>
      </form>
    </main>
  );
}

export default Login;
