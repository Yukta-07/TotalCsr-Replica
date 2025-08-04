const express = require('express');
const multer = require('multer');
const path = require('path');
const pool = require('../db.js');
const { extractJsonFromPDF } = require('../utils/gemini.js');

const router = express.Router();
function normalizeAnswers(obj) {
  const result = {};
  for (const key in obj) {
    const val = obj[key];
    if (typeof val === 'boolean') {
      result[key] = val ? "Yes" : "No";
    } else if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      result[key] = normalizeAnswers(val);
    } else {
      result[key] = val;
    }
  }
  return result;
}
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) =>
    cb(null, Date.now() + '-' + file.originalname),
});

const upload = multer({ storage });

router.post('/upload-scenario', upload.single('pdf'), async (req, res) => {
  const { title, formType } = req.body;
  const pdfPath = req.file.path;

  try {
    const extracted = await extractJsonFromPDF(pdfPath);
    const answerKeyJson = JSON.stringify(extracted);
   
    console.log('Extracted JSON:', answerKeyJson);

    const [rows] = await pool.query(
      'INSERT INTO scenarios (title, form_type, answer_key, pdf_path) VALUES (?, ?, ?, ?)',
      [
        extracted.title || title,
        extracted.formType || formType,
        answerKeyJson,
        pdfPath,
      ]
    );

    res.json({
      success: true,
      message: 'Uploaded and parsed via Gemini 2.5 Flash',
      data: extracted,
      id: rows.insertId,
    });
  } catch (error) {
    console.error('Gemini/DB Error:', error);
    res.status(500).json({ error: 'Extraction or DB insert failed' });
  }
});
router.get('/all-submissions', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.id AS submission_id,
        s.trainee_id,
        s.scenario_id,
        s.user_answers,
        s.score,
        s.percentage,
        s.incorrect_fields,
        s.submitted_at,
        sc.title AS scenario_title,
        sc.form_type
      FROM 
        submissions s
      JOIN 
        scenarios sc ON s.scenario_id = sc.id
      ORDER BY 
        s.submitted_at DESC
    `);

    res.json(rows);
  } catch (err) {
    console.error('❌ Fetch Submissions Error:', err);
    res.status(500).json({ message: 'Failed to fetch submissions' });
  }
});


module.exports = router;
