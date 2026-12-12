import React, { useEffect, useState, useCallback } from "react";
import {
  Wallet,
  Search,
  Plus,
  CheckCircle,
  Clock,
  Printer,
  Receipt,
  Eye,
} from "lucide-react";

const API = "http://localhost:5000/api";

function Payments() {
  const [parcels, setParcels] = useState([]);
  const [payments, setPayments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [saccoSettings, setSaccoSettings] = useState({});

  const [trackingNumber, setTrackingNumber] = useState("");
  const [deliveryFee, setDeliveryFee] = useState("");
  const [amountPaid, setAmountPaid] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [mpesaCode, setMpesaCode] = useState("");

  const [loading, setLoading] = useState(true);

  // CONVERT DATABASE PAYMENT TO FRONTEND FORMAT

  const formatPayment = (payment) => ({
    id: payment.id,
    parcelId: payment.parcel_id,
    receiptNumber: payment.receipt_number,
    trackingNumber: payment.tracking_number,
    customerName: payment.recipient_name,
    deliveryFee: Number(payment.delivery_fee),
    amountPaid: Number(payment.amount_paid),
    paymentMethod: payment.payment_method,
    mpesaCode: payment.mpesa_code || "",
    paymentDate: payment.payment_date
      ? new Date(payment.payment_date).toLocaleString()
      : "",
  });

  // LOAD PARCELS AND PAYMENTS FROM FLASK

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);

      const [parcelsResponse, paymentsResponse] = await Promise.all([
        fetch(`${API}/parcels`),
        fetch(`${API}/payments`),
      ]);

      if (!parcelsResponse.ok || !paymentsResponse.ok) {
        throw new Error("Failed to load payment information.");
      }

      const parcelsData = await parcelsResponse.json();
      const paymentsData = await paymentsResponse.json();

      const formattedParcels = (parcelsData.parcels || []).map((parcel) => ({
        ...parcel,
        trackingNumber: parcel.tracking_number,
        recipientName: parcel.recipient_name,
      }));

      setParcels(formattedParcels);
      setPayments(paymentsData.map(formatPayment));

      const settings = JSON.parse(
        localStorage.getItem("saccoSettings") || "{}"
      );

      setSaccoSettings(settings);

    } catch (error) {
      console.error("Payment loading error:", error);
      alert("Could not load payment information. Check your Flask server.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  useEffect(() => {
    fetchData();
  }, []);

  // SELECTED PARCEL AND PAYMENT CALCULATIONS

  const selectedParcel = parcels.find(
    (parcel) => parcel.trackingNumber === trackingNumber
  );

  const previousPayments = payments.filter(
    (payment) => payment.trackingNumber === trackingNumber
  );

  const existingFee = previousPayments.length
    ? Number(previousPayments[0].deliveryFee)
    : 0;

  const totalAlreadyPaid = previousPayments.reduce(
    (total, payment) => total + Number(payment.amountPaid),
    0
  );

  const currentFee = existingFee || Number(deliveryFee || 0);

  const balance = currentFee - totalAlreadyPaid;

  // RECORD PAYMENT

  const recordPayment = async (e) => {
    e.preventDefault();

    if (!selectedParcel) {
      alert("Please select a parcel.");
      return;
    }

    const fee = existingFee || Number(deliveryFee);
    const amount = Number(amountPaid);

    if (!fee || fee <= 0) {
      alert("Enter a valid delivery fee.");
      return;
    }

    if (!amount || amount <= 0) {
      alert("Enter a valid payment amount.");
      return;
    }

    if (amount > fee - totalAlreadyPaid) {
      alert("Payment cannot exceed the outstanding balance.");
      return;
    }

    if (paymentMethod === "M-Pesa" && !mpesaCode.trim()) {
      alert("Enter the M-Pesa transaction code.");
      return;
    }

    const receiptNumber = "RCP-" + Date.now();

    const paymentData = {
      parcel_id: selectedParcel.id,
      receipt_number: receiptNumber,
      delivery_fee: fee,
      amount_paid: amount,
      payment_method: paymentMethod,
      mpesa_code: paymentMethod === "M-Pesa" ? mpesaCode.trim() : null,
    };

    try {
      const response = await fetch(`${API}/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Payment registration failed.");
      }

      const newPayment = {
        id: result.payment_id,
        parcelId: selectedParcel.id,
        receiptNumber,
        trackingNumber,
        customerName: selectedParcel.recipientName,
        deliveryFee: fee,
        amountPaid: amount,
        paymentMethod,
        mpesaCode: paymentMethod === "M-Pesa" ? mpesaCode.trim() : "",
        paymentDate: new Date().toLocaleString(),
      };

      setSelectedReceipt(newPayment);

      setDeliveryFee("");
      setAmountPaid("");
      setMpesaCode("");
      setTrackingNumber("");

      await fetchData();

      alert("Payment recorded successfully!");
    } catch (error) {
      console.error("Payment error:", error);
      alert(error.message);
    }
  };

  // GROUP PAYMENTS BY PARCEL

  const groupedPayments = parcels
    .map((parcel) => {
      const parcelPayments = payments.filter(
        (payment) => payment.trackingNumber === parcel.trackingNumber
      );

      if (parcelPayments.length === 0) return null;

      const fee = Number(parcelPayments[0].deliveryFee);

      const paid = parcelPayments.reduce(
        (total, payment) => total + Number(payment.amountPaid),
        0
      );

      return {
        trackingNumber: parcel.trackingNumber,
        customerName: parcel.recipientName,
        fee,
        paid,
        balance: fee - paid,
        status: paid >= fee ? "Paid" : "Partial",
      };
    })
    .filter(Boolean);

  // SEARCH AND SUMMARY

  const filteredPayments = groupedPayments.filter((payment) =>
    payment.trackingNumber
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const filteredHistory = payments.filter((payment) =>
    payment.trackingNumber
      ?.toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const totalRevenue = payments.reduce(
    (total, payment) => total + Number(payment.amountPaid),
    0
  );

  const totalOutstanding = groupedPayments.reduce(
    (total, payment) => total + payment.balance,
    0
  );

  // PRINT RECEIPT

  const printReceipt = () => {
    window.print();
  };

  return (
    <div className="payments-page">

      <div className="parcels-heading">
        <div>
          <h1>Payment Management</h1>
          <p>Manage cash and M-Pesa parcel payments.</p>
        </div>

        <div className="parcel-total">
          <Wallet size={20} />
          <span>{payments.length} Transactions</span>
        </div>
      </div>

      {/* PAYMENT SUMMARY */}

      <div className="payment-summary">

        <div className="payment-summary-card">
          <Wallet size={25} />
          <p>Total Revenue Collected</p>
          <h2>KES {totalRevenue.toLocaleString()}</h2>
        </div>

        <div className="payment-summary-card">
          <Clock size={25} />
          <p>Outstanding Balance</p>
          <h2>KES {totalOutstanding.toLocaleString()}</h2>
        </div>

        <div className="payment-summary-card">
          <CheckCircle size={25} />
          <p>Paid Parcels</p>
          <h2>
            {
              groupedPayments.filter(
                (payment) => payment.status === "Paid"
              ).length
            }
          </h2>
        </div>

      </div>

      {/* PAYMENT FORM */}

      <form className="payment-form" onSubmit={recordPayment}>

        <h2>Record New Payment</h2>

        <div className="payment-form-grid">

          <div>
            <label>Select Parcel</label>

            <select
              value={trackingNumber}
              onChange={(e) => {
                setTrackingNumber(e.target.value);
                setDeliveryFee("");
                setAmountPaid("");
              }}
              required
            >
              <option value="">Select Tracking Number</option>

              {parcels.map((parcel) => (
                <option
                  key={parcel.id}
                  value={parcel.trackingNumber}
                >
                  {parcel.trackingNumber} - {parcel.recipientName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Delivery Fee (KES)</label>

            <input
              type="number"
              min="1"
              value={existingFee || deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              placeholder="Enter delivery fee"
              disabled={!trackingNumber || existingFee > 0}
              required
            />
          </div>

          <div>
            <label>Amount Being Paid (KES)</label>

            <input
              type="number"
              min="1"
              max={balance > 0 ? balance : undefined}
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </div>

          <div>
            <label>Payment Method</label>

            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="Cash">Cash</option>
              <option value="M-Pesa">M-Pesa</option>
            </select>
          </div>

          {paymentMethod === "M-Pesa" && (
            <div>
              <label>M-Pesa Transaction Code</label>

              <input
                type="text"
                value={mpesaCode}
                onChange={(e) =>
                  setMpesaCode(e.target.value.toUpperCase())
                }
                placeholder="e.g. QWE1234567"
                required
              />
            </div>
          )}

        </div>

        {trackingNumber && (
          <div className="payment-balance-info">

            <p>
              Amount already paid:{" "}
              <strong>
                KES {totalAlreadyPaid.toLocaleString()}
              </strong>
            </p>

            <p>
              Outstanding balance:{" "}
              <strong>
                KES {balance.toLocaleString()}
              </strong>
            </p>

          </div>
        )}

        <button type="submit" className="payment-submit">
          <Plus size={18} />
          Record Payment
        </button>

      </form>

      {/* PAYMENT RECEIPT */}

      {selectedReceipt && (
        <div className="receipt-section">

          <div className="receipt-heading">
            <h2>
              <Receipt size={22} />
              Payment Receipt
            </h2>

            <button
              className="print-button"
              onClick={printReceipt}
            >
              <Printer size={18} />
              Print Receipt
            </button>
          </div>

          <div className="payment-receipt" id="payment-receipt">

            <div className="receipt-top">
              <h1>
                {saccoSettings.saccoName || "SACCO PARCEL MANAGEMENT"}
              </h1>

              <p>OFFICIAL PAYMENT RECEIPT</p>

              <p>{saccoSettings.address || "SACCO Headquarters"}</p>

              <p>{saccoSettings.phone || ""}</p>
            </div>

            <div className="receipt-divider"></div>

            <div className="receipt-details">

              <div>
                <span>Receipt Number</span>
                <strong>{selectedReceipt.receiptNumber}</strong>
              </div>

              <div>
                <span>Payment Date</span>
                <strong>{selectedReceipt.paymentDate}</strong>
              </div>

              <div>
                <span>Tracking Number</span>
                <strong>{selectedReceipt.trackingNumber}</strong>
              </div>

              <div>
                <span>Customer Name</span>
                <strong>{selectedReceipt.customerName}</strong>
              </div>

              <div>
                <span>Payment Method</span>
                <strong>{selectedReceipt.paymentMethod}</strong>
              </div>

              {selectedReceipt.paymentMethod === "M-Pesa" && (
                <div>
                  <span>M-Pesa Code</span>
                  <strong>{selectedReceipt.mpesaCode}</strong>
                </div>
              )}

              <div>
                <span>Delivery Fee</span>
                <strong>
                  KES {Number(selectedReceipt.deliveryFee).toLocaleString()}
                </strong>
              </div>

              <div className="receipt-amount">
                <span>Amount Received</span>
                <strong>
                  KES {Number(selectedReceipt.amountPaid).toLocaleString()}
                </strong>
              </div>

            </div>

            <div className="receipt-divider"></div>

            <div className="receipt-bottom">
              <h3>Thank you for choosing us!</h3>
              <p>Keep this receipt for your records.</p>
              <p>Generated by ParcelTrack Management System.</p>
            </div>

          </div>

        </div>
      )}

      {/* PARCEL PAYMENT SUMMARY */}

      <h2 className="payment-table-heading">
        Parcel Payment Summary
      </h2>

      <div className="parcels-toolbar">
        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by tracking number..."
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
              <th>Customer</th>
              <th>Delivery Fee</th>
              <th>Amount Paid</th>
              <th>Balance</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="empty-parcels">
                  Loading payments...
                </td>
              </tr>
            ) : filteredPayments.length > 0 ? (
              filteredPayments.map((payment) => (
                <tr key={payment.trackingNumber}>
                  <td className="tracking-number">
                    {payment.trackingNumber}
                  </td>

                  <td>{payment.customerName}</td>

                  <td>KES {payment.fee.toLocaleString()}</td>

                  <td>KES {payment.paid.toLocaleString()}</td>

                  <td>KES {payment.balance.toLocaleString()}</td>

                  <td>
                    <span
                      className={`payment-status ${payment.status.toLowerCase()}`}
                    >
                      {payment.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="empty-parcels">
                  <Wallet size={35} />
                  <p>No payment records found.</p>
                </td>
              </tr>
            )}
          </tbody>

        </table>

      </div>

      {/* INDIVIDUAL PAYMENT HISTORY */}

      <h2 className="payment-table-heading">
        Individual Payment History
      </h2>

      <div className="parcels-table-container">

        <table className="parcels-table">

          <thead>
            <tr>
              <th>Receipt Number</th>
              <th>Tracking Number</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Transaction Code</th>
              <th>Date</th>
              <th>Receipt</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="empty-parcels">
                  Loading payment history...
                </td>
              </tr>
            ) : filteredHistory.length > 0 ? (
              filteredHistory.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.receiptNumber || "N/A"}</td>

                  <td>{payment.trackingNumber}</td>

                  <td>
                    KES {Number(payment.amountPaid).toLocaleString()}
                  </td>

                  <td>{payment.paymentMethod}</td>

                  <td>{payment.mpesaCode || "N/A"}</td>

                  <td>{payment.paymentDate}</td>

                  <td>
                    <button
                      type="button"
                      onClick={() => setSelectedReceipt(payment)}
                      title="View receipt"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="empty-parcels">
                  <p>No individual payment history found.</p>
                </td>
              </tr>
            )}
          </tbody>

        </table>

      </div>

    </div>
  );
}

export default Payments;