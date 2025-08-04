// 📁 ruleHandlers.js
const extractText = (value) => {
  if (typeof value === 'string') return value.toLowerCase().trim();
  if (typeof value === 'number') return value.toString().trim();
  return '';
};

const isBlank = (v) => v === undefined || v === null || v.toString().trim() === '';

module.exports = {
  exact: (rule, answers) => {
    return extractText(answers[rule.userKey]) === extractText(answers[rule.answerKey]);
  },

  update: (rule, answers) => {
    const correct = extractText(answers[rule.answerKey]);
    const user = extractText(answers[rule.userKey]);
    const correctIsNo = correct === 'no';
    const userIsZero = user === '0' || user === '0%';
    return (correctIsNo && userIsZero) || (correct === user);
  },

  formula: (rule, answers) => rule.test(answers),

  alias: (rule, answers) => {
    const values = rule.aliases.map(k => extractText(answers[k]));
    return values.filter(v => v).every(v => v === values.find(v2 => v2));
  },

  mustBeBlank: (rule, answers) => {
    if (rule.userKey.endsWith('.')) {
      const prefix = rule.userKey;
      return Object.keys(answers)
        .filter(k => k.startsWith(prefix))
        .every(k => isBlank(answers[k]));
    }
    return isBlank(answers[rule.userKey]);
  }
};
