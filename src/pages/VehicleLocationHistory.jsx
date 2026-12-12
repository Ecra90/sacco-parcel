import React, { useEffect, useState } from "react";
import { History, RefreshCw } from "lucide-react";

const API = "http://localhost:5000/api";

function VehicleLocationHistory() {
  const [vehicles, setVehicles] = useState([]);
  const [registrationNumber, setRegistrationNumber] = useState("");
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // LOAD AVAILABLE VEHICLES

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const response = await fetch(`${API}/tracking/vehicles`, {
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Could not load vehicles.");
        }

        const data = await response.json();

        if (data.success) {
          setVehicles(data.vehicles || []);
        } else {
          throw new Error(data.message || "Could not load vehicles.");
        }
      } catch (err) {
        console.error("Vehicle loading error:", err);
        setError(err.message || "Could not load vehicles.");
      }
    };

    fetchVehicles();
  }, []);

  // FETCH VEHICLE LOCATION HISTORY

  const fetchHistory = async () => {
    if (!registrationNumber) {
      setError("Please select a vehicle.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/tracking/history/${encodeURIComponent(registrationNumber)}`,
        {
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Could not load location history."
        );
      }

      setLocations(data.locations || []);
    } catch (err) {
      console.error("Location history error:", err);
      setError(err.message);
      setLocations([]);
    } finally {
      setLoading(false);
    }
  };

  // PAGE

  return (
    <div className="location-history-page">

      <div className="location-history-header">
        <div>
          <h1>Vehicle Location History</h1>
          <p>Review previously recorded vehicle GPS positions.</p>
        </div>

        <History size={32} />
      </div>

      <div className="location-history-filter">

        <label>Select Vehicle</label>

        <select
          value={registrationNumber}
          onChange={(e) => {
            setRegistrationNumber(e.target.value);
            setLocations([]);
            setError("");
          }}
        >
          <option value="">Choose vehicle</option>

          {vehicles.map((vehicle) => (
            <option
              key={vehicle.registration_number}
              value={vehicle.registration_number}
            >
              {vehicle.registration_number}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={fetchHistory}
          disabled={loading}
        >
          <RefreshCw size={17} />
          {loading ? "Loading..." : "Load History"}
        </button>

      </div>

      {error && (
        <p className="location-history-error">
          {error}
        </p>
      )}

      <div className="location-history-table-container">

        <table className="location-history-table">

          <thead>
            <tr>
              <th>Date & Time</th>
              <th>Latitude</th>
              <th>Longitude</th>
              <th>Speed (km/h)</th>
              <th>Accuracy (m)</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (
              <tr>
                <td colSpan="5" className="location-history-empty">
                  Loading location history...
                </td>
              </tr>
            ) : locations.length === 0 ? (
              <tr>
                <td colSpan="5" className="location-history-empty">
                  Select a vehicle and load its location history.
                </td>
              </tr>
            ) : (
              locations.map((location, index) => (
                <tr key={location.id || index}>
                  <td>
                    {location.recorded_at
                      ? new Date(location.recorded_at).toLocaleString()
                      : "N/A"}
                  </td>

                  <td>{location.latitude ?? "N/A"}</td>

                  <td>{location.longitude ?? "N/A"}</td>

                  <td>{location.speed_kmh ?? "N/A"}</td>

                  <td>{location.accuracy_m ?? "N/A"}</td>
                </tr>
              ))
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default VehicleLocationHistory;