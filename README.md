
# SACCO Parcel Tracking & Management System

A web-based parcel management and tracking platform designed to streamline parcel operations within SACCO transportation services. The system provides administrators with tools to manage parcels, customers, branches, vehicles, payments, and parcel deliveries through a centralized dashboard.

## Overview

The SACCO Parcel Tracking & Management System is designed to improve efficiency, accountability, and transparency in parcel transportation operations.

It enables SACCO administrators to register parcels, monitor their movement, manage transport vehicles, track parcel histories, and oversee payment transactions from one centralized platform.

The system also provides parcel tracking functionality to make it easier to monitor parcel delivery progress.

## Key Features

### 1. Dashboard
- Centralized administrative dashboard.
- Overview of parcel operations.
- Summary of registered parcels and customers.
- Quick access to management modules.

### 2. Parcel Management
- Register new parcels.
- View all registered parcels.
- Track parcel delivery status.
- Access individual parcel records.
- View parcel movement history.

### 3. Parcel Tracking
- Track parcels through their tracking information.
- Monitor parcel delivery progress.
- View parcel status and history.
- Access tracking information.

### 4. Branch Management
- Register SACCO branches.
- View available branches.
- Manage branch information.

### 5. Vehicle Management
- Register and manage SACCO vehicles.
- Store vehicle registration details.
- Assign drivers to vehicles.
- Monitor vehicle information.

### 6. Vehicle Tracking
- Interactive map-based vehicle tracking.
- View vehicle locations.
- Monitor vehicle movement status.
- Access vehicle route history.
- Refresh vehicle location information.

### 7. Customer Management
- Register customers.
- View customer information.
- Manage customer records.

### 8. Payment Management
- Record parcel payments.
- View payment transactions.
- Monitor payment information.

### 9. Reports
- Access operational reports.
- Review parcel and payment information.
- Monitor system activities.

### 10. Settings & Administration
- Manage system settings.
- Administrator profile management.
- Session management and logout.
- User authentication.

## Technology Stack

### Frontend
- React.js
- React Router
- JavaScript
- CSS3
- Lucide React Icons
- Leaflet Maps

### Backend
- Python
- Flask
- Flask REST API

### Database
- MySQL

### Development Tools
- Git & GitHub
- Visual Studio Code
- Postman
- phpMyAdmin

## Project Structure

The project is organized into two main applications:

### Frontend

```text
sacco-parcel/
│
├── public/
├── src/
│   ├── components/
│   ├── pages/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
│
└── package.json
```

### Backend

```text
sacco-backend/
│
├── app.py
├── db.py
├── auth.py
├── parcels.py
├── customers.py
├── branches.py
├── vehicles.py
├── payments.py
├── settings.py
└── assistant.py
```

## Installation & Setup

### Prerequisites

Ensure you have installed:

- Node.js and npm
- Python 3
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### 2. Frontend Setup

Navigate to the frontend directory:

```bash
cd sacco-parcel
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd sacco-backend
```

Install the required Python dependencies:

```bash
pip install flask flask-cors mysql-connector-python
```

Start the Flask server:

```bash
python3 app.py
```

The backend API runs at:

```text
http://127.0.0.1:5000
```

### 4. Database Configuration

1. Start your MySQL server.
2. Create the project database.
3. Configure your database connection in `db.py`.
4. Import or create the required database tables.
5. Ensure the backend has the correct database credentials.

**Important:** Database credentials should be stored securely in environment variables rather than committed to GitHub.

## Application Modules

| Module | Description |
|---|---|
| Dashboard | Overview of SACCO operations |
| Register Parcel | Register incoming parcels |
| All Parcels | View registered parcels |
| Track Parcel | Track parcel deliveries |
| Parcel History | View parcel movement records |
| Branches | Manage SACCO branches |
| Vehicles | Manage transport vehicles |
| Vehicle Tracking | Monitor vehicle locations |
| Vehicle Route History | View vehicle movement history |
| Customers | Manage customer information |
| Payments | Manage parcel transactions |
| Reports | Review operational information |
| Settings | Configure system preferences |

## Security

The system incorporates administrative authentication and session management.

Additional security measures include:
- Secure password handling.
- Protected administrative endpoints.
- Database credential protection.
- Input validation.
- Controlled access to management modules.

## Project Status

**Development Status: In Progress**

The system is currently under active development, with its core management modules and tracking functionality being implemented and refined.

Some features may undergo changes as development continues.

## Future Improvements

Planned enhancements include:

- Advanced parcel tracking notifications.
- WhatsApp and SMS customer communication.
- Intelligent chatbot assistance.
- Automated delivery notifications.
- Advanced analytics and reporting.
- Improved route monitoring.
- Enhanced customer-facing tracking portal.

## Author

**Ecra Wangeci Muthoni**

Certified Full Stack Developer  
BSc Information Technology Student

GitHub: [Ecra90](https://github.com/Ecra90)

Portfolio: https://ecradev-nu.vercel.app

---

## License

This project is currently under development. Licensing and distribution terms will be established upon release.
