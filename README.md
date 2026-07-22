# 📦 AssetMgr - Enterprise Asset Management System

AssetMgr is a full-stack enterprise application designed to streamline IT asset tracking, employee equipment assignment, and financial reporting. It features a secure REST API backend and a modern, responsive React dashboard.

## 🚀 Key Features

* **Dashboard Analytics:** Real-time visualization of asset distribution and stock status.
* **Inventory Management:** CRUD operations for assets with categorization (Laptops, Phones, etc.).
* **Employee Directory:** Manage staff details and track equipment assignments per user.
* **Smart Assignment Logic:** Automatically handle asset status changes (Available <-> Assigned).
* **Financial Reports:** Automated calculation of total inventory value and utilization rates.
* **Security:** Role-based access control with secure Login authentication.
* **Data Export:** Export inventory and employee data to CSV for external processing.

## 🛠️ Tech Stack

**Backend:**
* Java 21 / Spring Boot 3
* Spring Data JPA (Hibernate)
* Spring Security (Basic Auth)
* PostgreSQL Database

**Frontend:**
* React (TypeScript) + Vite
* Axios (HTTP Client)
* Recharts (Data Visualization)
* CSS3 (Custom Responsive Design)

## 📸 Screenshots

**Login**
![Login Page](./screenshots/login.png)

**Dashboard**
![Dashboard](./screenshots/dashboard.png)

**Asset Inventory**
![Assets Table](./screenshots/assets-table.png)

**Employee Directory**
![Employee Directory](./screenshots/employee.png)

**Add Asset**
![Add Asset Modal](./screenshots/add-asset-modal.png)

**Reports**
![Reports](./screenshots/reports.png)

## ⚙️ How to Run Locally

### 1. Backend Setup
1.  Ensure PostgreSQL is running on port `5432`.
2.  Create a database named `asset_management` (or use your default).
3.  Navigate to the backend folder and run:
    ```bash
    ./mvnw spring-boot:run
    ```

### 2. Frontend Setup
1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

### 3. Access
* Open browser at `http://localhost:5173`
* **Default Credentials:** `admin` / `admin123`

---
Developed by Alex Marin
