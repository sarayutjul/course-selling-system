const Database = require('better-sqlite3');
const db = new Database('courses.db');

console.log('Running migration...');

try {
    // Check if user_id column exists
    const tableInfo = db.prepare('PRAGMA table_info(orders)').all();
    const hasUserId = tableInfo.some(col => col.name === 'user_id');

    if (!hasUserId) {
        console.log('Adding user_id to orders table...');
        // Drop and recreate is safest for SQLite to ensure FK constraints and column order
        db.exec(`
      DROP TABLE IF EXISTS orders;
      CREATE TABLE orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        course_id INTEGER,
        user_id INTEGER,
        date TEXT,
        FOREIGN KEY(user_id) REFERENCES users(id)
      );
    `);
        console.log('Orders table recreated with user_id.');
    } else {
        console.log('Orders table already has user_id.');
    }
} catch (error) {
    console.error('Migration failed:', error);
}
