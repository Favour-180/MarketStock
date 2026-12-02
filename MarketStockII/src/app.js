const express = require("express");
const { AppError } = require("./errors");
const { authenticate } = require("./middleware/auth");

const { userRepository } = require("./repositories/userRepository");
const { productRepository } = require("./repositories/productRepository");
const { customerRepository } = require("./repositories/customerRepository");
const { saleRepository } = require("./repositories/saleRepository");
const { reportRepository } = require("./repositories/reportRepository");

const { authService } = require("./services/authService");
const { productService } = require("./services/productService");
const { saleService } = require("./services/saleService");
const { customerService } = require("./services/customerService");
const { reportService } = require("./services/reportService");

const { authController } = require("./controllers/authController");
const { productController } = require("./controllers/productController");
const { saleController } = require("./controllers/saleController");
const { customerController } = require("./controllers/customerController");
const { reportController } = require("./controllers/reportController");

const { authRoutes } = require("./routes/auth");
const { productRoutes } = require("./routes/products");
const { saleRoutes } = require("./routes/sales");
const { customerRoutes } = require("./routes/customers");
const { reportRoutes } = require("./routes/reports");

function createApp(db) {
  const app = express();
  app.use(express.json());
  app.use(express.static("public"));
  app.use("/api", authenticate(db));

  const userRepo = userRepository(db);
  const productRepo = productRepository(db);
  const customerRepo = customerRepository(db);
  const saleRepo = saleRepository(db);
  const reportRepo = reportRepository(db);

  app.use("/api/auth", authRoutes(authController(authService(userRepo))));
  app.use("/api/products", productRoutes(productController(productService(productRepo))));
  app.use(
    "/api/sales",
    saleRoutes(saleController(saleService(db, { productRepo, saleRepo, customerRepo }))),
  );
  app.use("/api/customers", customerRoutes(customerController(customerService(customerRepo))));
  app.use("/api/reports", reportRoutes(reportController(reportService(reportRepo, productRepo))));

  // Every thrown error ends up here. Express needs all four parameters.
  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof AppError) {
      return res.status(err.status).json({ error: err.code, message: err.message });
    }
    if (err.type === "entity.parse.failed") {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Body is not valid JSON" });
    }
    console.error(err);
    res.status(500).json({ error: "INTERNAL", message: "Something went wrong" });
  });

  return app;
}

module.exports = { createApp };
