import React, { useState, useEffect } from "react";
import { Users, Search, Pencil, Trash2, Plus } from "lucide-react";

const API_URL = "http://localhost:5000/api/customers";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    fullName: "",
    phone: "",
    email: "",
    address: "",
  };

  const [form, setForm] = useState(emptyForm);

  // ==========================================
  // 1. LOAD CUSTOMERS FROM FLASK
  // ==========================================

  const fetchCustomers = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load customers.");
      }

      setCustomers(data.customers || []);

    } catch (error) {
      console.error("CUSTOMER FETCH ERROR:", error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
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
  // 3. REGISTER OR UPDATE CUSTOMER
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const customerData = {
      full_name: form.fullName,
      phone: form.phone,
      email: form.email,
      address: form.address,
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
        body: JSON.stringify(customerData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Customer operation failed.");
      }

      alert(data.message);

      setForm(emptyForm);
      setEditingId(null);

      fetchCustomers();

    } catch (error) {
      console.error("CUSTOMER SAVE ERROR:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // 4. EDIT CUSTOMER
  // ==========================================

  const handleEdit = (customer) => {
    setForm({
      fullName: customer.full_name || "",
      phone: customer.phone || "",
      email: customer.email || "",
      address: customer.address || "",
    });

    setEditingId(customer.id);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // 5. DELETE CUSTOMER
  // ==========================================

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this customer?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete customer.");
      }

      alert(data.message);

      if (editingId === id) {
        setEditingId(null);
        setForm(emptyForm);
      }

      fetchCustomers();

    } catch (error) {
      console.error("CUSTOMER DELETE ERROR:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // 6. FILTER CUSTOMERS
  // ==========================================

  const filteredCustomers = customers.filter((customer) => {
    const search = searchTerm.toLowerCase();

    return (
      (customer.full_name || "").toLowerCase().includes(search) ||
      (customer.phone || "").toLowerCase().includes(search) ||
      (customer.email || "").toLowerCase().includes(search)
    );
  });

  // ==========================================
  // 7. DISPLAY REGISTRATION DATE
  // ==========================================

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString();
  };

  // ==========================================
  // 8. PAGE DISPLAY
  // ==========================================

  return (
    <div className="customers-page">

      <div className="parcels-heading">
        <div>
          <h1>Customer Management</h1>
          <p>Register and manage SACCO customers.</p>
        </div>

        <div className="parcel-total">
          <Users size={20} />
          <span>{customers.length} Customers</span>
        </div>
      </div>

      {/* CUSTOMER FORM */}

      <form className="customer-form" onSubmit={handleSubmit}>

        <h2>
          {editingId ? "Edit Customer" : "Register New Customer"}
        </h2>

        <div className="customer-form-grid">

          <input
            type="text"
            name="fullName"
            placeholder="Full Name"
            value={form.fullName}
            onChange={handleChange}
            required
          />

          <input
            type="tel"
            name="phone"
            placeholder="Phone Number"
            value={form.phone}
            onChange={handleChange}
            required
          />

          <input
            type="email"
            name="email"
            placeholder="Email Address"
            value={form.email}
            onChange={handleChange}
          />

          <input
            type="text"
            name="address"
            placeholder="Physical Address"
            value={form.address}
            onChange={handleChange}
          />

        </div>

        <button type="submit" className="customer-submit">
          <Plus size={18} />
          {editingId ? "Update Customer" : "Register Customer"}
        </button>

        {editingId && (
          <button
            type="button"
            className="customer-cancel"
            onClick={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
          >
            Cancel
          </button>
        )}

      </form>

      {/* SEARCH */}

      <div className="parcels-toolbar">

        <div className="search-box">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by name, phone or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

      </div>

      {/* CUSTOMERS TABLE */}

      <div className="parcels-table-container">

        <table className="parcels-table">

          <thead>
            <tr>
              <th>Full Name</th>
              <th>Phone</th>
              <th>Email</th>
              <th>Address</th>
              <th>Registration Date</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="6" className="empty-parcels">
                  Loading customers...
                </td>
              </tr>

            ) : filteredCustomers.length > 0 ? (

              filteredCustomers.map((customer) => (

                <tr key={customer.id}>

                  <td>
                    <strong>{customer.full_name}</strong>
                  </td>

                  <td>{customer.phone}</td>

                  <td>{customer.email || "N/A"}</td>

                  <td>{customer.address || "N/A"}</td>

                  <td>{formatDate(customer.created_at)}</td>

                  <td>

                    <button
                      type="button"
                      onClick={() => handleEdit(customer)}
                      title="Edit customer"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(customer.id)}
                      title="Delete customer"
                    >
                      <Trash2 size={16} />
                    </button>

                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="6" className="empty-parcels">

                  <Users size={35} />

                  <p>
                    {searchTerm
                      ? "No matching customers found."
                      : "No customers registered yet."}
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

export default Customers;