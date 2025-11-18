import { db } from "./db";
import bcrypt from "bcryptjs";
import {
  users,
  projects,
  tasks,
  suppliers,
  items,
  warehouses,
  trucks,
  concreteOrders,
} from "@shared/schema";

async function seed() {
  console.log("🌱 Seeding database...");

  // Hash passwords
  const hashedAdminPass = await bcrypt.hash("admin123", 10);
  const hashedManagerPass = await bcrypt.hash("manager123", 10);
  const hashedDriverPass = await bcrypt.hash("driver123", 10);

  // Create sample users
  const [admin, projectManager, driver1, driver2] = await db
    .insert(users)
    .values([
      {
        username: "admin",
        password: hashedAdminPass,
        fullName: "System Administrator",
        email: "admin@construction.com",
        phone: "+966501234567",
        role: "admin",
      },
      {
        username: "manager1",
        password: hashedManagerPass,
        fullName: "محمد أحمد",
        email: "manager@construction.com",
        phone: "+966502345678",
        role: "project_manager",
      },
      {
        username: "driver1",
        password: hashedDriverPass,
        fullName: "خالد عبدالله",
        email: "driver1@construction.com",
        phone: "+966503456789",
        role: "driver",
      },
      {
        username: "driver2",
        password: hashedDriverPass,
        fullName: "عبدالرحمن سعيد",
        email: "driver2@construction.com",
        phone: "+966504567890",
        role: "driver",
      },
    ])
    .returning();

  console.log("✅ Users created");

  // Create sample projects
  const [project1, project2] = await db
    .insert(projects)
    .values([
      {
        name: "Riyadh Commercial Tower",
        nameAr: "برج الرياض التجاري",
        description: "30-floor commercial tower in downtown Riyadh",
        location: "King Fahd Road, Riyadh",
        clientName: "Al-Rashid Real Estate",
        clientPhone: "+966501111111",
        startDate: new Date("2025-01-01"),
        endDate: new Date("2026-12-31"),
        budget: "150000000",
        status: "active",
        managerId: projectManager.id,
      },
      {
        name: "Jeddah Residential Complex",
        nameAr: "مجمع جدة السكني",
        description: "Luxury residential complex with 200 units",
        location: "Al-Hamra, Jeddah",
        clientName: "Jeddah Development Co.",
        clientPhone: "+966502222222",
        startDate: new Date("2025-02-01"),
        endDate: new Date("2027-06-30"),
        budget: "200000000",
        status: "planning",
        managerId: projectManager.id,
      },
    ])
    .returning();

  console.log("✅ Projects created");

  // Create sample tasks
  await db.insert(tasks).values([
    {
      projectId: project1.id,
      title: "Foundation Excavation",
      titleAr: "حفر الأساسات",
      description: "Complete excavation for tower foundation",
      status: "in_progress",
      priority: 1,
      dueDate: new Date("2025-02-15"),
      assignedTo: projectManager.id,
    },
    {
      projectId: project1.id,
      title: "Concrete Pouring - Foundation",
      titleAr: "صب الخرسانة - الأساسات",
      description: "Pour concrete for foundation slab",
      status: "pending",
      priority: 1,
      dueDate: new Date("2025-03-01"),
    },
    {
      projectId: project2.id,
      title: "Site Preparation",
      titleAr: "تجهيز الموقع",
      description: "Clear and level construction site",
      status: "pending",
      priority: 2,
      dueDate: new Date("2025-02-20"),
    },
  ]);

  console.log("✅ Tasks created");

  // Create sample suppliers
  const [supplier1, supplier2] = await db
    .insert(suppliers)
    .values([
      {
        name: "Saudi Cement Company",
        nameAr: "شركة الأسمنت السعودية",
        contactPerson: "أحمد الأحمد",
        phone: "+966503333333",
        email: "sales@saudicement.com",
        address: "Industrial Area, Riyadh",
        taxId: "300123456789003",
        isActive: true,
      },
      {
        name: "Al-Rashid Steel Trading",
        nameAr: "مؤسسة الراشد لتجارة الحديد",
        contactPerson: "محمد الراشد",
        phone: "+966504444444",
        email: "info@rashidsteel.com",
        address: "Industrial City, Dammam",
        taxId: "300234567890003",
        isActive: true,
      },
    ])
    .returning();

  console.log("✅ Suppliers created");

  // Create sample items
  await db.insert(items).values([
    {
      name: "Portland Cement - Type I",
      nameAr: "أسمنت بورتلاند - نوع 1",
      sku: "CEM-001",
      category: "cement",
      unit: "bag",
      unitPrice: "25.50",
      description: "50kg bag",
      reorderLevel: 500,
    },
    {
      name: "Steel Rebar 16mm",
      nameAr: "حديد تسليح 16 ملم",
      sku: "STL-016",
      category: "steel",
      unit: "ton",
      unitPrice: "2800.00",
      reorderLevel: 10,
    },
    {
      name: "Fine Sand",
      nameAr: "رمل ناعم",
      sku: "SND-001",
      category: "sand",
      unit: "m3",
      unitPrice: "65.00",
      reorderLevel: 50,
    },
    {
      name: "Crushed Gravel 20mm",
      nameAr: "حصى مكسر 20 ملم",
      sku: "GRV-020",
      category: "gravel",
      unit: "m3",
      unitPrice: "75.00",
      reorderLevel: 50,
    },
    {
      name: "Ready-Mix Concrete C30",
      nameAr: "خرسانة جاهزة C30",
      sku: "CON-C30",
      category: "concrete",
      unit: "m3",
      unitPrice: "320.00",
    },
  ]);

  console.log("✅ Items created");

  // Create sample warehouses
  await db.insert(warehouses).values([
    {
      name: "Main Warehouse - Riyadh",
      nameAr: "المستودع الرئيسي - الرياض",
      location: "Exit 15, Ring Road, Riyadh",
      managerId: admin.id,
    },
    {
      name: "Site Storage - Tower Project",
      nameAr: "مخزن الموقع - مشروع البرج",
      location: "King Fahd Road, Riyadh",
      managerId: projectManager.id,
    },
  ]);

  console.log("✅ Warehouses created");

  // Create sample trucks
  await db.insert(trucks).values([
    {
      plateNumber: "ABC-1234",
      capacity: "8.00",
      status: "available",
      currentDriverId: driver1.id,
    },
    {
      plateNumber: "XYZ-5678",
      capacity: "10.00",
      status: "available",
      currentDriverId: driver2.id,
    },
    {
      plateNumber: "DEF-9012",
      capacity: "8.00",
      status: "maintenance",
    },
  ]);

  console.log("✅ Trucks created");

  // Create sample concrete orders
  await db.insert(concreteOrders).values([
    {
      orderNumber: "CO-2025-0001",
      projectId: project1.id,
      requestedM3: "50.00",
      mixType: "C30",
      deliveryWindowStart: new Date("2025-02-10T08:00:00"),
      deliveryWindowEnd: new Date("2025-02-10T12:00:00"),
      deliveryLocation: "Foundation Site - Block A",
      status: "pending",
      orderedBy: projectManager.id,
    },
    {
      orderNumber: "CO-2025-0002",
      projectId: project1.id,
      requestedM3: "30.00",
      mixType: "C25",
      deliveryWindowStart: new Date("2025-02-12T09:00:00"),
      deliveryWindowEnd: new Date("2025-02-12T13:00:00"),
      deliveryLocation: "Foundation Site - Block B",
      status: "pending",
      orderedBy: projectManager.id,
    },
  ]);

  console.log("✅ Concrete orders created");

  console.log("✅ Database seeding completed!");
}

seed()
  .catch((error) => {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
