const express = require('express');
const fs = require('fs');
const path = require('path');
const pool = require('../db'); // MySQL pool
const router = express.Router();

// Route: Get PDF by scenarioId (MySQL)
router.get('/scenario-pdf/:scenarioId', async (req, res) => {
  try {
    const scenarioId = req.params.scenarioId;

    const [rows] = await pool.query(
      'SELECT pdf_path FROM scenarios WHERE id = ?',
      [scenarioId]
    );

    if (!rows.length || !rows[0].pdf_path) {
      return res.status(404).json({ message: 'PDF not found' });
    }

    const pdfAbsolutePath = path.resolve(rows[0].pdf_path);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline');
    res.sendFile(pdfAbsolutePath);
  } catch (error) {
    console.error(error);
    res.status(500).send('Failed to serve PDF');
  }
});

module.exports = router;
