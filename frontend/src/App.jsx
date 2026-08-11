import { BrowserRouter, Routes, Route } from "react-router-dom";

import LandingPage from "./pages/LandingPage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import Sites from "./pages/Sites";
import ChangePassword from "./pages/ChangePassword";
import ResourceReport from "./pages/ResourceReport";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route
          path="/"
          element={<LandingPage />}
        />

        {/* Login */}
        <Route
          path="/login"
          element={<Login />}
        />

        {/* Signup */}
        <Route
          path="/signup"
          element={<Signup />}
        />

        {/* Change Password */}
        <Route
          path="/change-password"
          element={<ChangePassword />}
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* Projects */}
        <Route
          path="/projects"
          element={<Projects />}
        />

        {/* Sites */}
        <Route
          path="/sites"
          element={<Sites />}
        />

        {/* Resource Report */}
        <Route
          path="/report"
          element={<ResourceReport />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;