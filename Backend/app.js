const express = require('express');
const cors = require('cors');
const scenarioRoute = require('./routes/scenario'); // <-- your actual routes file
const assignScenarioRoute = require('./routes/assignment');
const viewScenarioRoute = require('./routes/getscenario');
const SubmissionRoute = require('./routes/submission');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads')); 

app.use('/api/admin', scenarioRoute);  // all your scenario routes (including upload) under /api
app.use('/api/assignment',assignScenarioRoute);
app.use('/api/scenario',viewScenarioRoute);
app.use('/api/submissions',SubmissionRoute);
app.get('/', (req, res) => {
  res.send('Server is running 🚀');
});

app.listen(PORT, () => {
  console.log(`✅ Server started at http://localhost:${PORT}`);
});
