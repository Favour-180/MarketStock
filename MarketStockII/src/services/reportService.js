const { ValidationError } = require("../errors");
const { isLow } = require("./productService");

function reportService(reportRepo, productRepo) {
  function daily(date) {
    const day = date || reportRepo.today();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) {
      throw new ValidationError("date must look like 2026-11-14");
    }
    return {
      date: day,
      salesTotal: reportRepo.salesTotal(day),
      profit: reportRepo.profit(day),
      byPaymentMethod: reportRepo.totalsByPaymentMethod(day),
      lowStock: productRepo.findAll().filter(isLow),
    };
  }
  return { daily };
}

module.exports = { reportService };
