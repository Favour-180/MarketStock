const { ValidationError, UnauthorizedError } = require("../errors");
const { verifyPassword, createToken } = require("../security");

function authService(userRepo) {
  function login(phone, password) {
    if (!phone || !password) throw new ValidationError("phone and password are required");
    const user = userRepo.findByPhone(String(phone));
    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      throw new UnauthorizedError("Wrong phone number or password");
    }
    return { token: createToken(user.id), user: { id: user.id, name: user.name, role: user.role } };
  }
  return { login };
}

module.exports = { authService };
