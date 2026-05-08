const express = require('express');
const router = express.Router();
const { pool } = require('../db/sqlserver');

router.get('/', async (req, res) => {
  try {
    const db = await pool;
    const result = await db.request().query('SELECT * FROM Employees');
    res.json(result.recordset);
  } catch (err) {
    console.log(err);
    res.status(500).send('Error SQL Server');
  }
});

module.exports = router;