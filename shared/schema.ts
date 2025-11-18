import { sql, relations } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  integer,
  decimal,
  timestamp,
  boolean,
  jsonb,
  pgEnum
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums
export const roleEnum = pgEnum("role", [
  "admin",
  "project_manager",
  "inventory_manager",
  "dispatcher",
  "driver",
  "supplier",
  "accountant"
]);

export const projectStatusEnum = pgEnum("project_status", [
  "planning",
  "active",
  "on_hold",
  "completed",
  "cancelled"
]);

export const taskStatusEnum = pgEnum("task_status", [
  "pending",
  "in_progress",
  "completed",
  "cancelled"
]);

export const purchaseStatusEnum = pgEnum("purchase_status", [
  "draft",
  "pending",
  "approved",
  "received",
  "cancelled"
]);

export const concreteOrderStatusEnum = pgEnum("concrete_order_status", [
  "pending",
  "batched",
  "dispatched",
  "delivered",
  "cancelled"
]);

export const dispatchStatusEnum = pgEnum("dispatch_status", [
  "assigned",
  "en_route",
  "arrived",
  "delivered",
  "cancelled"
]);

export const truckStatusEnum = pgEnum("truck_status", [
  "available",
  "in_use",
  "maintenance",
  "offline"
]);

export const attendanceStatusEnum = pgEnum("attendance_status", [
  "present",
  "absent",
  "half_day",
  "late",
  "on_leave"
]);

export const payrollStatusEnum = pgEnum("payroll_status", [
  "draft",
  "calculated",
  "approved",
  "paid"
]);

