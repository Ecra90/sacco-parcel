import React, { useEffect, useState } from "react";
import {
  Bell,
  Search,
  UserCircle,
  LogOut,
  ChevronDown,
  X,
  CheckCheck
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const Header = ({ user, onLogout }) => {
  const navigate = useNavigate();

  const [searchTerm, setSearchTerm] = useState("");
  const [parcels, setParcels] = useState([]);
  const [history, setHistory] = useState([]);

  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const [readNotifications, setReadNotifications] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("readNotifications")) || [];
    } catch {
      return [];
    }
  });

  // FETCH PARCELS AND HISTORY
  useEffect(() => {
    const fetchHeaderData = async () => {
      try {
        const [parcelResponse, historyResponse] = await Promise.all([
          fetch(`${API}/parcels`, { credentials: "include" }),
          fetch(`${API}/parcel-history`, { credentials: "include" })
        ]);

        if (parcelResponse.ok) {
          const parcelData = await parcelResponse.json();

          setParcels(
            Array.isArray(parcelData)
              ? parcelData
              : parcelData.parcels || []
          );
        }

        if (historyResponse.ok) {
          const historyData = await historyResponse.json();

          setHistory(historyData.history || []);
        }
      } catch (error) {
        console.error("Header data error:", error);
      }
    };

    fetchHeaderData();

    const interval = setInterval(fetchHeaderData, 30000);

    return () => clearInterval(interval);
  }, []);

  // SEARCH PARCELS
  const filteredParcels = parcels.filter((parcel) => {
    const search = searchTerm.toLowerCase().trim();

    return (
      parcel.tracking_number?.toLowerCase().includes(search) ||
      parcel.sender_name?.toLowerCase().includes(search) ||
      parcel.recipient_name?.toLowerCase().includes(search)
    );
  });

  const handleSearch = (parcel) => {
    navigate(
      `/track-parcel?trackingNumber=${encodeURIComponent(
        parcel.tracking_number
      )}`
    );

    setSearchTerm("");
    setShowSearch(false);
  };

  // NOTIFICATIONS
  const notifications = [...history]
    .sort(
      (a, b) =>
        new Date(b.created_at || 0) - new Date(a.created_at || 0)
    )
    .slice(0, 10);

  const unreadCount = notifications.filter(
    (notification) => !readNotifications.includes(notification.id)
  ).length;

  const markAsRead = (id) => {
    const updated = [...new Set([...readNotifications, id])];

    setReadNotifications(updated);
    localStorage.setItem(
      "readNotifications",
      JSON.stringify(updated)
    );
  };

  const markAllAsRead = () => {
    const updated = [
      ...new Set([
        ...readNotifications,
        ...notifications.map((item) => item.id)
      ])
    ];

    setReadNotifications(updated);
    localStorage.setItem(
      "readNotifications",
      JSON.stringify(updated)
    );
  };

  const handleNotificationClick = (notification) => {
    markAsRead(notification.id);

    navigate(
      `/track-parcel?trackingNumber=${encodeURIComponent(
        notification.tracking_number || ""
      )}`
    );

    setShowNotifications(false);
  };

  return (
    <header className="header">
      <div>
        <h2>Dashboard</h2>
        <p>Welcome back, {user?.full_name || "Administrator"}!</p>
      </div>

      <div className="header-right">

        {/* SEARCH */}
        <div className="header-dropdown-container">
          <form
            className="search-box"
            onSubmit={(e) => {
              e.preventDefault();

              if (filteredParcels.length > 0) {
                handleSearch(filteredParcels[0]);
              }
            }}
          >
            <Search size={18} />

            <input
              type="text"
              placeholder="Search parcels..."
              value={searchTerm}
              onFocus={() => setShowSearch(true)}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowSearch(true);
              }}
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setShowSearch(false);
                }}
                className="header-clear-button"
              >
                <X size={15} />
              </button>
            )}
          </form>

          {showSearch && searchTerm.trim() && (
            <div className="header-dropdown search-dropdown">
              {filteredParcels.length > 0 ? (
                filteredParcels.slice(0, 8).map((parcel) => (
                  <button
                    type="button"
                    key={parcel.id}
                    className="header-dropdown-item"
                    onClick={() => handleSearch(parcel)}
                  >
                    <strong>{parcel.tracking_number}</strong>
                    <small>
                      {parcel.sender_name} → {parcel.recipient_name}
                    </small>
                  </button>
                ))
              ) : (
                <p className="header-empty">
                  No matching parcels found.
                </p>
              )}
            </div>
          )}
        </div>

        {/* NOTIFICATIONS */}
        <div className="header-dropdown-container">
          <button
            type="button"
            className="header-icon-button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
              setShowSearch(false);
            }}
            title="Notifications"
          >
            <Bell size={22} />

            {unreadCount > 0 && (
              <span className="notification-badge">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="header-dropdown notification-dropdown">
              <div className="dropdown-heading">
                <div>
                  <strong>Notifications</strong>
                  <small>{unreadCount} unread updates</small>
                </div>

                <button
                  type="button"
                  onClick={markAllAsRead}
                  title="Mark all as read"
                >
                  <CheckCheck size={18} />
                </button>
              </div>

              {notifications.length > 0 ? (
                notifications.map((notification) => {
                  const isRead = readNotifications.includes(
                    notification.id
                  );

                  return (
                    <button
                      type="button"
                      key={notification.id}
                      className={`notification-item ${
                        isRead ? "read" : "unread"
                      }`}
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                    >
                      <span className="notification-dot"></span>

                      <div>
                        <strong>
                          {notification.tracking_number}
                        </strong>

                        <p>
                          {notification.activity ||
                            `Status changed to ${notification.new_status}`}
                        </p>

                        <small>
                          {notification.created_at
                            ? new Date(
                                notification.created_at
                              ).toLocaleString()
                            : "Recent update"}
                        </small>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="header-empty">
                  No parcel notifications yet.
                </p>
              )}
            </div>
          )}
        </div>

        {/* ADMINISTRATOR PROFILE */}
        <div className="header-dropdown-container">
          <button
            type="button"
            className="profile profile-button"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
              setShowSearch(false);
            }}
          >
            <UserCircle size={32} />

            <div>
              <strong>{user?.full_name}</strong>
              <small>{user?.role}</small>
            </div>

            <ChevronDown size={16} />
          </button>

          {showProfile && (
            <div className="header-dropdown profile-dropdown">
              <div className="profile-dropdown-heading">
                <UserCircle size={40} />

                <div>
                  <strong>{user?.full_name}</strong>
                  <small>{user?.role}</small>
                </div>
              </div>

              <div className="profile-details">
                <p>
                  <strong>Username:</strong> {user?.username || "N/A"}
                </p>

                <p>
                  <strong>Email:</strong> {user?.email || "N/A"}
                </p>

                <p>
                  <strong>Account type:</strong> Administrator / Staff
                  {user?.role ? ` (${user.role})` : ""}
                </p>
              </div>

              <button
                type="button"
                className="profile-logout"
                onClick={onLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </div>
          )}
        </div>

        {/* LOGOUT */}
        <button
          type="button"
          className="logout-button"
          onClick={onLogout}
          title="Logout"
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>
    </header>
  );
};

export default Header;