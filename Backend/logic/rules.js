// 📁 rules.js
module.exports = [
  
  { id: 'update', userKey: 'updates to the dwelling.heating', answerKey: 'updates to the dwelling.heating' },
  { id: 'update', userKey: 'updates to the dwelling.electrical', answerKey: 'updates to the dwelling.electrical' },
  { id: 'update', userKey: 'updates to the dwelling.plumbing', answerKey: 'updates to the dwelling.plumbing' },
  { id: 'update', userKey: 'updates to the dwelling.roofing', answerKey: 'updates to the dwelling.roofing' },

  {
    id: 'formula',
    label: 'coverage.loss of use = 50% of coverage C',
    test: (answers) => Number(answers['coverage.loss of use']) === 0.5 * Number(answers['coverage.coverage c']),
    userFields: ['coverage.loss of use', 'coverage.coverage c']
  },
  {
    id: 'formula',
    label: 'coverage.personal property = coverage C',
    test: (answers) => Number(answers['coverage.personal property']) === Number(answers['coverage.coverage c']),
    userFields: ['coverage.personal property', 'coverage.coverage c']
  },
  {
    id: 'formula',
    label: 'coverage.dwelling = coverage A',
    test: (answers) => Number(answers['coverage.dwelling']) === Number(answers['coverage.coverage a']),
    userFields: ['coverage.dwelling', 'coverage.coverage a']
  },

  {
    id: 'alias',
    aliases: ['dwelling usage', 'quote_request.dwelling_details.occupancy_of_property']
  },

  { id: 'mustBeBlank', userKey: 'credits.' }
];
