const express = require('express');
const router = express.Router();
const db = require('../db/mysql');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM payroll');
    res.json(rows);
  } catch (err) {
    console.log(err);
    res.status(500).send('Error MySQL');
  }
});

module.exports = router;