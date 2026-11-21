const { sendError } = require('../utils/responseHandler');

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 401, 'User not authenticated.');
    }

    if (!roles.includes(req.user.role)) {
      return sendError(
        res,
        403,
        `Access Forbidden. Your role [${req.user.role}] is not authorized to access this resource.`
      );
    }

    next();
  };
};

module.exports = { authorize };
