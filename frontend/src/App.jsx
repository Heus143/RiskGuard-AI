
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Layout from "./components/Layout";
import Protected from "./components/Protected";

import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Risks from "./pages/Risks";
import Controls from "./pages/Controls";
import DataQuality from "./pages/DataQuality";
import Audit from "./pages/Audit";
import Reports from "./pages/Reports";


// ==============================
// PROTECTED APPLICATION LAYOUT
// ==============================

function PrivateLayout() {
  return (
    <Protected>
      <Layout />
    </Protected>
  );
}


// ==============================
// APPLICATION ROUTES
// ==============================

export default function App() {
  return (
    <Routes>

      {/* Public Routes */}
      <Route
        path="/login"
        element={<Auth />}
      />

      <Route
        path="/register"
        element={<Auth mode="register" />}
      />


      {/* Protected Routes */}
      <Route element={<PrivateLayout />}>

        <Route
          path="/"
          element={<Dashboard />}
        />

        <Route
          path="/risks"
          element={<Risks />}
        />

        <Route
          path="/controls"
          element={<Controls />}
        />

        <Route
          path="/data-quality"
          element={<DataQuality />}
        />

        <Route
          path="/audit"
          element={<Audit />}
        />

        <Route
          path="/reports"
          element={<Reports />}
        />

      </Route>


      {/* Fallback Route */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}
