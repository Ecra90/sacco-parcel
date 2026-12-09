import React, { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

import Login from "./Login";

import Dashboard from "./pages/Dashboard";
import RegisterParcel from "./pages/RegisterParcel";
import AllParcels from "./pages/AllParcels";
import TrackParcel from "./pages/TrackParcel";
import Branches from "./pages/Branches";
import Vehicles from "./pages/Vehicles";
import Customers from "./pages/Customers";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Payments from "./pages/Payments";
import ParcelHistory from "./pages/ParcelHistory";
import VehicleTracking from "./pages/VehicleTracking";
import DriverTracking from "./pages/DriverTracking";
import VehicleLocationHistory from "./pages/VehicleLocationHistory";
import VehicleRouteHistory from "./pages/VehicleRouteHistory";
import Assistant from "./pages/Assistant";
import Communications from "./pages/Communications";

import "./App.css";

const API = "http://localhost:5000/api";

function AppContent() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // CHECK EXISTING LOGIN SESSION

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await fetch(`${API}/me`, {
          credentials: "include",
        });

        if (response.ok) {
          const result = await response.json();

          if (result.success) {
            setUser(result.user);
          }
        }
      } catch (error) {
        console.error("Session check error:", error);
      } finally {
        setCheckingSession(false);
      }
    };

    checkSession();
  }, []);

  // HANDLE LOGIN

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
  };

  // HANDLE LOGOUT

  const handleLogout = async () => {
    try {
      await fetch(`${API}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setUser(null);
    }
  };

  if (checkingSession) {
    return (
      <div className="app-loading">
        <h2>Loading SACCO Parcel System...</h2>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/*"
        element={
          user ? (
            <div className="app-container">
              <Sidebar onLogout={handleLogout} />

              <main className="main-content">
                <Header
                  user={user}
                  onLogout={handleLogout}
                />

                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/register-parcel" element={<RegisterParcel />} />
                  <Route path="/parcels" element={<AllParcels />} />
                  <Route path="/track-parcel" element={<TrackParcel />} />
                  <Route path="/branches" element={<Branches />} />
                  <Route path="/vehicles" element={<Vehicles />} />
                  <Route path="/customers" element={<Customers />} />
                  <Route path="/reports" element={<Reports />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/payments" element={<Payments />} />
                  <Route path="/parcel-history" element={<ParcelHistory />} />
                  <Route path="/vehicle-tracking" element={<VehicleTracking />} />
                  <Route path="/driver-tracking" element={<DriverTracking />} />
                  <Route path="/vehicle-location-history" element={<VehicleLocationHistory />} />
                  <Route
                    path="/vehicle-route-history"
                    element={<VehicleRouteHistory />}
                  />
                  <Route path="/assistant" element={<Assistant />} />
                  <Route path="/communications" element={<Communications />} />
                  <Route
                    path="*"
                    element={<Navigate to="/dashboard" replace />}
                  />
                </Routes>
              </main>
            </div>
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;