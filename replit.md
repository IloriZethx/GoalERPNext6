# Construction ERP System | نظام إدارة البناء المتكامل

## نظرة عامة | Overview

نظام ERP متكامل لإدارة شركات الإنشاءات مع وحدة خرسانة جاهزة متقدمة وتتبع GPS للشاحنات. النظام يدعم اللغتين العربية والإنجليزية مع دعم كامل لـ RTL.

A comprehensive ERP system for construction companies with advanced ready-mix concrete module and GPS tracking for trucks. The system supports both Arabic and English with full RTL support.

## التقنيات المستخدمة | Technology Stack

### Frontend
- **React 18** with TypeScript
- **Wouter** for client-side routing
- **TanStack Query (React Query)** for data fetching and caching
- **Tailwind CSS** for styling
- **Shadcn UI** for component library
- **i18n** custom implementation for Arabic/English localization

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** (Neon) for database
- **Drizzle ORM** for database operations
- **Zod** for validation

### Development Tools
- **Vite** for build tooling
- **TypeScript** for type safety
- **ESBuild** for fast builds

## هيكل المشروع | Project Structure

```
├── client/                  # Frontend application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   │   ├── ui/        # Shadcn UI components
│   │   │   ├── Layout.tsx # Main layout with sidebar
│   │   │   └── Header.tsx # Top navigation bar
│   │   ├── contexts/      # React contexts
│   │   │   ├── LanguageContext.tsx  # i18n context
│   │   │   └── ThemeContext.tsx     # Theme management
│   │   ├── lib/
│   │   │   ├── i18n.ts   # Translation strings
│   │   │   └── queryClient.ts
│   │   ├── pages/         # Application pages
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Projects.tsx
│   │   │   ├── Inventory.tsx
│   │   │   ├── Purchasing.tsx
│   │   │   ├── Concrete.tsx
│   │   │   ├── Fleet.tsx
│   │   │   └── Reports.tsx
│   │   ├── App.tsx        # Main app component
│   │   ├── index.css      # Global styles
│   │   └── main.tsx       # Entry point
│   └── index.html
├── server/                 # Backend application
│   ├── db.ts             # Database configuration
│   ├── storage.ts        # Data access layer
│   ├── routes.ts         # API endpoints
│   └── index.ts          # Server entry point
├── shared/               # Shared types and schemas
│   └── schema.ts        # Drizzle schema definitions
└── package.json
```

## الوحدات الرئيسية | Main Modules

### 1. إدارة المشاريع | Projects Management
- إنشاء وتتبع المشاريع الإنشائية
- إدارة المهام والفرق
- تقارير يومية ورفع الصور
- تتبع الميزانية والتكاليف الفعلية

Features:
- Create and track construction projects
- Task and team management
- Daily reports and photo uploads
- Budget tracking and actual cost monitoring

### 2. إدارة المخزون | Inventory Management
- إدارة الأصناف (حديد، أسمنت، رمل، إلخ)
- مخازن متعددة
- حركات المخزون (دخول/خروج/تحويل)
- BOM (Bill of Materials) لكل نشاط

Features:
- Item management (steel, cement, sand, etc.)
- Multiple warehouses
- Stock movements (in/out/transfer)
- BOM for each activity

### 3. المشتريات | Purchasing
- أوامر شراء كاملة
- إدارة الموردين
- استقبال البضائع
- الربط التلقائي بالمخزون

Features:
- Complete purchase orders
- Supplier management
- Goods receiving
- Automatic inventory integration

### 4. الخرسانة الجاهزة | Ready-Mix Concrete
- طلبات خرسانة مع time windows
- إدارة دفعات (batches) مع تتبع الصلاحية
- تعيين الشاحنات والسائقين
- POD (Proof of Delivery) كامل

Features:
- Concrete orders with delivery time windows
- Batch management with workability tracking
- Truck and driver assignment
- Complete POD (photo + signature + quantity)

### 5. إدارة الأسطول | Fleet Management
- بيانات الشاحنات الكاملة
- تتبع GPS (قيد التطوير)
- جدولة الصيانة
- تقارير تشغيلية

Features:
- Complete truck data
- GPS tracking (in development)
- Maintenance scheduling
- Operational reports

### 6. التقارير والمقاييس | Reports & KPIs
- استهلاك المواد
- تكاليف المشاريع
- مقارنة الميزانية vs الفعلي
- استخدام الأسطول

Features:
- Material consumption
- Project costs
- Budget vs Actual comparison
- Fleet utilization

## قاعدة البيانات | Database Schema

### Core Tables

**users** - المستخدمون
- id, username, password, fullName, email, phone
- role (admin, project_manager, inventory_manager, dispatcher, driver, supplier, accountant)
- isActive, createdAt

**projects** - المشاريع
- id, name, nameAr, description, location, clientName, clientPhone
- startDate, endDate, budget, actualCost, status
- managerId → users.id

**tasks** - المهام
- id, projectId → projects.id
- title, titleAr, description
- assignedTo → users.id
- status, priority, dueDate

**items** - الأصناف
- id, name, nameAr, sku, category, unit
- unitPrice, description, reorderLevel

**warehouses** - المخازن
- id, name, nameAr, location
- managerId → users.id

**stockMovements** - حركات المخزون
- id, itemId → items.id
- warehouseId → warehouses.id
- movementType (in, out, transfer)
- quantity, currentStock, reference

**purchaseOrders** - أوامر الشراء
- id, orderNumber, supplierId → suppliers.id
- projectId, orderDate, expectedDate, receivedDate
- status, totalAmount

**concreteOrders** - طلبات الخرسانة
- id, orderNumber, projectId → projects.id
- requestedM3, mixType
- deliveryWindowStart, deliveryWindowEnd
- deliveryLocation, status

