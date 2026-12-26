
'use strict';

// JSON-lines logger with redaction.
const SENSITIVE = /pass(word)?|token|secret|authori[sz]ation|cookie|e-?mail|phone|api[-_]?key|name$|message$/i;

/**
 * Replace sensitive fields at every nesting level.
 * Does not modify the original input.
 */
function redact(value) {
  if (Array.isArray(value)) {
    return value.map((item) => redact(item));
  }

  if (value !== null && typeof value === 'object') {
    const result = {};

    for (const [key, item] of Object.entries(value)) {
      if (SENSITIVE.test(key)) {
        result[key] = '[redacted]';
      } else {
        result[key] = redact(item);
      }
    }

    return result;
  }

  return value;
}

/**
 * createLogger({ write, level })
 */
function createLogger({
  write = (line) => process.stdout.write(line + '\n'),
  level = 'info',
  now = () => new Date().toISOString()
} = {}) {
  const order = ['debug', 'info', 'warn', 'error'];

  const log = (lvl) => (msg, fields = {}) => {
    if (order.indexOf(lvl) < order.indexOf(level)) return;

    write(JSON.stringify({
      time: now(),
      level: lvl,
      msg,
      ...redact(fields)
    }));
  };

  return {
    debug: log('debug'),
    info: log('info'),
    warn: log('warn'),
    error: log('error')
  };
}

/**
 * Express request logger.
 */
function requestLogger(logger) {
  return function (req, res, next) {
    const started = process.hrtime.bigint();

    res.on('finish', () => {
      const duration_ms = Math.round(
        Number(process.hrtime.bigint() - started) / 1e5
      ) / 10;

      const fields = {
        method: req.method,
        path: req.path,
        status: res.statusCode,
        duration_ms,
        request_id: req.id
      };

      if (res.statusCode >= 500) {
        logger.error('request', fields);
      } else if (res.statusCode >= 400) {
        logger.warn('request', fields);
      } else {
        logger.info('request', fields);
      }
    });

    next();
  };
}

module.exports = {
  redact,
  createLogger,
  requestLogger,
  SENSITIVE
};
