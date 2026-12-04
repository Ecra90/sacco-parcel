import React, { useState } from "react";

import {
  Search,
  Package,
  MapPin,
  Calendar,
  User,
  Phone,
  Clock,
  CheckCircle
} from "lucide-react";

function TrackParcel() {
  const [trackingNumber, setTrackingNumber] = useState("");
  const [parcel, setParcel] = useState(null);
  const [parcelHistory, setParcelHistory] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // ==========================================
  // TRACK PARCEL FROM FLASK BACKEND
  // ==========================================

  const handleTrack = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setParcel(null);
    setParcelHistory([]);

    try {
      const [parcelsResponse, historyResponse] = await Promise.all([
        fetch("http://127.0.0.1:5000/api/parcels"),
        fetch("http://127.0.0.1:5000/api/parcel-history")
      ]);

      const parcelsData = await parcelsResponse.json();
      const historyData = await historyResponse.json();

      if (!parcelsResponse.ok || !parcelsData.success) {
        throw new Error("Could not retrieve parcel information.");
      }

      if (!historyResponse.ok || !historyData.success) {
        throw new Error("Could not retrieve parcel history.");
      }

      // Find parcel using tracking number
      const foundParcel = parcelsData.parcels.find(
        (item) =>
          item.tracking_number?.toLowerCase() ===
          trackingNumber.trim().toLowerCase()
      );

      if (!foundParcel) {
        setError(
          "Parcel not found. Please check your tracking number."
        );
        return;
      }

      // Convert database fields to React field names
      const formattedParcel = {
        id: foundParcel.id,
        trackingNumber: foundParcel.tracking_number,
        senderName: foundParcel.sender_name,
        senderPhone: foundParcel.sender_phone,
        recipientName: foundParcel.recipient_name,
        recipientPhone: foundParcel.recipient_phone,
        description: foundParcel.description,
        parcelType: foundParcel.parcel_type,
        weight: foundParcel.weight,
        origin: foundParcel.origin,
        destination: foundParcel.destination,
        vehicle: foundParcel.vehicle,
        expectedArrivalDate: foundParcel.expected_arrival_date,
        expectedArrivalTime: foundParcel.expected_arrival_time,
        status: foundParcel.status,
        registrationDate: foundParcel.registration_date
      };

      setParcel(formattedParcel);

      // Retrieve history belonging to this parcel
      const filteredHistory = historyData.history
        .filter(
          (record) =>
            record.tracking_number?.toLowerCase() ===
            foundParcel.tracking_number.toLowerCase()
        )
        .map((record) => ({
          id: record.id,
          previousStatus: record.previous_status,
          newStatus: record.new_status,
          activity: record.activity,
          date: record.created_at
            ? new Date(record.created_at).toLocaleString()
            : "N/A"
        }));

      setParcelHistory(filteredHistory);

    } catch (err) {
      console.error("PARCEL TRACKING ERROR:", err);

      setError(
        err.message || "Something went wrong while tracking your parcel."
      );

    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (value) => {
    if (!value) return "Not provided";

    const date = new Date(value);

    if (isNaN(date.getTime())) return value;

    return date.toLocaleString();
  };

  return (
    <div className="track-parcel-page">

      <div className="track-heading">
        <h1>Track Your Parcel</h1>

        <p>
          Enter your tracking number to check your parcel's details and status.
        </p>
      </div>

      <div className="tracking-search-card">

        <div className="tracking-icon">
          <Package size={35} />
        </div>

        <h2>Parcel Tracking</h2>

        <p>
          Enter the tracking number provided during registration.
        </p>

        <form onSubmit={handleTrack} className="tracking-form">

          <input
            type="text"
            placeholder="e.g. SACCO-12345678"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>

            <Search size={18} />

            {loading ? "Searching..." : "Track Parcel"}

          </button>

        </form>

        {error && (
          <div className="tracking-error">
            {error}
          </div>
        )}

      </div>

      {/* ======================================
          TRACKING RESULTS
      ====================================== */}

      {parcel && (

        <div className="tracking-result">

          {/* Tracking Header */}

          <div className="tracking-result-heading">

            <div>
              <span>TRACKING NUMBER</span>
              <h2>{parcel.trackingNumber}</h2>
            </div>

            <span className="status-badge">
              {parcel.status}
            </span>

          </div>

          {/* Parcel Details */}

          <div className="tracking-details-grid">

            <div className="tracking-detail">
              <User size={20} />

              <div>
                <small>Sender</small>
                <strong>{parcel.senderName}</strong>
                <span>{parcel.senderPhone || "Not provided"}</span>
              </div>
            </div>

            <div className="tracking-detail">
              <User size={20} />

              <div>
                <small>Recipient</small>
                <strong>{parcel.recipientName}</strong>
                <span>{parcel.recipientPhone || "Not provided"}</span>
              </div>
            </div>

            <div className="tracking-detail">
              <MapPin size={20} />

              <div>
                <small>Origin</small>
                <strong>{parcel.origin}</strong>
              </div>
            </div>

            <div className="tracking-detail">
              <MapPin size={20} />

              <div>
                <small>Destination</small>
                <strong>{parcel.destination}</strong>
              </div>
            </div>

            <div className="tracking-detail">
              <Package size={20} />

              <div>
                <small>Parcel Description</small>
                <strong>{parcel.description || "Not provided"}</strong>

                <span>
                  {parcel.parcelType || "Not specified"} -{" "}
                  {parcel.weight ?? "N/A"} KG
                </span>
              </div>
            </div>

            <div className="tracking-detail">
              <Calendar size={20} />

              <div>
                <small>Expected Arrival</small>

                <strong>
                  {parcel.expectedArrivalDate || "Not provided"}
                </strong>

                <span>
                  {parcel.expectedArrivalTime || ""}
                </span>
              </div>
            </div>

            <div className="tracking-detail">
              <Phone size={20} />

              <div>
                <small>Vehicle Registration</small>
                <strong>{parcel.vehicle || "Not assigned"}</strong>
              </div>
            </div>

            <div className="tracking-detail">
              <Calendar size={20} />

              <div>
                <small>Registration Date</small>

                <strong>
                  {formatDate(parcel.registrationDate)}
                </strong>
              </div>
            </div>

          </div>

          {/* ======================================
              PARCEL MOVEMENT HISTORY
          ====================================== */}

          <div className="tracking-progress">

            <h3>
              <Clock size={20} />
              Parcel Movement History
            </h3>

            <div className="journey-line">

              {/* Registration */}

              <div className="journey-point active">

                <span>
                  <CheckCircle size={16} />
                </span>

                <div>
                  <strong>Parcel Registered</strong>

                  <small>
                    {formatDate(parcel.registrationDate)}
                  </small>
                </div>

              </div>

              {/* Recorded Status Changes */}

              {parcelHistory.map((record) => (

                <div
                  className="journey-point active"
                  key={record.id}
                >

                  <span>
                    <CheckCircle size={16} />
                  </span>

                  <div>
                    <strong>{record.newStatus}</strong>

                    <small>
                      {record.activity}
                    </small>

                    <small>
                      {record.date}
                    </small>
                  </div>

                </div>

              ))}

              {/* Current Parcel Status */}

              {parcel.status === "Pending" && (

                <div className="journey-point">

                  <span></span>

                  <div>
                    <strong>Awaiting Dispatch</strong>

                    <small>
                      Your parcel is awaiting dispatch.
                    </small>
                  </div>

                </div>

              )}

              {parcel.status === "In Transit" && (

                <div className="journey-point">

                  <span></span>

                  <div>
                    <strong>Awaiting Delivery</strong>

                    <small>
                      Your parcel is on its way.
                    </small>
                  </div>

                </div>

              )}

              {parcel.status === "Delivered" && (

                <div className="journey-point active">

                  <span>
                    <CheckCircle size={16} />
                  </span>

                  <div>
                    <strong>Delivery Completed</strong>

                    <small>
                      Your parcel has been delivered.
                    </small>
                  </div>

                </div>

              )}

            </div>

          </div>

        </div>

      )}

    </div>
  );
}

export default TrackParcel;
