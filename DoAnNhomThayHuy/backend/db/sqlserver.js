const sql = require('mssql');

const config = {
  user: 'sa',
  password: '123456',
  server: 'localhost',
  database: 'HUMAN',
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
};

const pool = new sql.ConnectionPool(config)
  .connect()
  .then(pool => {
    console.log('SQL Server connected');
    return pool;
  });

module.exports = { sql, pool };