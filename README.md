# DeptStock – Department Inventory Management System
> **Academic MCA MERN Stack Case Study (Case Study No. 43)**  
> A centralized, production-grade departmental inventory and asset management platform engineered with modern SaaS aesthetics, glassmorphism, neumorphism, interactive 3D warehouse visualizers, and strict audit compliance.

---

## 1. Executive Summary & Objective

**DeptStock** is a full-stack MERN web application built to eliminate fragmented departmental asset tracking, lost lab equipment, unrecorded stock changes, and arbitrary inventory edits. Designed specifically for academic departments (Computer Science, Electronics, Robotics, AV/Classrooms, and Administration), DeptStock introduces an immutable transaction history for all stock movements.

### Key Highlights
- **Zero Static Hardcoding:** All analytics, card statistics, low-stock alerts, category counts, and movements are dynamically calculated from MongoDB aggregation pipelines.
- **Strict Business Policy Enforcement:** Direct manual quantity edits on inventory items are locked. All subsequent stock updates must be executed through **Stock In** (intake) or **Stock Out** (issue) operations to maintain an unbroken audit trail.
- **Relational Integrity Guard:** Categories containing associated inventory items cannot be deleted without first reassigning or removing those items.
- **Interactive 3D Visualizer:** An interactive Three.js / React Three Fiber 3D warehouse scene featuring floating inventory crates, cargo pallets, and RFID beacons with orbital damping.

---

## 2. Technology Stack

### Frontend (`client/`)
- **Core:** React.js 19 + Vite (Pure JavaScript & JSX)
- **Styling & Design System:** Tailwind CSS v4 with custom CSS variables for Glassmorphism & Neumorphic surfaces
- **3D Components:** Three.js, `@react-three/fiber`, `@react-three/drei`
- **Charts & Visualizations:** Recharts (Donut & Bar charts)
- **Icons:** Lucide React
- **Animations:** Motion (Framer Motion)
- **API Client:** Axios with centralized interceptors and response mapping
- **Routing:** React Router DOM (v7)

### Backend (`server/`)
- **Runtime:** Node.js (ES Modules)
- **Framework:** Express.js
- **Database ODM:** Mongoose
- **Database:** MongoDB (Local, MongoDB Atlas, with automatic in-memory fallback for instant demonstration)
- **Validation & Utilities:** Express Validator, CORS, Morgan, Dotenv

---

## 3. Visual Design System

The UI combines modern enterprise SaaS design languages:
1. **Glassmorphism:** Frosted glass navigation bars (`backdrop-blur-md`), translucent borders, layered elevated cards, and floating status pills.
2. **Neumorphism:** Tactile raised buttons (`neu-button`), soft dual-tone surface drop shadows (`--neu-shadow-sm`), recessed input controls (`neu-inset`), and pressed states.
3. **Color Palette:**
   - **Primary Background:** `#F3F6FC`
   - **Surface:** `#FFFFFF`
   - **Primary Blue:** `#4779E8`
   - **Dark Navy:** `#182B49`
   - **Success Green:** `#20B486`
   - **Warning Orange:** `#F59E0B`
   - **Danger Red:** `#EF4444`
   - **Muted Slate:** `#64748B` / `#94A3B8`
4. **Layout:** Slim collapsible sidebar (236px expanded, 74px collapsed), compact top header with live MongoDB connection status badge, and mobile drawer.

---

## 4. Application Architecture

