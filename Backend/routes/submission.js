const express = require('express');
const router = express.Router();
const pool = require('../db');

// key = user input field, value = corresponding answer key path
const fieldMap = {
  'smokeDetector': 'quote.request.loss_prevention.smoke_detector',
  'localAlarm': 'quote.request.loss_prevention.local_alarm',
  'sprinkler': 'quote.request.loss_prevention.sprinkler',
  'extinguisher': 'quote.request.loss_prevention.fire_extinguisher',
  'centralTheft': 'quote.request.loss_prevention.central_theft',
  'centralFire': 'quote.request.loss_prevention.central_fire',
  'deadBolt': 'quote.request.loss_prevention.dead_bolt',
  'other': 'quote.request.loss_prevention.other',
  'ifother-description': 'quote.request.loss_prevention.other_description'
};


// Helper: Normalize and Flatten
function normalizeKey(key) {
  return key.toLowerCase().trim();
}

function extractText(value) {
  if (typeof value === 'string') return value.toLowerCase().trim();
  if (typeof value === 'number') return value.toString().trim();
  return '';
}

function flattenObject(obj, parentKey = '', result = {}) {
  for (const key in obj) {
    const newKey = parentKey ? `${parentKey}.${key}` : key;
    if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
      flattenObject(obj[key], newKey, result);
    } else {
      result[newKey] = obj[key];
    }
  }
  return result;
}

// POST /submit-answers (MySQL version)
router.post('/submit-answers', async (req, res) => {
  const traineeId = "FUS-VA-1"
  const { userAnswers } = req.body;

  try {
    console.log("📥 Received traineeId:", traineeId);

    // 1. Get assignment
    const [assignmentRows] = await pool.query(
      'SELECT * FROM assignments WHERE trainee_id = ?',
      [traineeId]
    );
    if (!assignmentRows.length) {
      return res.status(404).json({ message: 'No scenario assigned to this trainee' });
    }

    const scenarioId = assignmentRows[0].scenario_id;

    // 2. Get scenario + answer key
    const [scenarioRows] = await pool.query(
      'SELECT * FROM scenarios WHERE id = ?',
      [scenarioId]
    );
    if (!scenarioRows.length) {
      return res.status(404).json({ message: 'Scenario not found' });
    }

    const answerKey = typeof scenarioRows[0].answer_key === 'string'
      ? JSON.parse(scenarioRows[0].answer_key)
      : scenarioRows[0].answer_key || {};

    // 3. Flatten and Normalize both
    const flatUserAnswers = flattenObject(userAnswers);
    const flatAnswerKey = flattenObject(answerKey);

    const normalizedUserAnswers = {};
    for (const key in flatUserAnswers) {
      normalizedUserAnswers[normalizeKey(key)] = flatUserAnswers[key];
    }

    const normalizedAnswerKey = {};
    for (const key in flatAnswerKey) {
      normalizedAnswerKey[normalizeKey(key)] = flatAnswerKey[key];
    }

    // 4. Scoring logic
    let score = 0;
    const incorrectFields = [];
    const correctFields = [];
    const total = Object.keys(normalizedAnswerKey).length;

    for (const key in normalizedAnswerKey) {
      const correct = extractText(normalizedAnswerKey[key]);

      // Try direct key match
      const user = extractText(normalizedUserAnswers[key]);

      // Try mapped field if direct match not found
      let mappedUserAnswer = '';
      for (const userKey in fieldMap) {
        const targetKey = normalizeKey(fieldMap[userKey]);
        if (targetKey === key) {
          mappedUserAnswer = extractText(normalizedUserAnswers[normalizeKey(userKey)]);
          break;
        }
      }

      const finalUserAnswer = user || mappedUserAnswer;

      if (!correct || correct === '') continue;

      const updateFields = [
        "quote_request.dwelling_updates.heating.updated",
        "quote_request.dwelling_updates.roofing.updated",
        "quote_request.dwelling_updates.plumbing.updated",
        "quote_request.dwelling_updates.electrical.updated"
      ];

      if (updateFields.includes(key)) {
        const correctIsNo = correct === 'no';
        const userIsZero = finalUserAnswer === '0' || finalUserAnswer === '0%';

        if ((correctIsNo && userIsZero) || correct === finalUserAnswer) {
          score++;
          correctFields.push(key);
          console.log(`✅ Correct (normalized): ${key} ➡ "${finalUserAnswer}"`);
        } else {
          incorrectFields.push(key);
          console.log(`❌ Incorrect (normalized): ${key} ➡ expected "${correct}", got "${finalUserAnswer}"`);
        }
      } else {
        if (correct === finalUserAnswer) {
          score++;
          correctFields.push(key);
          console.log(`✅ Correct: ${key} ➡ "${finalUserAnswer}"`);
        } else {
          incorrectFields.push(key);
          console.log(`❌ Incorrect: ${key} ➡ expected "${correct}", got "${finalUserAnswer}"`);
        }
      }
    }

    const percentage = Math.round((score / total) * 100);

    // 5. Insert submission
    await pool.query(
      'INSERT INTO submissions (trainee_id, scenario_id, user_answers, score, percentage, incorrect_fields) VALUES (?, ?, ?, ?, ?, ?)',
      [
        traineeId,
        scenarioId,
        JSON.stringify(userAnswers),
        score,
        percentage,
        JSON.stringify(incorrectFields)
      ]
    );

    res.json({
      message: 'Submission successful',
      score,
      total,
      percentage,
      incorrectFields,
    });

  } catch (err) {
    console.error('🔥 Submission Error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
