/**
 * Request Logger Middleware
 * Uses Morgan for HTTP request logging with custom format
 */
const morgan = require('morgan');
const env = require('../config/env');

// Custom token for response time coloring
morgan.token('status-colored', (req, res) => {
  const status = res.statusCode;
  if (status >= 500) return `\x1b[31m${status}\x1b[0m`; // Red
  if (status >= 400) return `\x1b[33m${status}\x1b[0m`; // Yellow
  if (status >= 300) return `\x1b[36m${status}\x1b[0m`; // Cyan
  return `\x1b[32m${status}\x1b[0m`; // Green
});

// Development format with colors
const devFormat = ':method :url :status-colored :response-time ms - :res[content-length]';

// Production format (for log files)
const prodFormat = ':remote-addr - :method :url :status :response-time ms - :res[content-length]';

const logger = env.isProd ? morgan(prodFormat) : morgan(devFormat);

module.exports = logger;
