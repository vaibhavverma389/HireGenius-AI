const { verifyAccessToken } = require('../utils/jwt');
const { sendError } = require('../utils/responseHandler');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return sendError(
      res,
      401,
      'Access denied. No authentication token provided. Please log in.'
    );
  }

  try {
    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.id);

    if (!user) {
      return sendError(
        res,
        401,
        'The user belonging to this token no longer exists.'
      );
    }

    if (user.isSuspended) {
      return sendError(
        res,
        403,
        `Account suspended: ${user.suspensionReason || 'Contact platform administration for assistance.'}`
      );
    }

    if (!user.isActive) {
      return sendError(res, 403, 'Account is deactivated.');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return sendError(
        res,
        401,
        'Authentication token has expired. Please refresh your session or log in again.'
      );
    }
    return sendError(res, 401, 'Invalid authentication token. Authorization failed.');
  }
};

module.exports = { protect };
