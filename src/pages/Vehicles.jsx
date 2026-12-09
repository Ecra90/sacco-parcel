import React, { useState, useEffect } from "react";
import { Truck, Plus, Trash2, Pencil } from "lucide-react";

const API_URL = "http://localhost:5000/api/vehicles";

function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    registrationNumber: "",
    vehicleType: "",
    capacity: "",
    driverName: "",
    driverPhone: "",
    status: "Available",
  };

  const [form, setForm] = useState(emptyForm);

  // ==========================================
  // 1. FETCH VEHICLES FROM FLASK
  // ==========================================

  const fetchVehicles = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load vehicles.");
      }

      setVehicles(data.vehicles || []);

    } catch (error) {
      console.error("VEHICLE FETCH ERROR:", error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  // ==========================================
  // 2. HANDLE FORM INPUTS
  // ==========================================

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // 3. REGISTER OR UPDATE VEHICLE
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const vehicleData = {
      registration_number: form.registrationNumber,
      vehicle_type: form.vehicleType,
      capacity: form.capacity,
      driver_name: form.driverName,
      driver_phone: form.driverPhone,
      status: form.status,
    };

    try {
      const url = editingId
        ? `${API_URL}/${editingId}`
        : API_URL;

      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(vehicleData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Vehicle operation failed.");
      }

      alert(data.message);

      setForm(emptyForm);
      setEditingId(null);

      fetchVehicles();

    } catch (error) {
      console.error("VEHICLE SAVE ERROR:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // 4. EDIT VEHICLE
  // ==========================================

  const handleEdit = (vehicle) => {
    setForm({
      registrationNumber: vehicle.registration_number || "",
      vehicleType: vehicle.vehicle_type || "",
      capacity: vehicle.capacity ?? "",
      driverName: vehicle.driver_name || "",
      driverPhone: vehicle.driver_phone || "",
      status: vehicle.status || "Available",
    });

    setEditingId(vehicle.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // 5. DELETE VEHICLE
  // ==========================================

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this vehicle?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete vehicle.");
      }

      alert(data.message);

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }

      fetchVehicles();

    } catch (error) {
      console.error("VEHICLE DELETE ERROR:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // 6. DISPLAY VEHICLES
  // ==========================================

  return (
    <div className="vehicles-page">

      <div className="parcels-heading">
        <div>
          <h1>Vehicle Management</h1>
          <p>Register and manage SACCO delivery vehicles.</p>
        </div>

        <div className="parcel-total">
          <Truck size={20} />
          <span>{vehicles.length} Vehicles</span>
        </div>
      </div>

      {/* VEHICLE FORM */}

      <form className="vehicle-form" onSubmit={handleSubmit}>

        <h2>
          {editingId ? "Edit Vehicle" : "Register New Vehicle"}
        </h2>

        <div className="vehicle-form-grid">

          <input
            name="registrationNumber"
            placeholder="Registration Number"
            value={form.registrationNumber}
            onChange={handleChange}
            required
          />

          <select
            name="vehicleType"
            value={form.vehicleType}
            onChange={handleChange}
            required
          >
            <option value="">Select Vehicle Type</option>
            <option value="Van">Van</option>
            <option value="Truck">Truck</option>
            <option value="Pickup">Pickup</option>
            <option value="Motorcycle">Motorcycle</option>
            <option value="Bus">Bus</option>
          </select>

          <input
            name="capacity"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Capacity (kg)"
            value={form.capacity}
            onChange={handleChange}
            required
          />

          <input
            name="driverName"
            placeholder="Driver Name"
            value={form.driverName}
            onChange={handleChange}
            required
          />

          <input
            name="driverPhone"
            type="tel"
            placeholder="Driver Phone"
            value={form.driverPhone}
            onChange={handleChange}
            required
          />

          <select
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="Available">Available</option>
            <option value="On Route">On Route</option>
            <option value="Under Maintenance">Under Maintenance</option>
          </select>

        </div>

        <button type="submit" className="vehicle-submit">
          <Plus size={18} />
          {editingId ? "Update Vehicle" : "Register Vehicle"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
          >
            Cancel
          </button>
        )}

      </form>

      {/* VEHICLE TABLE */}

      <div className="parcels-table-container">

        <table className="parcels-table">

          <thead>
            <tr>
              <th>Registration</th>
              <th>Type</th>
              <th>Capacity</th>
              <th>Driver</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="7" className="empty-parcels">
                  Loading vehicles...
                </td>
              </tr>

            ) : vehicles.length > 0 ? (

              vehicles.map((vehicle) => (

                <tr key={vehicle.id}>

                  <td className="tracking-number">
                    {vehicle.registration_number}
                  </td>

                  <td>{vehicle.vehicle_type}</td>

                  <td>{vehicle.capacity} kg</td>

                  <td>{vehicle.driver_name}</td>

                  <td>{vehicle.driver_phone}</td>

                  <td>{vehicle.status}</td>

                  <td>

                    <button
                      type="button"
                      onClick={() => handleEdit(vehicle)}
                      title="Edit vehicle"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(vehicle.id)}
                      title="Delete vehicle"
                    >
                      <Trash2 size={16} />
                    </button>

                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="7" className="empty-parcels">
                  <Truck size={35} />
                  <p>No vehicles registered yet.</p>
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Vehicles;