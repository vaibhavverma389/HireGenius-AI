const formatTimestamp = () => new Date().toISOString();

const logger = {
  info: (msg, meta = '') => {
    console.log(`[INFO]  [${formatTimestamp()}] ${msg}`, meta ? JSON.stringify(meta) : '');
  },
  warn: (msg, meta = '') => {
    console.warn(`[WARN]  [${formatTimestamp()}] ${msg}`, meta ? JSON.stringify(meta) : '');
  },
  error: (msg, err = '') => {
    console.error(`[ERROR] [${formatTimestamp()}] ${msg}`, err);
  },
  debug: (msg, meta = '') => {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[DEBUG] [${formatTimestamp()}] ${msg}`, meta ? JSON.stringify(meta) : '');
    }
  },
};

module.exports = logger;
