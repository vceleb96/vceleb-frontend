import { Link, Outlet, useNavigate } from "react-router-dom";

export default function AdminLayout() {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/admin/login");
  };

  return (
    <div className="admin-layout" style={{ padding: 16, maxWidth: 1200, margin: "auto" }}>
      <div className="admin-layout-heading"><div><span>VCELEB / PRIVATE STUDIO</span><h2>Admin panel</h2></div><Link to="/">View portfolio ↗</Link></div>

      <nav
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: 12,
          marginBottom: 20
        }}
      >
        <Link to="/admin/showreel">Videos &amp; categories</Link>
        <Link to="/admin/change-password">Change Password</Link>
        <button onClick={logout}>Logout</button>
      </nav>

      <Outlet />
    </div>
  );
}
