function customerController(service) {
  return {
    list(req, res) {
      // The credit book: only customers who owe money.
      res.json(service.listOwing());
    },
  };
}

module.exports = { customerController };
