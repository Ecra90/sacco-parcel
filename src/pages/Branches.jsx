import React, { useState, useEffect } from "react";
import {
  Search,
  Plus,
  MapPin,
  Edit,
  Trash2,
  X,
} from "lucide-react";

const API_URL = "http://127.0.0.1:5000/api/branches";

function Branches() {
  const [branches, setBranches] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const emptyForm = {
    branchName: "",
    branchCode: "",
    location: "",
    phone: "",
    manager: "",
  };

  const [formData, setFormData] = useState(emptyForm);

  // ==========================================
  // 1. FETCH BRANCHES
  // ==========================================

  const fetchBranches = async () => {
    try {
      setLoading(true);

      const response = await fetch(API_URL);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load branches.");
      }

      setBranches(data.branches || []);

    } catch (error) {
      console.error("BRANCH FETCH ERROR:", error);
      alert(error.message);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  // ==========================================
  // 2. HANDLE INPUTS
  // ==========================================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // ==========================================
  // 3. RESET FORM
  // ==========================================

  const resetForm = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  // ==========================================
  // 4. REGISTER OR UPDATE BRANCH
  // ==========================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const branchData = {
      branch_name: formData.branchName,
      branch_code: formData.branchCode,
      location: formData.location,
      phone: formData.phone,
      manager: formData.manager,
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
        body: JSON.stringify(branchData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Branch operation failed.");
      }

      alert(data.message);

      resetForm();
      fetchBranches();

    } catch (error) {
      console.error("BRANCH SAVE ERROR:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // 5. EDIT BRANCH
  // ==========================================

  const handleEdit = (branch) => {
    setFormData({
      branchName: branch.branch_name || "",
      branchCode: branch.branch_code || "",
      location: branch.location || "",
      phone: branch.phone || "",
      manager: branch.manager || "",
    });

    setEditingId(branch.id);
    setShowForm(true);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // ==========================================
  // 6. DELETE BRANCH
  // ==========================================

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this branch?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to delete branch.");
      }

      alert(data.message);

      if (editingId === id) {
        resetForm();
      }

      fetchBranches();

    } catch (error) {
      console.error("BRANCH DELETE ERROR:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // 7. SEARCH BRANCHES
  // ==========================================

  const filteredBranches = branches.filter((branch) =>
    [
      branch.branch_name,
      branch.branch_code,
      branch.location,
      branch.manager,
    ]
      .join(" ")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // ==========================================
  // 8. DISPLAY PAGE
  // ==========================================

  return (
    <div className="branches-page">

      <div className="branches-heading">
        <div>
          <h1>Branch Management</h1>
          <p>Manage SACCO branches and their information.</p>
        </div>

        <button
          className="add-branch-btn"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add New Branch
        </button>
      </div>

      {/* SUMMARY */}

      <div className="branch-summary">
        <div className="branch-summary-card">
          <MapPin size={25} />

          <div>
            <h2>{branches.length}</h2>
            <p>Total Branches</p>
          </div>
        </div>
      </div>

      {/* SEARCH */}

      <div className="branch-search">
        <Search size={18} />

        <input
          type="text"
          placeholder="Search branch name, code or location..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* ADD / EDIT FORM */}

      {showForm && (
        <div className="branch-form-card">

          <div className="branch-form-heading">
            <h2>
              {editingId ? "Edit Branch" : "Register New Branch"}
            </h2>

            <button type="button" onClick={resetForm}>
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="branch-form-grid">

              <div className="form-group">
                <label>Branch Name</label>

                <input
                  type="text"
                  name="branchName"
                  value={formData.branchName}
                  onChange={handleChange}
                  placeholder="e.g. Meru Branch"
                  required
                />
              </div>

              <div className="form-group">
                <label>Branch Code</label>

                <input
                  type="text"
                  name="branchCode"
                  value={formData.branchCode}
                  onChange={handleChange}
                  placeholder="e.g. BR001"
                  required
                />
              </div>

              <div className="form-group">
                <label>Branch Location</label>

                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Enter branch location"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>

                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. 0712345678"
                  required
                />
              </div>

              <div className="form-group">
                <label>Branch Manager</label>

                <input
                  type="text"
                  name="manager"
                  value={formData.manager}
                  onChange={handleChange}
                  placeholder="Enter manager's name"
                  required
                />
              </div>

            </div>

            <div className="branch-form-actions">

              <button
                type="button"
                className="branch-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button type="submit" className="branch-save-btn">
                {editingId ? "Update Branch" : "Save Branch"}
              </button>

            </div>

          </form>
        </div>
      )}

      {/* BRANCH TABLE */}

      <div className="branches-table-container">

        <table className="branches-table">

          <thead>
            <tr>
              <th>Branch Code</th>
              <th>Branch Name</th>
              <th>Location</th>
              <th>Phone Number</th>
              <th>Branch Manager</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {loading ? (

              <tr>
                <td colSpan="6" className="empty-branches">
                  Loading branches...
                </td>
              </tr>

            ) : filteredBranches.length > 0 ? (

              filteredBranches.map((branch) => (

                <tr key={branch.id}>

                  <td className="branch-code">
                    {branch.branch_code}
                  </td>

                  <td>
                    <strong>{branch.branch_name}</strong>
                  </td>

                  <td>{branch.location || "N/A"}</td>

                  <td>{branch.phone || "N/A"}</td>

                  <td>{branch.manager || "N/A"}</td>

                  <td>
                    <div className="branch-actions">

                      <button
                        className="edit-branch-btn"
                        onClick={() => handleEdit(branch)}
                        title="Edit branch"
                      >
                        <Edit size={16} />
                      </button>

                      <button
                        className="delete-branch-btn"
                        onClick={() => handleDelete(branch.id)}
                        title="Delete branch"
                      >
                        <Trash2 size={16} />
                      </button>

                    </div>
                  </td>

                </tr>

              ))

            ) : (

              <tr>
                <td colSpan="6" className="empty-branches">
                  <MapPin size={35} />

                  <p>
                    {searchTerm
                      ? "No matching branches found."
                      : "No branches registered yet."}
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

export default Branches;