// Users Table
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  fullName: text("full_name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  role: roleEnum("role").notNull().default("project_manager"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Projects Table
export const projects = pgTable("projects", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  description: text("description"),
  location: text("location").notNull(),
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone"),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date"),
  budget: decimal("budget", { precision: 12, scale: 2 }),
  actualCost: decimal("actual_cost", { precision: 12, scale: 2 }).default("0"),
  status: projectStatusEnum("status").notNull().default("planning"),
  managerId: integer("manager_id").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Tasks Table
export const tasks = pgTable("tasks", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  titleAr: text("title_ar"),
  description: text("description"),
  assignedTo: integer("assigned_to").references(() => users.id),
  status: taskStatusEnum("status").notNull().default("pending"),
  priority: integer("priority").notNull().default(3),
  dueDate: timestamp("due_date"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Daily Reports Table
export const dailyReports = pgTable("daily_reports", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  reportDate: timestamp("report_date").notNull(),
  weather: text("weather"),
  workersCount: integer("workers_count"),
  summary: text("summary").notNull(),
  summaryAr: text("summary_ar"),
  issues: text("issues"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Photos Table
export const photos = pgTable("photos", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  caption: text("caption"),
  captionAr: text("caption_ar"),
  takenAt: timestamp("taken_at").notNull().defaultNow(),
  uploadedBy: integer("uploaded_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Suppliers Table
export const suppliers = pgTable("suppliers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  contactPerson: text("contact_person"),
  phone: text("phone").notNull(),
  email: text("email"),
  address: text("address"),
  taxId: text("tax_id"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Items Table (Materials/Products)
export const items = pgTable("items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  sku: text("sku").unique(),
  category: text("category").notNull(), // e.g., "steel", "cement", "sand", "concrete"
  unit: text("unit").notNull(), // e.g., "ton", "bag", "m3"
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }),
  description: text("description"),
  reorderLevel: integer("reorder_level"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Warehouses Table
export const warehouses = pgTable("warehouses", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  nameAr: text("name_ar"),
  location: text("location").notNull(),
  managerId: integer("manager_id").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Stock Movements Table
export const stockMovements = pgTable("stock_movements", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  itemId: integer("item_id").notNull().references(() => items.id),
  warehouseId: integer("warehouse_id").notNull().references(() => warehouses.id),
  movementType: text("movement_type").notNull(), // "in", "out", "transfer"
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  currentStock: decimal("current_stock", { precision: 10, scale: 2 }).notNull(),
  reference: text("reference"), // Reference to purchase order, consumption, etc.
  notes: text("notes"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// BOM (Bill of Materials) Table
export const bom = pgTable("bom", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  projectId: integer("project_id").references(() => projects.id, { onDelete: "cascade" }),
  activityName: text("activity_name").notNull(),
  activityNameAr: text("activity_name_ar"),
  items: jsonb("items").notNull(), // Array of {itemId, quantity, unit}
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Purchase Orders Table
export const purchaseOrders = pgTable("purchase_orders", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  orderNumber: text("order_number").notNull().unique(),
  supplierId: integer("supplier_id").notNull().references(() => suppliers.id),
  projectId: integer("project_id").references(() => projects.id),
  orderDate: timestamp("order_date").notNull().defaultNow(),
  expectedDate: timestamp("expected_date"),
  receivedDate: timestamp("received_date"),
  status: purchaseStatusEnum("status").notNull().default("draft"),
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }),
  notes: text("notes"),
  createdBy: integer("created_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Purchase Order Items Table
export const purchaseOrderItems = pgTable("purchase_order_items", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  purchaseOrderId: integer("purchase_order_id").notNull().references(() => purchaseOrders.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => items.id),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalPrice: decimal("total_price", { precision: 12, scale: 2 }).notNull(),
  receivedQuantity: decimal("received_quantity", { precision: 10, scale: 2 }).default("0"),
});

// Consumption Records Table
export const consumptionRecords = pgTable("consumption_records", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  projectId: integer("project_id").notNull().references(() => projects.id, { onDelete: "cascade" }),
  itemId: integer("item_id").notNull().references(() => items.id),
  quantity: decimal("quantity", { precision: 10, scale: 2 }).notNull(),
  consumptionDate: timestamp("consumption_date").notNull(),
  notes: text("notes"),
  recordedBy: integer("recorded_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Trucks Table
export const trucks = pgTable("trucks", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  plateNumber: text("plate_number").notNull().unique(),
  capacity: decimal("capacity", { precision: 6, scale: 2 }).notNull(), // in m3
  status: truckStatusEnum("status").notNull().default("available"),
  currentDriverId: integer("current_driver_id").references(() => users.id),
  lastMaintenanceDate: timestamp("last_maintenance_date"),
  nextMaintenanceDate: timestamp("next_maintenance_date"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Concrete Orders Table
export const concreteOrders = pgTable("concrete_orders", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  orderNumber: text("order_number").notNull().unique(),
  projectId: integer("project_id").notNull().references(() => projects.id),
  requestedM3: decimal("requested_m3", { precision: 8, scale: 2 }).notNull(),
  mixType: text("mix_type").notNull(), // e.g., "C25", "C30", "C35"
  deliveryWindowStart: timestamp("delivery_window_start").notNull(),
  deliveryWindowEnd: timestamp("delivery_window_end").notNull(),
  deliveryLocation: text("delivery_location").notNull(),
  status: concreteOrderStatusEnum("status").notNull().default("pending"),
  notes: text("notes"),
  orderedBy: integer("ordered_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Batches Table
export const batches = pgTable("batches", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  batchNumber: text("batch_number").notNull().unique(),
  plantId: text("plant_id").notNull(),
  mixType: text("mix_type").notNull(),
  batchTime: timestamp("batch_time").notNull(),
  expiryTime: timestamp("expiry_time").notNull(), // Workability window
  batchQty: decimal("batch_qty", { precision: 8, scale: 2 }).notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Dispatches Table
export const dispatches = pgTable("dispatches", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  orderId: integer("order_id").notNull().references(() => concreteOrders.id),
  batchId: integer("batch_id").references(() => batches.id),
  truckId: integer("truck_id").notNull().references(() => trucks.id),
  driverId: integer("driver_id").notNull().references(() => users.id),
  assignedAt: timestamp("assigned_at").notNull().defaultNow(),
  eta: timestamp("eta"),
  actualArrival: timestamp("actual_arrival"),
  deliveredQty: decimal("delivered_qty", { precision: 8, scale: 2 }),
  podPhoto: text("pod_photo"), // URL to proof of delivery photo
  podSignature: text("pod_signature"), // Base64 signature or URL
  status: dispatchStatusEnum("status").notNull().default("assigned"),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// GPS Logs Table
export const gpsLogs = pgTable("gps_logs", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  driverId: integer("driver_id").notNull().references(() => users.id),
  truckId: integer("truck_id").references(() => trucks.id),
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  speed: decimal("speed", { precision: 5, scale: 2 }),
  timestamp: timestamp("timestamp").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// HR/Pointage Tables

// Pointeurs/Trackers Table (الملاحظون/المشرفون على الحضور)
export const pointeurs = pgTable("pointeurs", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  email: text("email"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Chantiers/Sites Table (المواقع/المشاريع)
export const chantiers = pgTable("chantiers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  code: text("code").unique(),
  location: text("location"),
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Job Positions Table (المهن/الوظائف)
export const jobPositions = pgTable("job_positions", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(), // e.g., "Mason", "Steel Worker", "Driver"
  nameAr: text("name_ar"), // e.g., "بناء", "حداد", "سائق"
  nameFr: text("name_fr"), // e.g., "Maçon", "Ferrailleur", "Conducteur"
  dailyRate: decimal("daily_rate", { precision: 10, scale: 2 }), // أجر يومي
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }), // أجر ساعي
  overtimeRate: decimal("overtime_rate", { precision: 10, scale: 2 }), // أجر إضافي
  description: text("description"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// Workers Table (العمال)
export const workers = pgTable("workers", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  email: text("email"),
  address: text("address"),
  jobPositionId: integer("job_position_id").references(() => jobPositions.id),
  projectId: integer("project_id").references(() => projects.id), // المشروع الحالي
  nationalId: text("national_id"), // رقم البطاقة الوطنية
  cnssNumber: text("cnss_number"), // رقم الضمان الاجتماعي
  hireDate: timestamp("hire_date"),
  dailyRate: decimal("daily_rate", { precision: 10, scale: 2 }), // أجر يومي للعامل
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }), // أجر ساعي
  emergencyContact: text("emergency_contact"),
  emergencyPhone: text("emergency_phone"),
  isActive: boolean("is_active").notNull().default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Pointage/Timesheet Table (فوائد الحضور الشهرية)
export const timesheets = pgTable("timesheets", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  chantierId: integer("chantier_id").references(() => chantiers.id),
  pointeurId: integer("pointeur_id").references(() => pointeurs.id),
  workerId: integer("worker_id").notNull().references(() => workers.id, { onDelete: "cascade" }),
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  // Daily hours (jours 1-31)
  day1: decimal("day1", { precision: 4, scale: 2 }).default("0"),
  day2: decimal("day2", { precision: 4, scale: 2 }).default("0"),
  day3: decimal("day3", { precision: 4, scale: 2 }).default("0"),
  day4: decimal("day4", { precision: 4, scale: 2 }).default("0"),
  day5: decimal("day5", { precision: 4, scale: 2 }).default("0"),
  day6: decimal("day6", { precision: 4, scale: 2 }).default("0"),
  day7: decimal("day7", { precision: 4, scale: 2 }).default("0"),
  day8: decimal("day8", { precision: 4, scale: 2 }).default("0"),
  day9: decimal("day9", { precision: 4, scale: 2 }).default("0"),
  day10: decimal("day10", { precision: 4, scale: 2 }).default("0"),
  day11: decimal("day11", { precision: 4, scale: 2 }).default("0"),
  day12: decimal("day12", { precision: 4, scale: 2 }).default("0"),
  day13: decimal("day13", { precision: 4, scale: 2 }).default("0"),
  day14: decimal("day14", { precision: 4, scale: 2 }).default("0"),
  day15: decimal("day15", { precision: 4, scale: 2 }).default("0"),
  day16: decimal("day16", { precision: 4, scale: 2 }).default("0"),
  day17: decimal("day17", { precision: 4, scale: 2 }).default("0"),
  day18: decimal("day18", { precision: 4, scale: 2 }).default("0"),
  day19: decimal("day19", { precision: 4, scale: 2 }).default("0"),
  day20: decimal("day20", { precision: 4, scale: 2 }).default("0"),
  day21: decimal("day21", { precision: 4, scale: 2 }).default("0"),
  day22: decimal("day22", { precision: 4, scale: 2 }).default("0"),
  day23: decimal("day23", { precision: 4, scale: 2 }).default("0"),
  day24: decimal("day24", { precision: 4, scale: 2 }).default("0"),
  day25: decimal("day25", { precision: 4, scale: 2 }).default("0"),
  day26: decimal("day26", { precision: 4, scale: 2 }).default("0"),
  day27: decimal("day27", { precision: 4, scale: 2 }).default("0"),
  day28: decimal("day28", { precision: 4, scale: 2 }).default("0"),
  day29: decimal("day29", { precision: 4, scale: 2 }).default("0"),
  day30: decimal("day30", { precision: 4, scale: 2 }).default("0"),
  day31: decimal("day31", { precision: 4, scale: 2 }).default("0"),
  totalDays: decimal("total_days", { precision: 5, scale: 2 }).default("0"), // Total jours travaillés
  totalHours: decimal("total_hours", { precision: 8, scale: 2 }).default("0"), // Total heures travaillées
  totalAmount: decimal("total_amount", { precision: 12, scale: 2 }).default("0"), // Montant total
  notes: text("notes"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Attendance Table (سجلات الحضور)
export const attendance = pgTable("attendance", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workerId: integer("worker_id").notNull().references(() => workers.id, { onDelete: "cascade" }),
  projectId: integer("project_id").references(() => projects.id),
  attendanceDate: timestamp("attendance_date").notNull(),
  timeIn: timestamp("time_in"),
  timeOut: timestamp("time_out"),
  hoursWorked: decimal("hours_worked", { precision: 5, scale: 2 }),
  overtimeHours: decimal("overtime_hours", { precision: 5, scale: 2 }).default("0"),
  status: attendanceStatusEnum("status").notNull().default("present"),
  notes: text("notes"),
  recordedBy: integer("recorded_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Payroll Records Table (سجلات الرواتب)
export const payrollRecords = pgTable("payroll_records", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  workerId: integer("worker_id").notNull().references(() => workers.id, { onDelete: "cascade" }),
  projectId: integer("project_id").references(() => projects.id),
  periodStart: timestamp("period_start").notNull(),
  periodEnd: timestamp("period_end").notNull(),
  totalDays: integer("total_days").notNull().default(0),
  totalHours: decimal("total_hours", { precision: 8, scale: 2 }).notNull().default("0"),
  overtimeHours: decimal("overtime_hours", { precision: 8, scale: 2 }).default("0"),
  basicSalary: decimal("basic_salary", { precision: 12, scale: 2 }).notNull(),
  overtimePay: decimal("overtime_pay", { precision: 12, scale: 2 }).default("0"),
  deductions: decimal("deductions", { precision: 12, scale: 2 }).default("0"),
  netSalary: decimal("net_salary", { precision: 12, scale: 2 }).notNull(),
  status: payrollStatusEnum("status").notNull().default("draft"),
  paymentDate: timestamp("payment_date"),
  notes: text("notes"),
  calculatedBy: integer("calculated_by").references(() => users.id),
  approvedBy: integer("approved_by").references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  managedProjects: many(projects),
  assignedTasks: many(tasks),
  dailyReports: many(dailyReports),
  photos: many(photos),
  gpsLogs: many(gpsLogs),
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
  manager: one(users, {
    fields: [projects.managerId],
    references: [users.id],
  }),
  tasks: many(tasks),
  dailyReports: many(dailyReports),
  photos: many(photos),
  concreteOrders: many(concreteOrders),
  consumptionRecords: many(consumptionRecords),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  project: one(projects, {
    fields: [tasks.projectId],
    references: [projects.id],
  }),
  assignee: one(users, {
    fields: [tasks.assignedTo],
    references: [users.id],
  }),
}));

export const concreteOrdersRelations = relations(concreteOrders, ({ one, many }) => ({
  project: one(projects, {
    fields: [concreteOrders.projectId],
    references: [projects.id],
  }),
  dispatches: many(dispatches),
}));

export const dispatchesRelations = relations(dispatches, ({ one }) => ({
  order: one(concreteOrders, {
    fields: [dispatches.orderId],
    references: [concreteOrders.id],
  }),
  batch: one(batches, {
    fields: [dispatches.batchId],
    references: [batches.id],
  }),
  truck: one(trucks, {
    fields: [dispatches.truckId],
    references: [trucks.id],
  }),
  driver: one(users, {
    fields: [dispatches.driverId],
    references: [users.id],
  }),
}));

export const workersRelations = relations(workers, ({ one, many }) => ({
  jobPosition: one(jobPositions, {
    fields: [workers.jobPositionId],
    references: [jobPositions.id],
  }),
  project: one(projects, {
    fields: [workers.projectId],
    references: [projects.id],
  }),
  attendance: many(attendance),
  payrollRecords: many(payrollRecords),
}));

export const jobPositionsRelations = relations(jobPositions, ({ many }) => ({
  workers: many(workers),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  worker: one(workers, {
    fields: [attendance.workerId],
    references: [workers.id],
  }),
  project: one(projects, {
    fields: [attendance.projectId],
    references: [projects.id],
  }),
}));

export const payrollRecordsRelations = relations(payrollRecords, ({ one }) => ({
  worker: one(workers, {
    fields: [payrollRecords.workerId],
    references: [workers.id],
  }),
  project: one(projects, {
    fields: [payrollRecords.projectId],
    references: [projects.id],
  }),
}));

// Insert Schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
}).extend({
  password: z.string().min(6),
  email: z.string().email(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  actualCost: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertDailyReportSchema = createInsertSchema(dailyReports).omit({
  id: true,
  createdAt: true,
});

export const insertPhotoSchema = createInsertSchema(photos).omit({
  id: true,
  createdAt: true,
  takenAt: true,
});

export const insertSupplierSchema = createInsertSchema(suppliers).omit({
  id: true,
  createdAt: true,
});

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
});

export const insertWarehouseSchema = createInsertSchema(warehouses).omit({
  id: true,
  createdAt: true,
});

export const insertStockMovementSchema = createInsertSchema(stockMovements).omit({
  id: true,
  createdAt: true,
});

export const insertBomSchema = createInsertSchema(bom).omit({
  id: true,
  createdAt: true,
});

export const insertPurchaseOrderSchema = createInsertSchema(purchaseOrders).omit({
  id: true,
  createdAt: true,
  receivedDate: true,
});

export const insertPurchaseOrderItemSchema = createInsertSchema(purchaseOrderItems).omit({
  id: true,
  receivedQuantity: true,
});

export const insertConsumptionRecordSchema = createInsertSchema(consumptionRecords).omit({
  id: true,
  createdAt: true,
});

export const insertTruckSchema = createInsertSchema(trucks).omit({
  id: true,
  createdAt: true,
});

export const insertConcreteOrderSchema = createInsertSchema(concreteOrders).omit({
  id: true,
  createdAt: true,
});

export const insertBatchSchema = createInsertSchema(batches).omit({
  id: true,
  createdAt: true,
});

export const insertDispatchSchema = createInsertSchema(dispatches).omit({
  id: true,
  createdAt: true,
  assignedAt: true,
  actualArrival: true,
});

export const insertGpsLogSchema = createInsertSchema(gpsLogs).omit({
  id: true,
  createdAt: true,
});

export const insertJobPositionSchema = createInsertSchema(jobPositions).omit({
  id: true,
  createdAt: true,
});

export const insertWorkerSchema = createInsertSchema(workers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAttendanceSchema = createInsertSchema(attendance).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPayrollRecordSchema = createInsertSchema(payrollRecords).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPointeurSchema = createInsertSchema(pointeurs).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertChantierSchema = createInsertSchema(chantiers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTimesheetSchema = createInsertSchema(timesheets).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Export Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type DailyReport = typeof dailyReports.$inferSelect;
export type InsertDailyReport = z.infer<typeof insertDailyReportSchema>;

export type Photo = typeof photos.$inferSelect;
export type InsertPhoto = z.infer<typeof insertPhotoSchema>;

export type Supplier = typeof suppliers.$inferSelect;
export type InsertSupplier = z.infer<typeof insertSupplierSchema>;

export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;

export type Warehouse = typeof warehouses.$inferSelect;
export type InsertWarehouse = z.infer<typeof insertWarehouseSchema>;

export type StockMovement = typeof stockMovements.$inferSelect;
export type InsertStockMovement = z.infer<typeof insertStockMovementSchema>;

export type Bom = typeof bom.$inferSelect;
export type InsertBom = z.infer<typeof insertBomSchema>;

export type PurchaseOrder = typeof purchaseOrders.$inferSelect;
export type InsertPurchaseOrder = z.infer<typeof insertPurchaseOrderSchema>;

export type PurchaseOrderItem = typeof purchaseOrderItems.$inferSelect;
export type InsertPurchaseOrderItem = z.infer<typeof insertPurchaseOrderItemSchema>;

export type ConsumptionRecord = typeof consumptionRecords.$inferSelect;
export type InsertConsumptionRecord = z.infer<typeof insertConsumptionRecordSchema>;

export type Truck = typeof trucks.$inferSelect;
export type InsertTruck = z.infer<typeof insertTruckSchema>;

export type ConcreteOrder = typeof concreteOrders.$inferSelect;
export type InsertConcreteOrder = z.infer<typeof insertConcreteOrderSchema>;

export type Batch = typeof batches.$inferSelect;
export type InsertBatch = z.infer<typeof insertBatchSchema>;

export type Dispatch = typeof dispatches.$inferSelect;
export type InsertDispatch = z.infer<typeof insertDispatchSchema>;

export type GpsLog = typeof gpsLogs.$inferSelect;
export type InsertGpsLog = z.infer<typeof insertGpsLogSchema>;

export type JobPosition = typeof jobPositions.$inferSelect;
export type InsertJobPosition = z.infer<typeof insertJobPositionSchema>;

export type Worker = typeof workers.$inferSelect;
export type InsertWorker = z.infer<typeof insertWorkerSchema>;

export type Attendance = typeof attendance.$inferSelect;
export type InsertAttendance = z.infer<typeof insertAttendanceSchema>;

export type PayrollRecord = typeof payrollRecords.$inferSelect;
export type InsertPayrollRecord = z.infer<typeof insertPayrollRecordSchema>;
