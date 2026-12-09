import React, { useState, useEffect } from "react";
import { Search, Package } from "lucide-react";

function AllParcels() {
  const [parcels, setParcels] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  // Load parcels from MySQL through Flask
  const fetchParcels = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/parcels"
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load parcels.");
      }

      // Convert database field names to React field names
      const formattedParcels = result.parcels.map((parcel) => ({
        id: parcel.id,
        trackingNumber: parcel.tracking_number,
        senderName: parcel.sender_name,
        senderPhone: parcel.sender_phone,
        recipientName: parcel.recipient_name,
        recipientPhone: parcel.recipient_phone,
        description: parcel.description,
        parcelType: parcel.parcel_type,
        weight: parcel.weight,
        origin: parcel.origin,
        destination: parcel.destination,
        vehicle: parcel.vehicle,
        expectedArrivalDate: parcel.expected_arrival_date,
        expectedArrivalTime: parcel.expected_arrival_time,
        registrationDate: parcel.registration_date,
        status: parcel.status,
      }));

      setParcels(formattedParcels);

    } catch (error) {
      console.error("Error loading parcels:", error);
      alert("Could not load parcels. Check your Flask backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchParcels();
  }, []);

  // Update parcel status in MySQL
  const handleStatusChange = async (trackingNumber, newStatus) => {
    const parcel = parcels.find(
      (item) => item.trackingNumber === trackingNumber
    );

    if (!parcel || parcel.status === newStatus) return;

    const previousStatus = parcel.status;

    // Update the screen immediately
    setParcels((currentParcels) =>
      currentParcels.map((item) =>
        item.trackingNumber === trackingNumber
          ? { ...item, status: newStatus }
          : item
      )
    );

    try {
      const response = await fetch(
        `http://localhost:5000/api/parcels/${encodeURIComponent(
          trackingNumber
        )}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Status update failed.");
      }

    } catch (error) {
      console.error("Status update error:", error);

      // Restore previous status if the update fails
      setParcels((currentParcels) =>
        currentParcels.map((item) =>
          item.trackingNumber === trackingNumber
            ? { ...item, status: previousStatus }
            : item
        )
      );

      alert("Could not update parcel status. Please try again.");
    }
  };

  // Search parcels
  const filteredParcels = parcels.filter((parcel) => {
    const search = searchTerm.toLowerCase();

    return (
      parcel.trackingNumber?.toLowerCase().includes(search) ||
      parcel.senderName?.toLowerCase().includes(search) ||
      parcel.recipientName?.toLowerCase().includes(search) ||
      parcel.destination?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="all-parcels-page">

      <div className="parcels-heading">
        <div>
          <h1>All Parcels</h1>
          <p>View and manage all registered parcels.</p>
        </div>

        <div className="parcel-total">
          <Package size={20} />
          <span>{parcels.length} Total Parcels</span>
        </div>
      </div>

      <div className="parcels-toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by tracking number, sender or recipient..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="parcels-table-container">
        <table className="parcels-table">
          <thead>
            <tr>
              <th>Tracking Number</th>
              <th>Sender</th>
              <th>Recipient</th>
              <th>Destination</th>
              <th>Parcel Type</th>
              <th>Registration Date</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="empty-parcels">
                  Loading parcels...
                </td>
              </tr>
            ) : filteredParcels.length > 0 ? (
              filteredParcels.map((parcel) => (
                <tr key={parcel.trackingNumber}>
                  <td className="tracking-number">
                    {parcel.trackingNumber}
                  </td>

                  <td>
                    <strong>{parcel.senderName}</strong>
                    <small>{parcel.senderPhone}</small>
                  </td>

                  <td>
                    <strong>{parcel.recipientName}</strong>
                    <small>{parcel.recipientPhone}</small>
                  </td>

                  <td>
                    {parcel.origin} → {parcel.destination}
                  </td>

                  <td>{parcel.parcelType}</td>

                  <td>
                    {parcel.registrationDate
                      ? new Date(parcel.registrationDate).toLocaleDateString()
                      : ""}
                  </td>

                  <td>
                    <select
                      className={`status-select ${parcel.status
                        .toLowerCase()
                        .replace(" ", "-")}`}
                      value={parcel.status}
                      onChange={(e) =>
                        handleStatusChange(
                          parcel.trackingNumber,
                          e.target.value
                        )
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Transit">In Transit</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-parcels">
                  <Package size={35} />
                  <p>
                    {searchTerm
                      ? "No matching parcels found."
                      : "No parcels registered yet."}
                  </p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}

export default AllParcels;