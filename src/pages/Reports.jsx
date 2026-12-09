import React, { useEffect, useState } from "react";
import {
  Package,
  Clock,
  Truck,
  CheckCircle,
  Users,
  BarChart3,
  Printer,
} from "lucide-react";

const API = "http://localhost:5000/api";

function Reports() {
  const [parcels, setParcels] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD REPORT DATA FROM FLASK
  // ==========================================

  useEffect(() => {
    const loadReports = async () => {
      try {
        setLoading(true);
        setError("");

        const [parcelsResponse, customersResponse, vehiclesResponse] =
          await Promise.all([
            fetch(`${API}/parcels`),
            fetch(`${API}/customers`),
            fetch(`${API}/vehicles`),
          ]);

        if (
          !parcelsResponse.ok ||
          !customersResponse.ok ||
          !vehiclesResponse.ok
        ) {
          throw new Error("Failed to load report data.");
        }

        const parcelsData = await parcelsResponse.json();
        const customersData = await customersResponse.json();
        const vehiclesData = await vehiclesResponse.json();

        // Handle Flask responses
        const parcelsList = Array.isArray(parcelsData)
          ? parcelsData
          : parcelsData.parcels || [];

        const customersList = Array.isArray(customersData)
          ? customersData
          : customersData.customers || [];

        const vehiclesList = Array.isArray(vehiclesData)
          ? vehiclesData
          : vehiclesData.vehicles || [];

        setParcels(parcelsList);
        setCustomers(customersList);
        setVehicles(vehiclesList);

      } catch (err) {
        console.error("Reports loading error:", err);
        setError("Unable to load reports. Please check your backend.");
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  // ==========================================
  // CALCULATE PARCEL STATISTICS
  // ==========================================

  const pending = parcels.filter(
    (parcel) => (parcel.status || "Pending") === "Pending"
  ).length;

  const inTransit = parcels.filter(
    (parcel) => parcel.status === "In Transit"
  ).length;

  const delivered = parcels.filter(
    (parcel) => parcel.status === "Delivered"
  ).length;

  // ==========================================
  // PRINT REPORT
  // ==========================================

  const handlePrint = () => {
    window.print();
  };

  // ==========================================
  // LOADING STATE
  // ==========================================

  if (loading) {
    return (
      <div className="reports-page">
        <h2>Loading reports...</h2>
      </div>
    );
  }

  // ==========================================
  // ERROR STATE
  // ==========================================

  if (error) {
    return (
      <div className="reports-page">
        <h2>{error}</h2>
        <button onClick={() => window.location.reload()}>
          Retry
        </button>
      </div>
    );
  }

  // ==========================================
  // REPORTS DISPLAY
  // ==========================================

  return (
    <div className="reports-page">
      <div className="parcels-heading">
        <div>
          <h1>Reports & Analytics</h1>
          <p>Overview of SACCO parcel operations.</p>
        </div>

        <button className="print-button" onClick={handlePrint}>
          <Printer size={18} />
          Print Report
        </button>
      </div>

      <div className="report-cards">

        <div className="report-card">
          <div className="report-icon blue">
            <Package size={24} />
          </div>
          <div>
            <p>Total Parcels</p>
            <h2>{parcels.length}</h2>
          </div>
        </div>

        <div className="report-card">
          <div className="report-icon orange">
            <Clock size={24} />
          </div>
          <div>
            <p>Pending Parcels</p>
            <h2>{pending}</h2>
          </div>
        </div>

        <div className="report-card">
          <div className="report-icon purple">
            <Truck size={24} />
          </div>
          <div>
            <p>In Transit</p>
            <h2>{inTransit}</h2>
          </div>
        </div>

        <div className="report-card">
          <div className="report-icon green">
            <CheckCircle size={24} />
          </div>
          <div>
            <p>Delivered</p>
            <h2>{delivered}</h2>
          </div>
        </div>

        <div className="report-card">
          <div className="report-icon blue">
            <Users size={24} />
          </div>
          <div>
            <p>Total Customers</p>
            <h2>{customers.length}</h2>
          </div>
        </div>

        <div className="report-card">
          <div className="report-icon orange">
            <Truck size={24} />
          </div>
          <div>
            <p>Total Vehicles</p>
            <h2>{vehicles.length}</h2>
          </div>
        </div>

      </div>

      {/* PARCEL STATUS SUMMARY */}

      <div className="report-details">
        <div className="report-details-heading">
          <BarChart3 size={22} />
          <h2>Parcel Status Summary</h2>
        </div>

        <div className="status-summary">

          <div className="summary-row">
            <span>Pending</span>
            <strong>{pending}</strong>

            <div className="summary-bar">
              <div
                className="summary-fill pending-fill"
                style={{
                  width: `${
                    parcels.length
                      ? (pending / parcels.length) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>

          <div className="summary-row">
            <span>In Transit</span>
            <strong>{inTransit}</strong>

            <div className="summary-bar">
              <div
                className="summary-fill transit-fill"
                style={{
                  width: `${
                    parcels.length
                      ? (inTransit / parcels.length) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>

          <div className="summary-row">
            <span>Delivered</span>
            <strong>{delivered}</strong>

            <div className="summary-bar">
              <div
                className="summary-fill delivered-fill"
                style={{
                  width: `${
                    parcels.length
                      ? (delivered / parcels.length) * 100
                      : 0
                  }%`,
                }}
              ></div>
            </div>
          </div>

        </div>
      </div>

      {/* REPORT FOOTER */}

      <div className="report-footer">
        <p>
          Report generated: {new Date().toLocaleString()}
        </p>
      </div>

    </div>
  );
}

export default Reports;