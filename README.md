# Basic E-Commerce Store

A lightweight, full-stack E-Commerce web application built with FastAPI (Python) and Vanilla JavaScript. Features dynamic product listings, a fully interactive frontend shopping cart, and a persistent local database.

Developed as a production-ready, clean, and modern project conforming to full-stack engineering standards.

---

## 🚀 Key Features

* **Dynamic Product Catalog**: Fetches product listings from a FastAPI backend with live stock counters and warnings.
* **Interactive Shopping Cart**: Persistent slide-out drawer cart state saved using `localStorage`. Modifiers for adding, removing, and adjusting item quantities dynamically without page reloads.
* **User Authentication**: Secure Login & Sign Up portal. Passwords hashed in database using standard library `PBKDF2-HMAC-SHA256` with unique salts.
* **Guarded Pages & Scoping**: Checkout form validations and order history lists are secured behind login guards. Order histories are completely isolated between users.
* **Glassmorphic UI**: Beautiful, premium dark-slate aesthetic using Tailwind CSS and Outfit typography. Responsive design that adapts from mobile layouts to wide desktops.
* **Integration Tests**: Self-contained Python test scripts checking DB schema, REST endpoints, and authentication validations.
* **One-Click Launchers**: PowerShell and Bash scripts that manage dependencies, database seeders, and start the application instantly.

---

## 🛠️ Technology Stack

* **Backend**: Python 3.9+, FastAPI, Uvicorn, Pydantic
* **Frontend**: HTML5, Tailwind CSS, Vanilla JavaScript, FontAwesome
* **Database**: SQLite3

---

## 📁 Project Structure

```
├── database/
│   ├── init_db.py         # Creates tables, seeds products & mock test user
│   └── ecommerce.db       # Local SQLite database (git ignored)
├── backend/
│   ├── requirements.txt   # Backend dependencies
│   └── app/
│       ├── database.py    # Database connection manager
│       ├── schemas.py     # Pydantic validation schemas
│       ├── crud.py        # SQL query statements
│       └── main.py        # FastAPI routing entry point
├── frontend/
│   ├── index.html         # Homepage & drawer cart UI
│   ├── login.html         # Login / Sign-up portal
│   ├── checkout.html      # Secure checkout form
│   ├── confirmation.html  # Order confirmation success page
│   ├── history.html       # Customer orders dashboard
│   └── js/
│       ├── auth.js        # Auth session, page guards, and nav states
│       ├── cart.js        # Cart local storage management
│       ├── main.js        # Dynamic product grid loading & search
│       ├── checkout.js    # Checkout submission API communicator
│       └── history.js     # History list drawer accordion toggles
├── run.ps1                # One-click startup script for Windows
├── run.sh                 # One-click startup script for macOS/Linux
├── verify_checkout.py     # Checkout checkout/stock integration tests
└── verify_auth.py         # Authentication & order isolation integration tests
```

---

## ⚙️ Quick Start

### 1. Automated Launch
Open a terminal in the project directory and run the launcher script.

* **On Windows (PowerShell)**:
  ```powershell
  .\run.ps1
  ```
* **On macOS / Linux (Terminal)**:
  ```bash
  chmod +x run.sh
  ./run.sh
  ```

This will automatically install dependencies, initialize and seed the database, launch the backend API and frontend client, and open the homepage in your browser.

### 2. Manual Installation
If you prefer running components separately:

#### Install dependencies:
```bash
pip install -r backend/requirements.txt
```

#### Initialize Database:
```bash
python database/init_db.py
```

#### Run FastAPI Server:
```bash
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

#### Run Frontend Static Server:
```bash
python -m http.server 3000 --directory frontend
```

Now, navigate to:
* **Frontend**: `http://localhost:3000`
* **API Docs**: `http://localhost:8000/docs`

---

## 👤 Test Credentials
The database seeds with a default user profile to test authentication immediately:
* **Username**: `intern`
* **Password**: `password123`

---

## 🧪 Integration Verification Tests
To run verification audits directly from your terminal:

* **Verify Product Stock Decrements**:
  ```bash
  python verify_checkout.py
  ```
* **Verify Login, Registration, and User Order Isolation**:
  ```bash
  python verify_auth.py
  ```
