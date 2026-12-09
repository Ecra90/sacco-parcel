import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  PackagePlus,
  MapPin,
  Building2,
  Truck,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Wallet,
  Radio,
  Clock,
  Route,
  Bot,
  History,
  Navigation,
  MessageCircle
} from "lucide-react";

const Sidebar = ({ onLogout }) => {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Register Parcel", icon: PackagePlus, path: "/register-parcel" },
    { name: "All Parcels", icon: Package, path: "/parcels" },
    { name: "Track Parcel", icon: MapPin, path: "/track-parcel" },
    { name: "Parcel History", icon: History, path: "/parcel-history" },
    { name: "SACCO Branches", icon: Building2, path: "/branches" },
    { name: "Vehicles", icon: Truck, path: "/vehicles" },
    { name: "Vehicle Tracking", icon: Navigation, path: "/vehicle-tracking" },
    { name: "Driver GPS", icon: Radio, path: "/driver-tracking" },
    { name: "Location History", icon: Clock, path: "/vehicle-location-history" },
    {
      name: "Vehicle Route History",
      icon: Route,
      path: "/vehicle-route-history"
    },
    { name: "Customers", icon: Users, path: "/customers" },
    { name: "Payments", icon: Wallet, path: "/payments" },
    { name: "AI Assistant", icon: Bot, path: "/assistant" },
    { name: "Communications", icon: MessageCircle, path: "/communications" },
    { name: "Reports", icon: BarChart3, path: "/reports" },
    { name: "Settings", icon: Settings, path: "/settings" }
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        <Package size={28} />
        <h2>ParcelTrack</h2>
      </div>

      <p className="menu-title">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              to={item.path}
              key={item.name}
              className={({ isActive }) =>
                `menu-item ${isActive ? "active" : ""}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="logout" onClick={onLogout} role="button" tabIndex={0}>
        <LogOut size={19} />
        <span>Logout</span>
      </div>
    </aside>
  );
};

export default Sidebar;