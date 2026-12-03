import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import AdminLayout from "./AdminLayout";
import AdminChangePassword from "./AdminChangePassword";
import AdminShowreel from "./AdminShowreel";
import PrivateRoute from "./PrivateRoute";

export default function App() {
  return (
    <Routes>
      {/* PUBLIC */}
      <Route path="/" element={<Home />} />
      <Route path="/admin/login" element={<Login />} />

      {/* ADMIN */}
      <Route
        path="/admin"
        element={
          <PrivateRoute>
            <AdminLayout />
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="showreel" replace />} />
        <Route path="dashboard" element={<Navigate to="/admin/showreel" replace />} />
        <Route path="celebs" element={<Navigate to="/admin/showreel" replace />} />
        <Route path="bookings" element={<Navigate to="/admin/showreel" replace />} />
        <Route path="change-password" element={<AdminChangePassword />} />
        <Route path="showreel" element={<AdminShowreel />} />
      </Route>

      {/* FALLBACK */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