**batches** - دفعات الخرسانة
- id, batchNumber, plantId, mixType
- batchTime, expiryTime, batchQty

**dispatches** - التوزيعات
- id, orderId → concreteOrders.id
- batchId → batches.id
- truckId → trucks.id
- driverId → users.id
- assignedAt, eta, actualArrival
- deliveredQty, podPhoto, podSignature
- status

**trucks** - الشاحنات
- id, plateNumber, capacity, status
- currentDriverId → users.id
- lastMaintenanceDate, nextMaintenanceDate

**gpsLogs** - سجلات GPS
- id, driverId → users.id
- truckId → trucks.id
- latitude, longitude, speed, timestamp

## الميزات المطبقة | Implemented Features

### ✅ المهمة 1: Schema & Frontend (مكتملة)
- [x] تعريف جميع مخططات قاعدة البيانات (17 جدول)
- [x] نظام ثنائي اللغة كامل (عربي/إنجليزي)
- [x] دعم RTL للعربية
- [x] نظام ثيم (فاتح/داكن)
- [x] مكونات UI احترافية باستخدام Shadcn
- [x] 7 صفحات رئيسية:
  - لوحة التحكم (Dashboard)
  - المشاريع (Projects)
  - المخزون (Inventory)
  - المشتريات (Purchasing)
  - الخرسانة الجاهزة (Concrete)
  - الأسطول (Fleet)
  - التقارير (Reports)
- [x] Sidebar navigation مع Layout system
- [x] Header مع language/theme toggles
- [x] Responsive design

### 🔨 المهمة 2: Backend (قيد التنفيذ)
- [ ] Database setup (server/db.ts)
- [ ] Storage layer (server/storage.ts)
- [ ] API endpoints (server/routes.ts)
- [ ] Authentication & Authorization
- [ ] Mobile driver API endpoints
- [ ] Business logic validation
- [ ] File upload (POD photos)

### ⏳ المهمة 3: Integration & Testing (معلق)
- [ ] Connect frontend to backend APIs
- [ ] Loading & error states
- [ ] Optimistic updates
- [ ] E2E testing
- [ ] API documentation (OpenAPI)

## صلاحيات المستخدمين | User Roles

1. **Admin (مشرف)** - Full access to all modules
2. **Project Manager (مدير مشروع)** - Projects, tasks, reports
3. **Inventory Manager (مسؤول مخزون)** - Inventory, purchasing
4. **Dispatcher (موزع)** - Concrete orders, dispatches, fleet
5. **Driver (سائق)** - Mobile app access, GPS updates, POD
6. **Supplier (مورد)** - View purchase orders
7. **Accountant (محاسب)** - Financial reports, invoices

## Mobile Driver API Endpoints

### GPS Updates
```
POST /api/driver/gps
Body: { driverId, latitude, longitude, speed, timestamp }
```

### Accept Dispatch
```
POST /api/driver/dispatch/:dispatchId/accept
Body: { driverId }
```

### Update Status
```
PUT /api/driver/dispatch/:dispatchId/status
Body: { status: "en_route" | "arrived" | "delivered" }
```

### Upload POD
```
POST /api/driver/dispatch/:dispatchId/pod
Body: FormData { photo, signature, deliveredQty }
```

## تطوير محلي | Local Development

### Prerequisites
- Node.js 20+
- PostgreSQL database (Replit Helium, Neon, or standard PostgreSQL)

### Setup
```bash
# Install dependencies
npm install

# Push database schema
npm run db:push

# Start development server
npm run dev
```

### Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (auto-configured in Replit)
- `SESSION_SECRET` - Session encryption key (auto-configured in Replit)

### Database Configuration
The application supports three database configurations:
1. **Neon PostgreSQL** - For production deployments (DATABASE_URL contains 'neon.tech')
2. **Standard PostgreSQL** - For Replit development (Helium) or other PostgreSQL servers
3. **Auto-detection** - Automatically selects the correct driver based on DATABASE_URL

### Replit-Specific Configuration
- **Port**: Server runs on port 5000 (configurable via PORT env variable)
- **Host**: Binds to `0.0.0.0` to work with Replit's proxy
- **HMR**: Vite hot-module-replacement configured for Replit's environment
- **Database**: Uses Replit's built-in PostgreSQL (Helium) in development

## الميزات القادمة | Upcoming Features

### Phase 2
- [ ] Google OR-Tools integration for scheduling optimization
- [ ] Real-time GPS tracking with WebSocket
- [ ] Map integration (OSRM/Google Maps)
- [ ] SMS/WhatsApp notifications (Twilio)
- [ ] Payment gateway (Stripe)
- [ ] PDF report generation
- [ ] Excel export

### Phase 3
- [ ] Mobile app for drivers (React Native)
- [ ] Advanced analytics and dashboards
- [ ] Multi-company support
- [ ] API rate limiting
- [ ] Advanced caching strategies

## التراخيص | Licenses

This project is built on Replit and uses the following open-source technologies:
- React (MIT)
- Express (MIT)
- PostgreSQL (PostgreSQL License)
- Drizzle ORM (Apache 2.0)
- Shadcn UI (MIT)
- Tailwind CSS (MIT)

## المساهمة | Contributing

This is a private ERP system for construction management. For questions or support, contact the development team.

## الدعم | Support

For issues or feature requests, please contact:
- Email: support@construction-erp.com
- Documentation: This file (replit.md)

---

**Last Updated:** 2025-11-14  
**Version:** 1.0.0 (MVP)  
**Status:** Phase 1 Complete - Frontend ✅ | Backend In Progress 🔨 | Replit Environment ✅
