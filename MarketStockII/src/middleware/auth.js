const { UnauthorizedError, ForbiddenError } = require("../errors");
const { readToken } = require("../security");
const { userRepository } = require("../repositories/userRepository");

// Runs on every /api request except login. Sets req.user.
function authenticate(db) {
  const users = userRepository(db);
  return (req, res, next) => {
    if (req.path === "/auth/login") return next();
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    const userId = readToken(token);
    const user = userId ? users.findById(userId) : null;
    if (!user) throw new UnauthorizedError();
    req.user = user;
    next();
  };
}

function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) throw new ForbiddenError();
    next();
  };
}

module.exports = { authenticate, requireRole };
