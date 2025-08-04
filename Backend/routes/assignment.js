const express = require('express');
const router = express.Router();
const pool = require('../db'); // your mysql2 pool instance

router.post('/assign-scenario', async (req, res) => {
  const {formType} = req.body;
const traineeId = 'FUS-VA-1'

  try {
    // 1. Check if already assigned
    const [existingRows] = await pool.query(
      'SELECT * FROM assignments WHERE trainee_id = ? AND form_type = ?',
      [traineeId, formType]
    );

    if (existingRows.length > 0) {
      const scenarioId = existingRows[0].scenario_id;

      // 2. Check if that scenario still exists
      const [scenarioExists] = await pool.query(
        'SELECT id FROM scenarios WHERE id = ?',
        [scenarioId]
      );

      if (scenarioExists.length > 0) {
        return res.json({
          message: 'Already assigned',
          scenarioId
        });
      } else {
        // Scenario was deleted, remove assignment
        await pool.query(
          'DELETE FROM assignments WHERE id = ?',
          [existingRows[0].id]
        );
      }
    }

    // 3. Find all available scenarios of that formType
    const [scenarios] = await pool.query(
      'SELECT id FROM scenarios WHERE form_type = ?',
      [formType]
    );

    if (!scenarios.length) {
      return res.status(404).json({ message: 'No scenarios found for this form type' });
    }

    // 4. Pick one randomly
    const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];

    // 5. Assign it
    const [result] = await pool.query(
      'INSERT INTO assignments (trainee_id, scenario_id, form_type) VALUES (?, ?, ?)',
      [traineeId, randomScenario.id, formType]
    );

    res.json({
      message: 'Scenario assigned',
      scenarioId: randomScenario.id
    });

  } catch (error) {
    console.error('Assignment Error:', error);
    res.status(500).json({ message: 'Assignment failed' });
  }
});
module.exports = router;
