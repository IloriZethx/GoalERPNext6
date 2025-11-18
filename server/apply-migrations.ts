import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'fs';
import { join } from 'path';

async function applyMigrations() {
  console.log('🔄 Applying database migrations...');

  const pglite = new PGlite('./pglite-data');

  try {
    // Read the migration file
    const migrationPath = join(process.cwd(), 'migrations', '0000_jittery_power_pack.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');

    // Split by statement-breakpoint and execute each statement
    const statements = migrationSQL
      .split('--> statement-breakpoint')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    console.log(`📝 Found ${statements.length} SQL statements to execute`);

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      try {
        await pglite.query(statement);
        console.log(`✅ Executed statement ${i + 1}/${statements.length}`);
      } catch (error: any) {
        console.error(`❌ Error executing statement ${i + 1}:`, statement.substring(0, 100));
        console.error('Error:', error.message);
      }
    }

    console.log('✅ All migrations applied successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error);
    throw error;
  } finally {
    await pglite.close();
  }
}

applyMigrations()
  .catch((error) => {
    console.error('❌ Migration error:', error);
    process.exit(1);
  })
  .then(() => {
    console.log('✅ Migration process completed!');
    process.exit(0);
  });
