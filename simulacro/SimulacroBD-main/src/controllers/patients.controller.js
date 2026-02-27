const { getPatientHistoryByEmail } = require('../services/patientHistories.service');

async function getPatientHistory(req, res) {
  const email = String(req.params.email || '').toLowerCase();
  const history = await getPatientHistoryByEmail(email);

  if (!history) {
    return res.status(404).json({ error: 'Patient history not found' });
  }

  return res.json(history);
}

module.exports = {
  getPatientHistory,
};
