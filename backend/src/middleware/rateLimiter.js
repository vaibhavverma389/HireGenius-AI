const rateLimit = require('express-rate-limit');
const { sendError } = require('../utils/responseHandler');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 300 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return sendError(
      res,
      429,
      'Too many requests from this IP address, please try again after 15 minutes.'
    );
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 30, // Limit sensitive auth attempts
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return sendError(
      res,
      429,
      'Too many authentication attempts. For security reasons, please try again after 15 minutes.'
    );
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
};
