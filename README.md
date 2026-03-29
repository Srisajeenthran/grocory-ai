<div align="center">

![GrocoryAI Banner](./banner.png)

# 🌌 GrocoryAI v2.0

### **Premium AI-Powered Grocery Billing & Retail Operations Platform**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind](https://img.shields.io/badge/Tailwind-4.0-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Gemini](https://img.shields.io/badge/AI-Gemini_2.5_Flash-8E75FF?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](./LICENSE)

---

A full-stack grocery billing and operations management platform built with the **"Midnight Aurora"** design system. Combines extreme glassmorphism, AI-powered analytics, and a professional POS terminal for a world-class retail experience.

[**Features**](#-features) • [**Tech Stack**](#-tech-stack) • [**Setup Guide**](#-quick-start) • [**File Structure**](#-file-structure) • [**Credentials**](#-default-credentials)

</div>

---

## ✨ Features

### 🎯 Core Modules
| Module | Description |
|:---|:---|
| **📊 Dynamic Dashboard** | Real-time stats, live clock, low-stock alerts, recent orders feed, inventory value |
| **💳 Smart POS Terminal** | Product search, barcode scanning (Quagga2), quantity controls, instant checkout |
| **📦 Inventory Manager** | Full CRUD, barcode display, low-stock indicators, category filtering |
| **👥 Customer Directory** | Member registration, visit tracking, VIP tagging, spending history |
| **📈 Analytics & Reports** | Weekly/Monthly/Yearly bar charts, KPI cards, **PDF download** (jsPDF) |
| **🤖 AI Assistant** | Gemini 2.5 Flash powered — full store context, markdown responses |
| **👔 Staff Management** | Multi-role (Admin/Manager/Cashier), RBAC-protected, shop-scoped |
| **👤 Profile Settings** | Profile image upload, shop branding, password change |

### 💰 Admin-Only Configuration
| Setting | Description |
|:---|:---|
| **Tax Rate (0-100%)** | Applied to all POS transactions after discount |
| **Discount Rate (0-100%)** | Global discount applied before tax calculation |

> **Billing Formula:** `Total = (Subtotal - Discount) + Tax on (Subtotal - Discount)`

### 📱 Fully Responsive
- **Desktop**: Floating glass navbar, multi-column layouts
- **Mobile**: Hamburger menu with 2-column grid navigation, stacked layouts, compact tables

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|:---|:---|
| React 19 | UI Framework |
| Vite | Build Tool & Dev Server |
| Tailwind CSS 4 | Styling (Midnight Aurora design) |
| Redux Toolkit | Auth & Cart State |
| React Query (TanStack) | Server State & Caching |
| Framer Motion | Animations |
| Lucide React | Icons |
| jsPDF | PDF Report Generation |
| Quagga2 | Barcode Scanning |
| react-to-print | Invoice Printing |

### Backend
| Technology | Purpose |
|:---|:---|
| Node.js + Express | REST API Server |
| MongoDB + Mongoose | Database & ODM |
| JWT | Authentication |
| Google Gemini 2.5 Flash | AI Assistant |
| ExcelJS | Excel Report Generation |
| Docx | Word Document Generation |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ — [Download](https://nodejs.org/)
- **MongoDB** Atlas (cloud) or local instance
- **Gemini API Key** — [Google AI Studio](https://aistudio.google.com/)

### 1️⃣ Clone the Repository
```bash
git clone https://github.com/Srisajeenthran/grocory-ai.git
cd grocory
```

### 2️⃣ Setup Backend
```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGODB_URI=mongodb+srv://your-connection-string
JWT_SECRET=your-secret-key
GEMINI_API_KEY=your-gemini-api-key
```

Start the server:
```bash
npm run dev
```

### 3️⃣ Setup Frontend
```bash
cd ../client
npm install
npm run dev
```

### 4️⃣ Open the App
```
http://localhost:5173
```

> [!IMPORTANT]
> Both the backend (port 5000) and frontend (port 5173) must be running simultaneously.

---

## 🔑 Default Credentials

| Role | Email | Password |
|:---|:---|:---|
| **Admin** | `admin@grocory.ai` | `admin123` |
| **Cashier** | `admincashier@grocory.ai` | `admin123` |

> Admin has full access. Cashier is restricted to POS, Inventory, and Customers.

---

## 📁 File Structure

```
grocory/
├── .gitignore
├── README.md
├── banner.png
├── run.txt
├── system architecture.txt
│
├── client/                          # React Frontend
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx                 # Entry point
│       ├── App.jsx                  # Router & Layout
│       ├── index.css                # Global styles
│       │
│       ├── pages/                   # Full-screen modules
│       │   ├── Dashboard.jsx        # Live stats, alerts, recent orders
│       │   ├── POS.jsx              # Point of Sale terminal
│       │   ├── Inventory.jsx        # Product management
│       │   ├── Customers.jsx        # Customer directory
│       │   ├── Reports.jsx          # Analytics + PDF export
│       │   ├── AIAssistant.jsx      # Gemini AI chat
│       │   ├── Staff.jsx            # Staff management
│       │   ├── Profile.jsx          # User settings + Tax/Discount
│       │   └── Login.jsx            # Authentication
│       │
│       ├── components/              # Reusable UI components
│       │   ├── ai/                  # AISearchBar, ChatWidget, InsightCard
│       │   ├── billing/             # InvoiceCard (printable receipt)
│       │   ├── customers/           # CustomerModal
│       │   ├── inventory/           # ProductModal
│       │   ├── layout/              # Navbar (responsive)
│       │   ├── pos/                 # BarcodeScanner
│       │   ├── staff/               # StaffModal
│       │   └── ui/                  # GlassCard, ConfirmModal
│       │
│       ├── context/                 # ToastContext
│       ├── hooks/                   # useAIChat
│       ├── router/                  # ProtectedRoute
│       ├── services/                # apiService, aiService
│       └── store/                   # Redux (authSlice, cartSlice, store)
│
└── server/                          # Express Backend
    ├── server.js                    # Entry point
    ├── package.json
    │
    ├── config/                      # DB connection
    ├── controllers/                 # Route handlers
    │   ├── aiController.js          # AI chat + report generation
    │   ├── authController.js        # Auth + Tax/Discount config
    │   ├── customerController.js
    │   ├── dashboardController.js   # Stats + Reports data
    │   ├── orderController.js
    │   └── productController.js
    │
    ├── middleware/
    │   ├── auth.js                  # JWT verification
    │   └── aiContextBuilder.js      # Injects DB context for AI
    │
    ├── models/                      # Mongoose schemas
    │   ├── User.js                  # + taxRate, discountRate, profileImage
    │   ├── Product.js
    │   ├── Order.js
    │   ├── Customer.js
    │   └── ChatSession.js
    │
    ├── routes/                      # API routes
    ├── services/                    # aiService, fileService
    ├── scripts/                     # seed.js (DB seeder)
    └── public/downloads/            # AI-generated reports cache
```

---

## 🏗 System Architecture

```mermaid
graph TD
    User((Admin / Cashier)) -->|React SPA| FE[Frontend: React 19 + Vite]
    FE -->|REST API| BE[Backend: Express + Node.js]
    BE -->|Mongoose ODM| DB[(MongoDB Atlas)]
    BE -->|Context Injection| AI[Gemini 2.5 Flash]
    AI -->|Analysis & Reports| BE
    BE -->|JWT + RBAC| FE
    FE -->|jsPDF| PDF[PDF Report Download]
```

---

## 🎨 Design System — "Midnight Aurora"

| Element | Implementation |
|:---|:---|
| **Background** | Deep slate gradients (`slate-950`) with ambient blur orbs |
| **Glass Cards** | `bg-slate-900/40 backdrop-blur-2xl border-slate-700/50` |
| **Buttons** | Blue-600 with shadow glow (`shadow-blue-500/20`) |
| **Typography** | Gradient text (`from-white to-slate-400`) |
| **Animations** | Framer Motion hover/scale effects |
| **Mobile Nav** | Hamburger → slide-down 2-column grid |

---

<div align="center">

### Built for the Future of Retail 🚀

**GrocoryAI v2.0 — 2026**

Made with ❤️ using React, Express, MongoDB & Gemini AI

</div>
