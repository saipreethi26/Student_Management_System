const express = require('express');
const pool = require('../db');
const router = express.Router();

router.get('/list', async (req, res) => {
  try {
    const [subjects] = await pool.query('SELECT * FROM subjects');
    res.json(subjects);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;