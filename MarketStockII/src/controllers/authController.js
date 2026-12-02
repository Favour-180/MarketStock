function authController(service) {
  return {
    login(req, res) {
      const { phone, password } = req.body ?? {};
      res.json(service.login(phone, password));
    },
  };
}

module.exports = { authController };
