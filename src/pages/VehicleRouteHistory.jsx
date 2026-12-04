import React, { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline
} from "react-leaflet";
import L from "leaflet";
import { Navigation, RefreshCw } from "lucide-react";
import "leaflet/dist/leaflet.css";

const API = "http://127.0.0.1:5000/api";

const routeIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function VehicleRouteHistory() {
  const [vehicles, setVehicles] = useState([]);
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/tracking/vehicles`, {
      credentials: "include"
    })
      .then(response => response.json())
      .then(data => {
        if (data.success) {
          setVehicles(data.vehicles || []);
        }
      })
      .catch(() => setError("Could not load vehicles."));
  }, []);

  const loadRoute = async () => {
    if (!registrationNumber) {
      setError("Please select a vehicle.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/tracking/history/${encodeURIComponent(registrationNumber)}`,
        { credentials: "include" }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not load route.");
      }

      setLocations(data.locations || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const routeCoordinates = [...locations]
    .reverse()
    .map(location => [
      Number(location.latitude),
      Number(location.longitude)
    ]);

  const validCoordinates = routeCoordinates.filter(
    ([latitude, longitude]) =>
      Number.isFinite(latitude) &&
      Number.isFinite(longitude) &&
      latitude >= -90 &&
      latitude <= 90 &&
      longitude >= -180 &&
      longitude <= 180
  );

  const mapCenter = validCoordinates.length
    ? validCoordinates[validCoordinates.length - 1]
    : [-0.0236, 37.9062];

  return (
    <div className="vehicle-route-page">
      <div className="vehicle-route-header">
        <div>
          <h1>Vehicle Route History</h1>
          <p>Visualize previously recorded vehicle movements.</p>
        </div>
        <Navigation size={32} />
      </div>

      <div className="vehicle-route-filter">
        <select
          value={registrationNumber}
          onChange={e => setRegistrationNumber(e.target.value)}
        >
          <option value="">Select Vehicle</option>
          {vehicles.map(vehicle => (
            <option
              key={vehicle.registration_number}
              value={vehicle.registration_number}
            >
              {vehicle.registration_number}
            </option>
          ))}
        </select>

        <button onClick={loadRoute} disabled={loading}>
          <RefreshCw size={17} />
          {loading ? "Loading..." : "View Route"}
        </button>
      </div>

      {error && <p className="vehicle-route-error">{error}</p>}

      <div className="vehicle-route-map-container">
        <MapContainer
          center={mapCenter}
          zoom={validCoordinates.length ? 13 : 6}
          className="vehicle-route-map"
          key={registrationNumber}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {validCoordinates.length > 0 && (
            <>
              <Polyline
                positions={validCoordinates}
                pathOptions={{
                  color: "#16a34a",
                  weight: 5
                }}
              />

              <Marker
                position={validCoordinates[0]}
                icon={routeIcon}
              >
                <Popup>Journey Start</Popup>
              </Marker>

              <Marker
                position={validCoordinates[validCoordinates.length - 1]}
                icon={routeIcon}
              >
                <Popup>Latest Recorded Position</Popup>
              </Marker>
            </>
          )}
        </MapContainer>
      </div>

      <div className="vehicle-route-summary">
        <h3>Journey Summary</h3>
        <p>Vehicle: {registrationNumber || "Not selected"}</p>
        <p>Recorded GPS points: {validCoordinates.length}</p>
        <p>
          Latest update: {locations.length
            ? new Date(locations[0].recorded_at).toLocaleString()
            : "No records loaded"}
        </p>
      </div>
    </div>
  );
}

export default VehicleRouteHistory;
