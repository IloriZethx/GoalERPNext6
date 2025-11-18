import { sql } from 'drizzle-orm';
import { db } from './db';
import { PGlite } from '@electric-sql/pglite';

async function migrate() {
  console.log('🔄 Running database migrations...');

  try {
    // Create enums
    await db.execute(sql`CREATE TYPE IF NOT EXISTS role AS ENUM ('admin', 'project_manager', 'inventory_manager', 'dispatcher', 'driver', 'supplier', 'accountant')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS project_status AS ENUM ('planning', 'active', 'on_hold', 'completed', 'cancelled')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS purchase_status AS ENUM ('draft', 'pending', 'approved', 'received', 'cancelled')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS concrete_order_status AS ENUM ('pending', 'batched', 'dispatched', 'delivered', 'cancelled')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS dispatch_status AS ENUM ('assigned', 'en_route', 'arrived', 'delivered', 'cancelled')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS truck_status AS ENUM ('available', 'in_use', 'maintenance', 'offline')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS attendance_status AS ENUM ('present', 'absent', 'half_day', 'late', 'on_leave')`);
    await db.execute(sql`CREATE TYPE IF NOT EXISTS payroll_status AS ENUM ('draft', 'calculated', 'approved', 'paid')`);
    console.log('✅ Enums created');

    // Create users table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        username TEXT NOT NULL UNIQUE,
        password TEXT NOT NULL,
        full_name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT,
        role role NOT NULL DEFAULT 'project_manager',
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Users table created');

    // Create projects table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        name TEXT NOT NULL,
        name_ar TEXT,
        description TEXT,
        location TEXT NOT NULL,
        client_name TEXT NOT NULL,
        client_phone TEXT,
        start_date TIMESTAMP NOT NULL,
        end_date TIMESTAMP,
        budget DECIMAL(12, 2),
        actual_cost DECIMAL(12, 2) DEFAULT 0,
        status project_status NOT NULL DEFAULT 'planning',
        manager_id INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Projects table created');

    // Create tasks table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        title TEXT NOT NULL,
        title_ar TEXT,
        description TEXT,
        assigned_to INTEGER REFERENCES users(id),
        status task_status NOT NULL DEFAULT 'pending',
        priority INTEGER NOT NULL DEFAULT 3,
        due_date TIMESTAMP,
        completed_at TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Tasks table created');

    // Create daily_reports table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS daily_reports (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        report_date TIMESTAMP NOT NULL,
        weather TEXT,
        workers_count INTEGER,
        summary TEXT NOT NULL,
        summary_ar TEXT,
        issues TEXT,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Daily reports table created');

    // Create photos table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS photos (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        url TEXT NOT NULL,
        caption TEXT,
        caption_ar TEXT,
        taken_at TIMESTAMP NOT NULL DEFAULT NOW(),
        uploaded_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Photos table created');

    // Create suppliers table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS suppliers (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        name TEXT NOT NULL,
        name_ar TEXT,
        contact_person TEXT,
        phone TEXT NOT NULL,
        email TEXT,
        address TEXT,
        tax_id TEXT,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Suppliers table created');

    // Create items table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        name TEXT NOT NULL,
        name_ar TEXT,
        sku TEXT UNIQUE,
        category TEXT NOT NULL,
        unit TEXT NOT NULL,
        unit_price DECIMAL(10, 2),
        description TEXT,
        reorder_level INTEGER,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Items table created');

    // Create warehouses table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS warehouses (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        name TEXT NOT NULL,
        name_ar TEXT,
        location TEXT NOT NULL,
        manager_id INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Warehouses table created');

    // Create stock_movements table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS stock_movements (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        item_id INTEGER NOT NULL REFERENCES items(id),
        warehouse_id INTEGER NOT NULL REFERENCES warehouses(id),
        movement_type TEXT NOT NULL,
        quantity DECIMAL(10, 2) NOT NULL,
        current_stock DECIMAL(10, 2) NOT NULL,
        reference TEXT,
        notes TEXT,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Stock movements table created');

    // Create bom table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS bom (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
        activity_name TEXT NOT NULL,
        activity_name_ar TEXT,
        items JSONB NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ BOM table created');

    // Create purchase_orders table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS purchase_orders (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        order_number TEXT NOT NULL UNIQUE,
        supplier_id INTEGER NOT NULL REFERENCES suppliers(id),
        project_id INTEGER REFERENCES projects(id),
        order_date TIMESTAMP NOT NULL DEFAULT NOW(),
        expected_date TIMESTAMP,
        received_date TIMESTAMP,
        status purchase_status NOT NULL DEFAULT 'draft',
        total_amount DECIMAL(12, 2),
        notes TEXT,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Purchase orders table created');

    // Create purchase_order_items table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS purchase_order_items (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        purchase_order_id INTEGER NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
        item_id INTEGER NOT NULL REFERENCES items(id),
        quantity DECIMAL(10, 2) NOT NULL,
        unit_price DECIMAL(10, 2) NOT NULL,
        total_price DECIMAL(12, 2) NOT NULL,
        received_quantity DECIMAL(10, 2) DEFAULT 0
      )
    `);
    console.log('✅ Purchase order items table created');

    // Create consumption_records table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS consumption_records (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
        item_id INTEGER NOT NULL REFERENCES items(id),
        quantity DECIMAL(10, 2) NOT NULL,
        consumption_date TIMESTAMP NOT NULL,
        notes TEXT,
        recorded_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Consumption records table created');

    // Create trucks table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS trucks (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        plate_number TEXT NOT NULL UNIQUE,
        capacity DECIMAL(6, 2) NOT NULL,
        status truck_status NOT NULL DEFAULT 'available',
        current_driver_id INTEGER REFERENCES users(id),
        last_maintenance_date TIMESTAMP,
        next_maintenance_date TIMESTAMP,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Trucks table created');

    // Create concrete_orders table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS concrete_orders (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        order_number TEXT NOT NULL UNIQUE,
        project_id INTEGER NOT NULL REFERENCES projects(id),
        requested_m3 DECIMAL(8, 2) NOT NULL,
        mix_type TEXT NOT NULL,
        delivery_window_start TIMESTAMP NOT NULL,
        delivery_window_end TIMESTAMP NOT NULL,
        delivery_location TEXT NOT NULL,
        status concrete_order_status NOT NULL DEFAULT 'pending',
        notes TEXT,
        ordered_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Concrete orders table created');

    // Create batches table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS batches (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        batch_number TEXT NOT NULL UNIQUE,
        plant_id TEXT NOT NULL,
        mix_type TEXT NOT NULL,
        batch_time TIMESTAMP NOT NULL,
        expiry_time TIMESTAMP NOT NULL,
        batch_qty DECIMAL(8, 2) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Batches table created');

    // Create dispatches table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS dispatches (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        order_id INTEGER NOT NULL REFERENCES concrete_orders(id),
        batch_id INTEGER REFERENCES batches(id),
        truck_id INTEGER NOT NULL REFERENCES trucks(id),
        driver_id INTEGER NOT NULL REFERENCES users(id),
        assigned_at TIMESTAMP NOT NULL DEFAULT NOW(),
        eta TIMESTAMP,
        actual_arrival TIMESTAMP,
        delivered_qty DECIMAL(8, 2),
        pod_photo TEXT,
        pod_signature TEXT,
        status dispatch_status NOT NULL DEFAULT 'assigned',
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Dispatches table created');

    // Create gps_logs table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS gps_logs (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        driver_id INTEGER NOT NULL REFERENCES users(id),
        truck_id INTEGER REFERENCES trucks(id),
        latitude DECIMAL(10, 7) NOT NULL,
        longitude DECIMAL(10, 7) NOT NULL,
        speed DECIMAL(5, 2),
        timestamp TIMESTAMP NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ GPS logs table created');

    // Create job_positions table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS job_positions (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        name TEXT NOT NULL,
        name_ar TEXT,
        name_fr TEXT,
        daily_rate DECIMAL(10, 2),
        hourly_rate DECIMAL(10, 2),
        overtime_rate DECIMAL(10, 2),
        description TEXT,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Job positions table created');

    // Create workers table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS workers (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone TEXT,
        email TEXT,
        address TEXT,
        job_position_id INTEGER REFERENCES job_positions(id),
        project_id INTEGER REFERENCES projects(id),
        national_id TEXT,
        hire_date TIMESTAMP,
        emergency_contact TEXT,
        emergency_phone TEXT,
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        notes TEXT,
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Workers table created');

    // Create attendance table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        worker_id INTEGER NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
        project_id INTEGER REFERENCES projects(id),
        attendance_date TIMESTAMP NOT NULL,
        time_in TIMESTAMP,
        time_out TIMESTAMP,
        hours_worked DECIMAL(5, 2),
        overtime_hours DECIMAL(5, 2) DEFAULT 0,
        status attendance_status NOT NULL DEFAULT 'present',
        notes TEXT,
        recorded_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Attendance table created');

    // Create payroll_records table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS payroll_records (
        id INTEGER PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        worker_id INTEGER NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
        project_id INTEGER REFERENCES projects(id),
        period_start TIMESTAMP NOT NULL,
        period_end TIMESTAMP NOT NULL,
        total_days INTEGER NOT NULL DEFAULT 0,
        total_hours DECIMAL(8, 2) NOT NULL DEFAULT 0,
        overtime_hours DECIMAL(8, 2) DEFAULT 0,
        basic_salary DECIMAL(12, 2) NOT NULL,
        overtime_pay DECIMAL(12, 2) DEFAULT 0,
        deductions DECIMAL(12, 2) DEFAULT 0,
        net_salary DECIMAL(12, 2) NOT NULL,
        status payroll_status NOT NULL DEFAULT 'draft',
        payment_date TIMESTAMP,
        notes TEXT,
        calculated_by INTEGER REFERENCES users(id),
        approved_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);
    console.log('✅ Payroll records table created');

    console.log('✅ All migrations completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  }
}

migrate()
  .catch((error) => {
    console.error('❌ Migration error:', error);
    process.exit(1);
  })
  .finally(() => {
    process.exit(0);
  });
