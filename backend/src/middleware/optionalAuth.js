const { verifyAccessToken } = require('../utils/jwt');
const User = require('../models/User');

const optionalAuth = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (token) {
    try {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.id);
      if (user && !user.isSuspended && user.isActive) {
        req.user = user;
      }
    } catch (err) {
      // Ignore token errors for optional auth
    }
  }
  next();
};

module.exports = { optionalAuth };