```
Deparment Inventory Systeme/
├── client/                     # Frontend React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── 3D/             # React Three Fiber 3D warehouse scene
│   │   │   ├── Modals/         # Add, Edit, Details, Stock, Category, Delete modals
│   │   │   ├── Navbar.jsx      # Top header with live status & fast actions
│   │   │   ├── Sidebar.jsx     # Slim collapsible navigation sidebar
│   │   │   ├── StatCard.jsx    # Neumorphic metric card
│   │   │   ├── CategoryPieChart.jsx # Recharts donut category breakdown
│   │   │   ├── StockStatusBarChart.jsx # Recharts stock status breakdown
│   │   │   ├── RecentMovementsTable.jsx # Quick transaction movement list
│   │   │   ├── LowStockAlerts.jsx # Urgent threshold alerts with restock shortcut
│   │   │   └── Toast.jsx       # Floating notification alert component
│   │   ├── context/
│   │   │   └── InventoryContext.jsx # Global state, modal openers, toast dispatcher
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx   # Analytics dashboard with 3D welcome section
│   │   │   ├── Inventory.jsx   # Full CRUD inventory asset manager
│   │   │   ├── Categories.jsx  # Category management with association guards
│   │   │   ├── StockMovements.jsx # Stock in/out operations and audit log
│   │   │   └── NotFound.jsx    # 404 page
│   │   ├── services/
│   │   │   └── api.js          # Centralized Axios REST client
│   │   ├── App.jsx             # Root layout & route configuration
│   │   ├── index.css           # Design tokens, glassmorphism & neumorphism CSS
│   │   └── main.jsx            # Entry point
│   ├── vite.config.js          # Vite config with proxy & Tailwind plugin
│   └── package.json
│
├── server/                     # Backend Node.js + Express + Mongoose
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js           # MongoDB connection with embedded fallback
│   │   ├── controllers/
│   │   │   ├── dashboardController.js # Aggregations for dynamic stats & charts
│   │   │   ├── inventoryController.js # CRUD & quantity lock enforcement
│   │   │   ├── categoryController.js  # CRUD & item association guard
│   │   │   └── stockController.js     # Atomic Stock In/Out & transaction logging
│   │   ├── models/
│   │   │   ├── Category.js     # Category schema with virtual item count
│   │   │   ├── InventoryItem.js# Inventory schema with status calculation
│   │   │   └── StockTransaction.js # Immutable transaction schema
│   │   ├── routes/
│   │   │   ├── dashboardRoutes.js
│   │   │   ├── inventoryRoutes.js
│   │   │   ├── categoryRoutes.js
│   │   │   └── stockRoutes.js
│   │   ├── utils/
│   │   │   └── seeder.js       # Realistic department seed data & auto-seeder
│   │   ├── app.js              # Express app, middleware, routes, error handling
│   │   └── server.js           # Server bootstrap & graceful shutdown
│   ├── .env                    # Environment configuration
│   └── package.json
│
├── package.json                # Root package with unified scripts
└── README.md                   # Complete master documentation
```

---

## 5. Modules & Features

### Module 1: Analytics Dashboard
- **Dynamic Aggregate Metrics:** Total items, total stock quantity, available stock, low-stock items count, out-of-stock items count, and total categories.
- **Recharts Visualizations:**
  - Inventory distribution by Category (Donut chart with custom tooltip).
  - Stock Status Breakdown (Bar chart: In Stock vs Low Stock vs Out of Stock).
- **Interactive 3D Warehouse Scene:** Floating inventory cargo boxes, wooden pallets, and RFID beacons rendered in WebGL via `@react-three/fiber` and `@react-three/drei`.
- **Urgent Low-Stock Alerts:** Automatically flags items where `quantity <= minThreshold` with a 1-click **Restock** shortcut.
- **Recent Movement Feed:** Shows real-time stock-in and stock-out records with relative timestamps.

### Module 2: Inventory Management
- **Full CRUD Support:** Register new items, view catalog, view full specifications dialog, edit attributes, and delete items.
- **Attributes Tracked:** Item Name, Item Code (with auto-generation tool), Category ref, Department, Storage Location, Condition (`New`, `Good`, `Damaged`), Quantity, Minimum Threshold, Unit (`Pieces`, `Units`, `Boxes`, `Sets`, etc.), and Description.
- **Search & Multi-Filtering:**
  - Instant text search across Item Name, Item Code, Location, and Department.
  - Category filter dropdown.
  - Stock status filter (`All`, `In Stock`, `Low Stock`, `Out of Stock`).
  - Condition filter (`New`, `Good`, `Damaged`).
  - Multi-column sorting (`Name`, `Quantity`, `Item Code`, `Date Created`).
  - Server-side pagination controls.
