import React, { useEffect, useState } from "react";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const API = "http://127.0.0.1:5000/api";

const vehicleIcon = new L.Icon({
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

function MapUpdater({ vehicle }) {
    const map = useMap();

    useEffect(() => {
        if (
            vehicle &&
            vehicle.latitude !== null &&
            vehicle.longitude !== null
        ) {
            map.flyTo(
                [Number(vehicle.latitude), Number(vehicle.longitude)],
                14
            );
        }
    }, [vehicle, map]);

    return null;
}

function VehicleTracking() {
    const [vehicles, setVehicles] = useState([]);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchVehicles = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API}/tracking/vehicles`, {
                method: "GET",
                credentials: "include",
                cache: "no-store"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not load vehicles.");
            }

            const updatedVehicles = data.vehicles || [];

            setVehicles(updatedVehicles);

            if (selectedVehicle) {
                const updated = updatedVehicles.find(
                    vehicle =>
                        vehicle.registration_number ===
                        selectedVehicle.registration_number
                );

                setSelectedVehicle(updated || null);
            }
        } catch (err) {
            setError(err.message || "Unable to refresh vehicle locations.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVehicles();

        const interval = setInterval(fetchVehicles, 10000);

        return () => clearInterval(interval);

    }, []);

    const trackedVehicles = vehicles.filter(
        vehicle =>
            vehicle.latitude !== null &&
            vehicle.longitude !== null
    );

    const formatTime = value => {
        if (!value) return "No GPS update";

        return new Date(value).toLocaleString();

    };

    return (
        <div className="vehicle-tracking-page">
            <div className="tracking-heading">
                <div>
                    <h1>Live Vehicle Tracking</h1>
                    <p>Monitor your SACCO vehicles and their latest GPS positions.</p>
                </div>

                <button
                    type="button"
                    onClick={fetchVehicles}
                    disabled={loading}
                >
                    {loading ? "Refreshing..." : "Refresh Locations"}
                </button>
            </div>

            <div className="tracking-summary">
                <div className="tracking-stat">
                    <span>Total Vehicles</span>
                    <strong>{vehicles.length}</strong>
                </div>

                <div className="tracking-stat">
                    <span>GPS Tracked</span>
                    <strong>{trackedVehicles.length}</strong>
                </div>

                <div className="tracking-stat">
                    <span>Without GPS</span>
                    <strong>{vehicles.length - trackedVehicles.length}</strong>
                </div>
            </div>

            {error && <p className="tracking-error">{error}</p>}

            <div className="tracking-layout">
                <div className="tracking-map-container">
                    <MapContainer
                        center={[-0.0236, 37.9062]}
                        zoom={6}
                        scrollWheelZoom={true}
                        className="tracking-map"
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        {trackedVehicles.map(vehicle => (
                            <Marker
                                key={vehicle.registration_number}
                                position={[
                                    Number(vehicle.latitude),
                                    Number(vehicle.longitude)
                                ]}
                                icon={vehicleIcon}
                                eventHandlers={{
                                    click: () => setSelectedVehicle(vehicle)
                                }}
                            >
                                <Popup>
                                    <strong>{vehicle.registration_number}</strong>
                                    <p>Driver: {vehicle.driver_name || "Not assigned"}</p>
                                    <p>Status: {vehicle.status}</p>
                                    <p>Speed: {vehicle.speed_kmh ?? "N/A"} km/h</p>
                                    <p>Last update: {formatTime(vehicle.recorded_at)}</p>
                                </Popup>
                            </Marker>
                        ))}

                        <MapUpdater vehicle={selectedVehicle} />
                    </MapContainer>
                </div>

                <div className="tracking-vehicle-list">
                    <h2>Vehicles</h2>

                    {loading ? (
                        <p>Loading vehicles...</p>
                    ) : vehicles.length === 0 ? (
                        <p>No vehicles registered.</p>
                    ) : (
                        vehicles.map(vehicle => (
                            <button
                                type="button"
                                key={vehicle.registration_number}
                                className={`tracking-vehicle-card ${selectedVehicle?.registration_number ===
                                        vehicle.registration_number
                                        ? "selected"
                                        : ""
                                    }`}
                                onClick={() => setSelectedVehicle(vehicle)}
                            >
                                <div className="tracking-card-top">
                                    <strong>{vehicle.registration_number}</strong>
                                    <span>{vehicle.status || "Unknown"}</span>
                                </div>

                                <p>{vehicle.vehicle_type || "Vehicle"}</p>
                                <p>Driver: {vehicle.driver_name || "Not assigned"}</p>
                                <p>
                                    {vehicle.latitude !== null
                                        ? "GPS location available"
                                        : "Waiting for GPS"}
                                </p>
                                <small>{formatTime(vehicle.recorded_at)}</small>
                            </button>
                        ))
                    )}
                </div>
            </div>
        </div>

    );
}

export default VehicleTracking;