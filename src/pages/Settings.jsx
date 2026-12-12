import React, { useState, useEffect } from "react";
import { Settings as SettingsIcon, Save } from "lucide-react";

const API = "http://localhost:5000/api";

const defaultSettings = {
  saccoName: "SACCO Parcel Management",
  headquarters: "",
  phone: "",
  email: "",
  address: "",
  currency: "KES",
};

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // LOAD SETTINGS FROM FLASK

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await fetch(`${API}/settings`);

        if (!response.ok) {
          throw new Error("Failed to load settings.");
        }

        const result = await response.json();

        if (result.success && result.settings) {
          const data = result.settings;

          setSettings({
            saccoName: data.sacco_name || defaultSettings.saccoName,
            headquarters: data.headquarters || "",
            phone: data.phone || "",
            email: data.email || "",
            address: data.address || "",
            currency: data.currency || "KES",
          });
        }
      } catch (error) {
        console.error("Settings loading error:", error);
        setMessage("Unable to load settings. Check your backend.");
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  // HANDLE INPUT CHANGES

  const handleChange = (e) => {
    const { name, value } = e.target;

    setSettings((prevSettings) => ({
      ...prevSettings,
      [name]: value,
    }));
  };

  // SAVE SETTINGS TO MYSQL

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      const response = await fetch(`${API}/settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sacco_name: settings.saccoName,
          headquarters: settings.headquarters,
          phone: settings.phone,
          email: settings.email,
          address: settings.address,
          currency: settings.currency,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to save settings.");
      }

      setMessage("Settings saved successfully!");

      setTimeout(() => {
        setMessage("");
      }, 3000);

    } catch (error) {
      console.error("Settings saving error:", error);
      setMessage(error.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  // LOADING STATE

  if (loading) {
    return (
      <div className="settings-page">
        <h2>Loading settings...</h2>
      </div>
    );
  }

  // SETTINGS PAGE

  return (
    <div className="settings-page">

      <div className="parcels-heading">
        <div>
          <h1>System Settings</h1>
          <p>Manage your SACCO system information.</p>
        </div>

        <div className="parcel-total">
          <SettingsIcon size={20} />
          <span>Configuration</span>
        </div>
      </div>

      <form className="settings-form" onSubmit={handleSubmit}>

        <h2>SACCO Information</h2>

        <div className="settings-grid">

          <div className="settings-field">
            <label>SACCO Name</label>
            <input
              type="text"
              name="saccoName"
              value={settings.saccoName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="settings-field">
            <label>Headquarters / Main Branch</label>
            <input
              type="text"
              name="headquarters"
              placeholder="Enter headquarters"
              value={settings.headquarters}
              onChange={handleChange}
              required
            />
          </div>

          <div className="settings-field">
            <label>Contact Phone</label>
            <input
              type="tel"
              name="phone"
              placeholder="Enter phone number"
              value={settings.phone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="settings-field">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              placeholder="Enter email address"
              value={settings.email}
              onChange={handleChange}
            />
          </div>

          <div className="settings-field">
            <label>Physical Address</label>
            <input
              type="text"
              name="address"
              placeholder="Enter physical address"
              value={settings.address}
              onChange={handleChange}
              required
            />
          </div>

          <div className="settings-field">
            <label>Currency</label>
            <select
              name="currency"
              value={settings.currency}
              onChange={handleChange}
            >
              <option value="KES">Kenyan Shilling (KES)</option>
              <option value="USD">US Dollar (USD)</option>
              <option value="UGX">Ugandan Shilling (UGX)</option>
              <option value="TZS">Tanzanian Shilling (TZS)</option>
            </select>
          </div>

        </div>

        <button
          type="submit"
          className="settings-save"
          disabled={saving}
        >
          <Save size={18} />
          {saving ? "Saving..." : "Save Settings"}
        </button>

        {message && (
          <p className="settings-success">{message}</p>
        )}

      </form>

    </div>
  );
}

export default Settings;