- **Critical Business Policy:** Direct quantity editing is strictly locked. The edit modal clearly displays the current stock as read-only with a direct button to perform an audited Stock Movement.

### Module 3: Category Management
- Categorize equipment into distinct departmental clusters.
- **Fields:** Category Name, Description, Created Date.
- **Virtual Association Count:** Each card shows the exact number of unique items and total stock units categorized under it.
- **Deletion Protection:** Prevents deleting categories currently linked to inventory items, returning an explanatory message.

### Module 4: Stock Movement & Audit Trail
- **Stock In (+ Incoming):**
  - Select item, enter incoming quantity (> 0), select or enter reason (e.g., Annual Budget Procurement, Grant Allocation), specify authorized staff, and add notes.
  - Atomically increments item stock: `newStock = previousStock + incomingQty`.
  - Generates unique reference code (`STK-IN-XXXXXX-XXXX`).
- **Stock Out (- Outgoing):**
  - Select item, enter outgoing quantity (> 0), specify reason (e.g., Issued to MCA Project Teams, Classroom Installation, Damaged Write-off), and recipient.
  - **Strict Validation:** Prevents negative inventory. Rejects operations where `outgoingQty > currentStock`.
  - Atomically decrements item stock: `newStock = previousStock - outgoingQty`.
  - Generates unique reference code (`STK-OUT-XXXXXX-XXXX`).
- **Audit Log Table:** Complete searchable ledger of all historical transactions with filter by type (IN/OUT), before/after stock snapshot, and custodian name.

---

## 6. REST API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/dashboard/stats` | Dynamic dashboard aggregations & chart data |
| `GET` | `/api/inventory` | Search, filter, sort & paginate inventory items |
| `GET` | `/api/inventory/:id` | Get item details + transaction history |
| `POST` | `/api/inventory` | Create new inventory item (auto-logs initial intake) |
| `PUT` | `/api/inventory/:id` | Update item details (quantity modification locked) |
| `DELETE` | `/api/inventory/:id` | Remove inventory item and associated logs |
| `GET` | `/api/categories` | List all categories with item & stock counts |
| `GET` | `/api/categories/:id` | Get single category with attached items |
| `POST` | `/api/categories` | Create new category |
| `PUT` | `/api/categories/:id` | Update category details |
| `DELETE` | `/api/categories/:id` | Delete category (rejected if items are attached) |
| `POST` | `/api/stock/in` | Perform Stock In operation |
| `POST` | `/api/stock/out` | Perform Stock Out operation (validates against deficit) |
| `GET` | `/api/stock/transactions` | Search and paginate transaction audit ledger |

---

## 7. Getting Started & Running

### Prerequisites
- Node.js (v18+ or v20+)
- MongoDB (Optional: The application automatically spins up an embedded MongoDB instance if no local MongoDB daemon or Atlas URI is detected)

### Environment Configuration (`server/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/deptstock
CLIENT_URL=http://localhost:5173
```

### Running the Backend
```bash
cd server
npm install
npm start
```
*The server boots on `http://localhost:5000`. On first run, it automatically populates realistic department items, categories, and audit logs.*

### Running the Frontend
```bash
cd client
npm install
npm run dev
```
*The client boots on `http://localhost:5173`.*

---

## 8. Academic Evaluation Notes (MCA Case Study No. 43)
- **MVC Architecture:** Separation of Concerns (React Components -> Axios Service -> Express Routes -> Controllers -> Mongoose Models -> MongoDB).
- **Concurrency & Atomicity:** MongoDB atomic operations (`$inc` and conditional updates) prevent race conditions during concurrent stock issues.
- **Resilience:** Includes automated embedded database fallback for reviewers evaluating the project without a pre-configured MongoDB service.

