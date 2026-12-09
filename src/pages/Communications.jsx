import React, { useEffect, useState } from "react";
import {
    MessageCircle,
    Search,
    Send,
    Users,
    Truck,
    Phone,
    MessageSquare,
    RefreshCw,
    Package,
    MapPin
} from "lucide-react";

const API = "http://localhost:5000/api";

function Communications() {
    const [contacts, setContacts] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [selected, setSelected] = useState(null);
    const [message, setMessage] = useState("");

    const [trackingNumber, setTrackingNumber] = useState("");
    const [parcel, setParcel] = useState(null);
    const [parcelLoading, setParcelLoading] = useState(false);
    const [parcelError, setParcelError] = useState("");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const templates = [
        {
            name: "Parcel Registered",
            message: (contact) =>
                `Hello ${contact.name}, your parcel has been successfully registered with SACCO Parcel Management. Thank you for choosing our service.`
        },
        {
            name: "Parcel Dispatched",
            message: (contact) =>
                `Hello ${contact.name}, your parcel has been dispatched and is on its way. Thank you for choosing our service.`
        },
        {
            name: "Out for Delivery",
            message: (contact) =>
                `Hello ${contact.name}, your parcel is now out for delivery. Please remain available to receive it.`
        },
        {
            name: "Parcel Delivered",
            message: (contact) =>
                `Hello ${contact.name}, your parcel has been successfully delivered. Thank you for using our service.`
        },
        {
            name: "Payment Reminder",
            message: (contact) =>
                `Hello ${contact.name}, this is a friendly reminder regarding your outstanding parcel payment. Kindly contact our SACCO office for assistance.`
        },
        {
            name: "Driver Dispatch",
            message: (contact) =>
                `Hello ${contact.name}, you have been assigned a parcel delivery. Kindly confirm your availability and update your delivery status.`
        }
    ];

    const loadContacts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(`${API}/assistant/contacts`, {
                credentials: "include"
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Unable to load contacts.");
            }

            setContacts(data.contacts || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadContacts();
    }, []);

    const lookupParcel = async () => {
        if (!trackingNumber.trim()) {
            setParcelError("Enter a parcel tracking number.");
            return;
        }

        try {
            setParcelLoading(true);
            setParcelError("");
            setParcel(null);

            const response = await fetch(
                `${API}/assistant/parcel-notification/${encodeURIComponent(trackingNumber.trim())}`,
                { credentials: "include" }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Parcel not found.");
            }

            setParcel(data.parcel);

        } catch (err) {
            setParcelError(err.message);
        } finally {
            setParcelLoading(false);
        }
    };

    const formatKenyanNumber = (phone) => {
        let number = String(phone || "").replace(/\D/g, "");

        if (number.startsWith("0")) {
            number = "254" + number.substring(1);
        } else if (number.startsWith("7") || number.startsWith("1")) {
            number = "254" + number;
        }

        return number;
    };

    const openWhatsApp = () => {
        if (!selected || !message.trim()) return;

        const phone = formatKenyanNumber(selected.phone);

        if (!phone.startsWith("254") || phone.length !== 12) {
            setError("Please check this contact's phone number.");
            return;
        }

        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

        window.open(url, "_blank", "noopener,noreferrer");
    };

    const openSMS = () => {
        if (!selected || !message.trim()) return;

        const phone = formatKenyanNumber(selected.phone);

        if (!phone.startsWith("254") || phone.length !== 12) {
            setError("Please check this contact's phone number.");
            return;
        }

        window.location.href = `sms:+${phone}?body=${encodeURIComponent(message)}`;
    };

    const selectParcelContact = (type) => {
        if (!parcel) return;

        const isSender = type === "sender";

        const contact = {
            name: isSender ? parcel.sender_name : parcel.recipient_name,
            phone: isSender ? parcel.sender_phone : parcel.recipient_phone,
            contact_type: "Customer"
        };

        setSelected(contact);

        const arrival = parcel.expected_arrival_date
            ? ` Expected arrival: ${parcel.expected_arrival_date}.`
            : "";

        setMessage(
            `Hello ${contact.name}, your parcel ${parcel.tracking_number} from ${parcel.origin} to ${parcel.destination} currently has the status: ${parcel.status}.${arrival} Thank you for choosing SACCO Parcel Management.`
        );

        setError("");
    };

    const filteredContacts = contacts.filter((contact) => {
        const matchesSearch =
            (contact.name || "").toLowerCase().includes(search.toLowerCase()) ||
            (contact.phone || "").includes(search) ||
            (contact.registration_number || "").toLowerCase().includes(search.toLowerCase());

        const matchesFilter =
            filter === "All" || contact.contact_type === filter;

        return matchesSearch && matchesFilter;
    });

    return (
        <div className="communications-page">

            <div className="communications-header">
                <div>
                    <h1>Communications</h1>
                    <p>Connect with your customers and drivers.</p>
                </div>

                <button
                    className="communication-refresh"
                    onClick={loadContacts}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            <div className="communication-stats">
                <div className="communication-stat">
                    <Users size={24} />
                    <div>
                        <h3>{contacts.filter(c => c.contact_type === "Customer").length}</h3>
                        <p>Customers</p>
                    </div>
                </div>

                <div className="communication-stat">
                    <Truck size={24} />
                    <div>
                        <h3>{contacts.filter(c => c.contact_type === "Driver").length}</h3>
                        <p>Drivers</p>
                    </div>
                </div>

                <div className="communication-stat">
                    <MessageCircle size={24} />
                    <div>
                        <h3>{contacts.length}</h3>
                        <p>Total Contacts</p>
                    </div>
                </div>
            </div>

            <div className="communication-parcel-lookup">
                <div className="communication-section-title">
                    <h2>Parcel Notification Lookup</h2>
                    <Package size={22} />
                </div>

                <p>Find a parcel and prepare a notification using its actual details.</p>

                <div className="communication-parcel-search">
                    <input
                        type="text"
                        placeholder="Enter parcel tracking number..."
                        value={trackingNumber}
                        onChange={(e) => setTrackingNumber(e.target.value)}
                    />

                    <button
                        onClick={lookupParcel}
                        disabled={parcelLoading}
                    >
                        <Search size={17} />
                        {parcelLoading ? "Searching..." : "Find Parcel"}
                    </button>
                </div>

                {parcelError && (
                    <p className="communication-error">{parcelError}</p>
                )}

                {parcel && (
                    <div className="communication-parcel-result">

                        <div className="communication-parcel-heading">
                            <div>
                                <strong>{parcel.tracking_number}</strong>
                                <span>Parcel found</span>
                            </div>

                            <span className="communication-parcel-status">
                                {parcel.status}
                            </span>
                        </div>

                        <div className="communication-parcel-details">
                            <div>
                                <MapPin size={17} />
                                <span>
                                    {parcel.origin} → {parcel.destination}
                                </span>
                            </div>

                            <p>
                                Sender: <strong>{parcel.sender_name}</strong>
                            </p>

                            <p>
                                Recipient: <strong>{parcel.recipient_name}</strong>
                            </p>

                            {parcel.expected_arrival_date && (
                                <p>
                                    Expected arrival: <strong>{parcel.expected_arrival_date}</strong>
                                </p>
                            )}
                        </div>

                        <div className="communication-parcel-actions">
                            <button
                                onClick={() => selectParcelContact("sender")}
                                disabled={!parcel.sender_phone}
                            >
                                Message Sender
                            </button>

                            <button
                                onClick={() => selectParcelContact("recipient")}
                                disabled={!parcel.recipient_phone}
                            >
                                Message Recipient
                            </button>
                        </div>

                    </div>
                )}
            </div>

            <div className="communication-layout">

                <div className="communication-contacts">

                    <div className="communication-section-title">
                        <h2>Contacts</h2>
                        <span>{filteredContacts.length}</span>
                    </div>

                    <div className="communication-search">
                        <Search size={18} />

                        <input
                            type="text"
                            placeholder="Search name, phone or vehicle..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="communication-filters">
                        {["All", "Customer", "Driver"].map(type => (
                            <button
                                key={type}
                                className={filter === type ? "active" : ""}
                                onClick={() => setFilter(type)}
                            >
                                {type}
                            </button>
                        ))}
                    </div>

                    <div className="communication-contact-list">

                        {loading && (
                            <p className="communication-empty">Loading contacts...</p>
                        )}

                        {!loading && error && (
                            <p className="communication-error">{error}</p>
                        )}

                        {!loading && !error && filteredContacts.length === 0 && (
                            <p className="communication-empty">No contacts found.</p>
                        )}

                        {!loading && filteredContacts.map(contact => (
                            <button
                                key={`${contact.contact_type}-${contact.id}`}
                                className={`communication-contact ${
                                    selected?.contact_type === contact.contact_type &&
                                    selected?.id === contact.id ? "selected" : ""
                                }`}
                                onClick={() => {
                                    setSelected(contact);
                                    setMessage("");
                                    setError("");
                                }}
                            >
                                <div className="communication-contact-icon">
                                    {contact.contact_type === "Driver" ? (
                                        <Truck size={20} />
                                    ) : (
                                        <Users size={20} />
                                    )}
                                </div>

                                <div className="communication-contact-info">
                                    <strong>{contact.name || "Unnamed contact"}</strong>
                                    <span>{contact.phone}</span>

                                    {contact.registration_number && (
                                        <small>{contact.registration_number}</small>
                                    )}
                                </div>

                                <span className="communication-type">
                                    {contact.contact_type}
                                </span>
                            </button>
                        ))}

                    </div>
                </div>

                <div className="communication-compose">

                    <div className="communication-section-title">
                        <h2>Compose Message</h2>
                        <MessageSquare size={22} />
                    </div>

                    {selected ? (
                        <>
                            <div className="communication-selected">
                                <div className="communication-contact-icon">
                                    <Phone size={21} />
                                </div>

                                <div>
                                    <strong>{selected.name}</strong>
                                    <p>{selected.phone}</p>
                                    <small>{selected.contact_type}</small>
                                </div>
                            </div>

                            <label>Quick Message Templates</label>

                            <div className="communication-templates">
                                {templates.map((template) => (
                                    <button
                                        key={template.name}
                                        type="button"
                                        onClick={() => setMessage(template.message(selected))}
                                    >
                                        {template.name}
                                    </button>
                                ))}
                            </div>

                            <label>Message</label>

                            <textarea
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                placeholder="Type your message here..."
                                rows={7}
                            />

                            <div className="communication-message-count">
                                {message.length} characters
                            </div>

                            <div className="communication-actions">

                                <button
                                    className="communication-whatsapp"
                                    onClick={openWhatsApp}
                                    disabled={!message.trim()}
                                >
                                    <MessageCircle size={19} />
                                    WhatsApp
                                </button>

                                <button
                                    className="communication-sms"
                                    onClick={openSMS}
                                    disabled={!message.trim()}
                                >
                                    <Send size={19} />
                                    SMS
                                </button>

                            </div>

                            <p className="communication-note">
                                Your messaging app will open with the message ready.
                                You must press Send to deliver it.
                            </p>
                        </>
                    ) : (
                        <div className="communication-placeholder">
                            <MessageCircle size={45} />
                            <h3>Select a contact</h3>
                            <p>Choose a customer or driver, or look up a parcel above.</p>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}

export default Communications;