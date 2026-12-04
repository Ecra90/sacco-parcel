import React, { useEffect, useState } from "react";
import { Search, History, Package } from "lucide-react";

function ParcelHistory() {
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load history from Flask backend
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://127.0.0.1:5000/api/parcel-history"
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Could not load parcel history.");
        }

        const formattedHistory = data.history.map((record) => ({
          id: record.id,
          trackingNumber: record.tracking_number,
          previousStatus: record.previous_status,
          newStatus: record.new_status,
          activity: record.activity,
          date: record.created_at
            ? new Date(record.created_at).toLocaleString()
            : "N/A",
        }));

        setHistory(formattedHistory);

      } catch (err) {
        console.error("Error loading parcel history:", err);
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  // Search history
  const filteredHistory = history.filter((record) => {
    const search = searchTerm.toLowerCase();

    return (
      record.trackingNumber?.toLowerCase().includes(search) ||
      record.previousStatus?.toLowerCase().includes(search) ||
      record.newStatus?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="all-parcels-page">

      <div className="parcels-heading">
        <div>
          <h1>Parcel History</h1>
          <p>Track every recorded parcel status update.</p>
        </div>

        <div className="parcel-total">
          <History size={20} />
          <span>{history.length} History Records</span>
        </div>
      </div>

      {/* Search */}
      <div className="parcels-toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by tracking number or status..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* History Table */}
      <div className="parcels-table-container">
        <table className="parcels-table">

          <thead>
            <tr>
              <th>Tracking Number</th>
              <th>Previous Status</th>
              <th>New Status</th>
              <th>Activity</th>
              <th>Date & Time</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="5" className="empty-parcels">
                  Loading parcel history...
                </td>
              </tr>

            ) : error ? (
              <tr>
                <td colSpan="5" className="empty-parcels">
                  {error}
                </td>
              </tr>

            ) : filteredHistory.length > 0 ? (

              filteredHistory.map((record) => (
                <tr key={record.id}>

                  <td className="tracking-number">
                    {record.trackingNumber}
                  </td>

                  <td>{record.previousStatus}</td>

                  <td>
                    <span
                      className={`status ${record.newStatus
                        .toLowerCase()
                        .replace(" ", "-")}`}
                    >
                      {record.newStatus}
                    </span>
                  </td>

                  <td>{record.activity}</td>

                  <td>{record.date}</td>

                </tr>
              ))

            ) : (
              <tr>
                <td colSpan="5" className="empty-parcels">
                  <Package size={35} />

                  <p>
                    {searchTerm
                      ? "No matching history records found."
                      : "No parcel history recorded yet."}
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

export default ParcelHistory;