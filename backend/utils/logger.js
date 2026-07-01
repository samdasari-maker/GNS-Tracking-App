const levels = { ERROR: 0, WARN: 1, INFO: 2, DEBUG: 3 };
const currentLevel = process.env.LOG_LEVEL || 'INFO';

function log(level, msg, data) {
  if (levels[level] > levels[currentLevel]) return;
  const ts = new Date().toISOString();
  const prefix = data ? JSON.stringify(data) : '';
  console.log(`[${ts}] [${level}] ${msg} ${prefix}`);
}

module.exports = {
  error: (msg, data) => log('ERROR', msg, data),
  warn: (msg, data) => log('WARN', msg, data),
  info: (msg, data) => log('INFO', msg, data),
  debug: (msg, data) => log('DEBUG', msg, data),
};
