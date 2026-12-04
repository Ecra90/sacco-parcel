import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  Users
} from "lucide-react";

const Dashboard = () => {
  const [parcels, setParcels] = useState([]);
  const [customerCount, setCustomerCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD DATA FROM FLASK BACKEND
  // ==========================================

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const [parcelsResponse, customersResponse] =
          await Promise.all([
            fetch("http://127.0.0.1:5000/api/parcels"),
            fetch("http://127.0.0.1:5000/api/customers")
          ]);

        const parcelsData = await parcelsResponse.json();
        const customersData = await customersResponse.json();

        if (!parcelsResponse.ok || !parcelsData.success) {
          throw new Error("Could not load parcel information.");
        }

        setParcels(
          parcelsData.parcels.map((parcel) => ({
            id: parcel.id,
            trackingNumber: parcel.tracking_number,
            senderName: parcel.sender_name,
            recipientName: parcel.recipient_name,
            destination: parcel.destination,
            status: parcel.status,
            registrationDate: parcel.registration_date
          }))
        );

        if (!customersResponse.ok || !customersData.success) {
          throw new Error("Could not load customer information.");
        }

        setCustomerCount(
          Array.isArray(customersData.customers)
            ? customersData.customers.length
            : customersData.total || 0
        );

      } catch (err) {
        console.error("DASHBOARD ERROR:", err);
        setError(err.message);

      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  // ==========================================
  // CALCULATE DASHBOARD STATISTICS
  // ==========================================

  const totalParcels = parcels.length;

  const inTransit = parcels.filter(
    parcel => parcel.status === "In Transit"
  ).length;

  const delivered = parcels.filter(
    parcel => parcel.status === "Delivered"
  ).length;

  const pending = parcels.filter(
    parcel => parcel.status === "Pending"
  ).length;

  const stats = [
    {
      title: "Total Parcels",
      value: totalParcels,
      icon: Package,
      color: "blue"
    },
    {
      title: "In Transit",
      value: inTransit,
      icon: Truck,
      color: "orange"
    },
    {
      title: "Delivered",
      value: delivered,
      icon: CheckCircle,
      color: "green"
    },
    {
      title: "Pending Collection",
      value: pending,
      icon: Clock,
      color: "purple"
    },
    {
      title: "Total Customers",
      value: customerCount,
      icon: Users,
      color: "blue"
    }
  ];

  // ==========================================
  // RECENT PARCELS
  // ==========================================

  const recentParcels = [...parcels]
    .sort(
      (a, b) =>
        new Date(b.registrationDate) -
        new Date(a.registrationDate)
    )
    .slice(0, 5);

  return (
    <div className="dashboard-content">

      {/* Statistics */}

      <div className="stats-grid">

        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.title}>

              <div className={`stat-icon ${stat.color}`}>
                <Icon size={25} />
              </div>

              <div>
                <p>{stat.title}</p>
                <h2>
                  {loading ? "..." : stat.value}
                </h2>
              </div>

            </div>
          );
        })}

      </div>

      {/* Recent Parcels Heading */}

      <div className="section-heading">

        <div>
          <h2>Recent Parcels</h2>
          <p>Monitor recently registered parcels.</p>
        </div>

        <Link to="/parcels">
          <button>View All</button>
        </Link>

      </div>

      {/* Error Message */}

      {error && (
        <p className="tracking-error">{error}</p>
      )}

      {/* Recent Parcels Table */}

      <div className="table-container">

        <table>

          <thead>
            <tr>
              <th>Tracking Number</th>
              <th>Sender</th>
              <th>Receiver</th>
              <th>Destination</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  Loading dashboard data...
                </td>
              </tr>

            ) : recentParcels.length > 0 ? (

              recentParcels.map((parcel) => (

                <tr key={parcel.trackingNumber}>

                  <td>{parcel.trackingNumber}</td>

                  <td>{parcel.senderName}</td>

                  <td>{parcel.recipientName}</td>

                  <td>{parcel.destination}</td>

                  <td>
                    <span
                      className={`status ${
                        parcel.status.toLowerCase().replace(" ", "-")
                      }`}
                    >
                      {parcel.status}
                    </span>
                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="5" style={{ textAlign: "center" }}>
                  No parcels have been registered yet.
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

    </div>
  );
};

export default Dashboard;