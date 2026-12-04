import React, { useState } from "react";

function RegisterParcel() {
  const initialFormData = {
    senderName: "",
    senderPhone: "",
    recipientName: "",
    recipientPhone: "",
    description: "",
    parcelType: "",
    weight: "",
    origin: "",
    destination: "",
    vehicle: "",
    expectedArrivalDate: "",
    expectedArrivalTime: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [trackingNumber, setTrackingNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setTrackingNumber("");

    const newTrackingNumber =
      "SACCO-" + Date.now().toString().slice(-8);

    const newParcel = {
      ...formData,
      trackingNumber: newTrackingNumber,
    };

    try {
      const response = await fetch(
        "http://127.0.0.1:5000/api/parcels",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(newParcel),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Parcel registration failed."
        );
      }

      setTrackingNumber(newTrackingNumber);

      alert("Parcel registered successfully!");

      setFormData(initialFormData);

    } catch (error) {
      console.error("Registration error:", error);

      alert(
        "Could not register parcel. Please check that the Flask backend is running and try again."
      );

    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(initialFormData);
    setTrackingNumber("");
  };

  return (
    <div className="register-page">

      <div className="page-heading">
        <div>
          <h1>Register New Parcel</h1>
          <p>Enter the sender, recipient and parcel information below.</p>
        </div>
      </div>

      {trackingNumber && (
        <div className="success-message">
          <h3>Parcel Registered Successfully!</h3>
          <p>Your tracking number is:</p>
          <strong>{trackingNumber}</strong>
        </div>
      )}

      <form className="parcel-form" onSubmit={handleSubmit}>

        {/* SENDER INFORMATION */}
        <div className="form-section">
          <h2>1. Sender Information</h2>

          <div className="form-grid">
            <div className="form-group">
              <label>Sender Full Name</label>
              <input
                type="text"
                name="senderName"
                value={formData.senderName}
                onChange={handleChange}
                placeholder="Enter sender's name"
                required
              />
            </div>

            <div className="form-group">
              <label>Sender Phone Number</label>
              <input
                type="tel"
                name="senderPhone"
                value={formData.senderPhone}
                onChange={handleChange}
                placeholder="e.g. 0712345678"
                required
              />
            </div>
          </div>
        </div>

        {/* RECIPIENT INFORMATION */}
        <div className="form-section">
          <h2>2. Recipient Information</h2>

          <div className="form-grid">
            <div className="form-group">
              <label>Recipient Full Name</label>
              <input
                type="text"
                name="recipientName"
                value={formData.recipientName}
                onChange={handleChange}
                placeholder="Enter recipient's name"
                required
              />
            </div>

            <div className="form-group">
              <label>Recipient Phone Number</label>
              <input
                type="tel"
                name="recipientPhone"
                value={formData.recipientPhone}
                onChange={handleChange}
                placeholder="e.g. 0723456789"
                required
              />
            </div>
          </div>
        </div>

        {/* PARCEL DETAILS */}
        <div className="form-section">
          <h2>3. Parcel Details</h2>

          <div className="form-grid">
            <div className="form-group">
              <label>Parcel Description</label>
              <input
                type="text"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="What is being transported?"
                required
              />
            </div>

            <div className="form-group">
              <label>Parcel Type</label>
              <select
                name="parcelType"
                value={formData.parcelType}
                onChange={handleChange}
                required
              >
                <option value="">Select parcel type</option>
                <option value="Documents">Documents</option>
                <option value="Electronics">Electronics</option>
                <option value="Clothing">Clothing</option>
                <option value="Food">Food Items</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Weight (KG)</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                placeholder="Enter weight"
                min="0.1"
                step="0.1"
                required
              />
            </div>
          </div>
        </div>

        {/* TRANSPORT INFORMATION */}
        <div className="form-section">
          <h2>4. Transport Information</h2>

          <div className="form-grid">
            <div className="form-group">
              <label>Origin Branch</label>
              <select
                name="origin"
                value={formData.origin}
                onChange={handleChange}
                required
              >
                <option value="">Select origin</option>
                <option value="Nairobi">Nairobi</option>
                <option value="Meru">Meru</option>
                <option value="Nakuru">Nakuru</option>
                <option value="Embu">Embu</option>
                <option value="Thika">Thika</option>
              </select>
            </div>

            <div className="form-group">
              <label>Destination Branch</label>
              <select
                name="destination"
                value={formData.destination}
                onChange={handleChange}
                required
              >
                <option value="">Select destination</option>
                <option value="Nairobi">Nairobi</option>
                <option value="Meru">Meru</option>
                <option value="Nakuru">Nakuru</option>
                <option value="Embu">Embu</option>
                <option value="Thika">Thika</option>
              </select>
            </div>

            <div className="form-group">
              <label>Vehicle Registration Number</label>
              <input
                type="text"
                name="vehicle"
                value={formData.vehicle}
                onChange={handleChange}
                placeholder="e.g. KDA 123A"
                required
              />
            </div>

            <div className="form-group">
              <label>Expected Arrival Date</label>
              <input
                type="date"
                name="expectedArrivalDate"
                value={formData.expectedArrivalDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Expected Arrival Time</label>
              <input
                type="time"
                name="expectedArrivalTime"
                value={formData.expectedArrivalTime}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="form-actions">
          <button
            type="button"
            className="reset-btn"
            onClick={handleReset}
            disabled={loading}
          >
            Clear Form
          </button>

          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register Parcel"}
          </button>
        </div>

      </form>
    </div>
  );
}

export default RegisterParcel;