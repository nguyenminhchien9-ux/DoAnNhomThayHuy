import sql from 'mssql';
import mysql from 'mysql2/promise';

// ─── SQL Server Config ───────────────────────────────────────────────────────
const sqlConfig = {
  user: 'sa',
  password: '',
  server: 'localhost',
  database: 'HUMAN_2025',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

// ─── MySQL Config ────────────────────────────────────────────────────────────
const mysqlConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'payroll_2026',
};

// ─── Test SQL Server ─────────────────────────────────────────────────────────
async function testSQLServer() {
  console.log('\n🔵 Kiểm tra kết nối SQL Server (HUMAN_2025)...');
  try {
    const pool = await sql.connect(sqlConfig);
    const result = await pool.request().query('SELECT DB_NAME() AS dbName, GETDATE() AS currentTime');
    const row = result.recordset[0];
    console.log('✅ SQL Server kết nối thành công!');
    console.log(`   Database : ${row.dbName}`);
    console.log(`   Thời gian: ${row.currentTime}`);

    // Liệt kê các bảng
    const tables = await pool.request().query(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME
    `);
    console.log(`   Số bảng  : ${tables.recordset.length}`);
    if (tables.recordset.length > 0) {
      console.log(`   Các bảng : ${tables.recordset.map(r => r.TABLE_NAME).join(', ')}`);
    }

    await sql.close();
  } catch (err) {
    console.error('❌ SQL Server kết nối thất bại!');
    console.error(`   Lỗi: ${err.message}`);
  }
}

// ─── Test MySQL ───────────────────────────────────────────────────────────────
async function testMySQL() {
  console.log('\n🟢 Kiểm tra kết nối MySQL (payroll_2026)...');
  let conn;
  try {
    conn = await mysql.createConnection(mysqlConfig);
    const [rows] = await conn.execute('SELECT DATABASE() AS dbName, NOW() AS currentTime');
    const row = rows[0];
    console.log('✅ MySQL kết nối thành công!');
    console.log(`   Database : ${row.dbName}`);
    console.log(`   Thời gian: ${row.currentTime}`);

    // Liệt kê các bảng
    const [tables] = await conn.execute(`
      SELECT TABLE_NAME 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = '${mysqlConfig.database}'
      ORDER BY TABLE_NAME
    `);
    console.log(`   Số bảng  : ${tables.length}`);
    if (tables.length > 0) {
      console.log(`   Các bảng : ${tables.map(r => r.TABLE_NAME).join(', ')}`);
    }
  } catch (err) {
    console.error('❌ MySQL kết nối thất bại!');
    console.error(`   Lỗi: ${err.message}`);
  } finally {
    if (conn) await conn.end();
  }
}

// ─── Run ──────────────────────────────────────────────────────────────────────
console.log('═══════════════════════════════════════════════');
console.log('       KIỂM TRA KẾT NỐI DATABASE');
console.log('═══════════════════════════════════════════════');

await testSQLServer();
await testMySQL();

console.log('\n═══════════════════════════════════════════════');
console.log('       HOÀN TẤT KIỂM TRA');
console.log('═══════════════════════════════════════════════\n');
