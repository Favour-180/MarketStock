const express = require("express");

function customerRoutes(controller) {
  const router = express.Router();
  router.get("/", controller.list);
  return router;
}

module.exports = { customerRoutes };
