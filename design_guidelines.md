# Design Guidelines: Construction ERP System

## Design Approach: Enterprise Design System
**Selected System:** Ant Design (Material Design as alternative)
**Rationale:** Proven for data-heavy enterprise applications with excellent table/form components, RTL support for Arabic, and comprehensive component library for complex workflows.

## Core Design Principles
1. **Information Clarity:** Prioritize data readability and quick scanning
2. **Workflow Efficiency:** Minimize clicks, maximize productivity
3. **Bilingual Integrity:** Equal quality in Arabic (RTL) and English (LTR)
4. **Role Context:** Visual hierarchy adapts to user permissions

## Typography System

**Font Stack:**
- Primary: 'Inter' for English, 'IBM Plex Sans Arabic' for Arabic
- Load via Google Fonts CDN
- Monospace: 'Roboto Mono' for numbers, IDs, codes

**Hierarchy:**
- Page Titles: text-2xl font-semibold
- Section Headers: text-lg font-medium
- Card Titles: text-base font-medium
- Body Text: text-sm font-normal
- Captions/Meta: text-xs text-gray-600
- Data Tables: text-sm (consistent sizing for scanning)

## Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16
- Component padding: p-4 or p-6
- Section gaps: gap-6 or gap-8
- Page margins: px-6 py-4

**Grid Structure:**
- Dashboard: 12-column grid (3-4 cards per row on desktop)
- Data tables: Full-width with horizontal scroll on mobile
- Forms: 2-column layout (desktop), single-column (mobile)
- Sidebar: Fixed 240px (collapsed to 64px icon-only)

## Application Structure

### Navigation
- **Top Bar (60px fixed):**
  - Logo/company name (left)
  - Language toggle (AR/EN)
  - Notifications bell
  - User avatar with role badge
  - Quick search (projects, orders, items)

- **Sidebar (240px):**
  - Collapsible sections by module
  - Icon + label (icons from Heroicons)
  - Active state: subtle background, bold text, left accent bar (4px)
  - Modules: Dashboard, Projects, Inventory, Purchasing, Ready-Mix, Fleet, Reports

### Dashboard Layouts

**Project Dashboard:**
- Stats cards (4-across): Active Projects, Pending Tasks, Budget Status, Material Consumption
- Kanban board for project phases
- Recent photos grid (3-column)
- Daily reports table with expandable rows

**Inventory Module:**
- Split view: Items tree (left 30%) + details pane (right 70%)
- Stock movement timeline
- Warehouse selector dropdown
- BOM hierarchical tree view

**Ready-Mix Concrete:**
- Order board: Columns for Pending, Batched, Dispatched, Delivered
- Drag-and-drop dispatch assignment
- Live GPS map (embedded, 40% screen height)
- Time window visualization (Gantt-style bars)

**Fleet Tracking:**
- Map view (top 50%) with truck markers showing status colors
- List view (bottom 50%) with truck cards: driver, status, ETA, current load

## Component Library

### Data Display
- **Tables:** Striped rows, sticky headers, sortable columns, inline filters, row selection, pagination (20/50/100)
- **Cards:** White background, subtle border, hover elevation, action menu (three-dots)
- **Statistics:** Large number (text-3xl), label below, trend indicator (↑↓), mini sparkline
- **Status Badges:** Pill shape, semantic colors (pending: yellow, active: blue, completed: green, overdue: red)

### Forms
- **Input Fields:** Clear labels above, helper text below, error states with red border + message
- **Selects/Dropdowns:** Searchable, multi-select with tags, grouped options
- **Date Pickers:** Range selection for delivery windows, calendar view
- **File Upload:** Drag-and-drop zone for POD photos, thumbnail preview, progress bar

### Actions
- **Primary Button:** Solid fill, medium size as default
- **Secondary Button:** Outline style
- **Icon Buttons:** For table actions (edit, delete, view)
- **Floating Action Button:** For quick-add (bottom-right on mobile)

### Modals/Drawers
- **Forms:** Slide-in drawer from right (600px width) for create/edit
- **Details:** Full-screen overlay for POD review, photo gallery
- **Confirmations:** Center modal (400px) for delete/critical actions

## Mobile API Endpoints Interface

**Driver App Screens (Responsive Design):**
- Login: Large input fields (min 48px touch targets)
- Task List: Card-based, swipe actions
- POD Capture: Full-screen camera, signature canvas, quantity input
- GPS Update: Background service indicator, manual refresh button

## Data Visualization

**Charts (Chart.js via CDN):**
- Material consumption: Stacked bar chart
- Budget vs Actual: Line graph with dual axes
- Project timeline: Horizontal Gantt
- Fleet utilization: Donut chart

## Responsive Breakpoints
- Mobile: < 768px (single column, bottom nav, collapsed sidebar)
- Tablet: 768px - 1024px (2-column grids, sidebar overlay)
- Desktop: > 1024px (full layout, sidebar always visible)

## Arabic/RTL Considerations
- Mirror entire layout (sidebar right, text-align right)
- Numbers remain LTR (٥٦٧ → 567)
- Icons that indicate direction must flip
- Forms: labels right-aligned

## Performance Patterns
- Virtual scrolling for tables >100 rows
- Lazy load images in photo galleries
- Debounced search inputs (300ms)
- Optimistic UI updates for status changes

## Images
**Minimal imagery approach for ERP:**
- Login page: Background pattern or abstract construction illustration
- Empty states: Simple illustrations (no data, no projects)
- POD uploads: Actual photos from drivers (user-generated)
- No hero images (this is a business tool, not marketing)