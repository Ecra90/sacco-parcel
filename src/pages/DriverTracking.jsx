import React, { useState, useEffect, useRef } from "react";
import { MapPin, Navigation, Play, Square, Wifi } from "lucide-react";

const API = "http://127.0.0.1:5000/api";

function DriverTracking() {
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [tracking, setTracking] = useState(false);
  const [location, setLocation] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const watchId = useRef(null);

  const sendLocation = async (position) => {
    const coordinates = {
      registration_number: registrationNumber.trim(),
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      speed_kmh: position.coords.speed
        ? position.coords.speed * 3.6
        : 0,
      heading: position.coords.heading || 0,
      accuracy_m: position.coords.accuracy
    };

    setLocation(coordinates);

    try {
      const response = await fetch(`${API}/tracking/update-location`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(coordinates)
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Location update failed.");
      }

      setMessage("GPS location successfully updated.");
      setError("");
    } catch (err) {
      setError(err.message);
      setMessage("");
    }
  };

  const startTracking = () => {
    if (!registrationNumber.trim()) {
      setError("Enter your vehicle registration number.");
      return;
    }

    if (!navigator.geolocation) {
      setError("GPS is not supported by this browser.");
      return;
    }

    setError("");
    setMessage("Requesting GPS permission...");

    watchId.current = navigator.geolocation.watchPosition(
      sendLocation,
      (err) => {
        setError(err.message);
        setTracking(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 5000,
        timeout: 15000
      }
    );

    setTracking(true);
  };

  const stopTracking = () => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }

    setTracking(false);
    setMessage("GPS tracking stopped.");
  };

  useEffect(() => {
    return () => {
      if (watchId.current !== null) {
        navigator.geolocation.clearWatch(watchId.current);
      }
    };
  }, []);

  return (
    <div className="driver-tracking-page">
      <div className="driver-tracking-header">
        <div>
          <h1>Driver GPS Tracking</h1>
          <p>Share your vehicle's live location with SACCO management.</p>
        </div>
        <Navigation size={32} />
      </div>

      <div className="driver-tracking-card">
        <label>Vehicle Registration Number</label>

        <input
          type="text"
          value={registrationNumber}
          onChange={(e) => setRegistrationNumber(e.target.value)}
          placeholder="e.g. KDA 123A"
          disabled={tracking}
        />

        <div className="driver-tracking-actions">
          {!tracking ? (
            <button onClick={startTracking} className="start-tracking">
              <Play size={18} />
              Start GPS Tracking
            </button>
          ) : (
            <button onClick={stopTracking} className="stop-tracking">
              <Square size={18} />
              Stop Tracking
            </button>
          )}
        </div>

        {tracking && (
          <div className="tracking-active">
            <Wifi size={18} />
            GPS tracking is active
          </div>
        )}

        {message && <p className="driver-success">{message}</p>}
        {error && <p className="driver-error">{error}</p>}
      </div>

      {location && (
        <div className="driver-location-card">
          <h2>
            <MapPin size={20} />
            Current GPS Position
          </h2>

          <p>Latitude: {location.latitude}</p>
          <p>Longitude: {location.longitude}</p>
          <p>Speed: {Number(location.speed_kmh).toFixed(2)} km/h</p>
          <p>Accuracy: {location.accuracy_m} metres</p>
        </div>
      )}
    </div>
  );
}

export default DriverTracking;