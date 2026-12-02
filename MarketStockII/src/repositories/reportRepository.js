// Cameroon is UTC+1 and created_at is stored in UTC, so shift by one hour
// before comparing dates. Otherwise a sale at 00:30 lands on yesterday's report.
const LOCAL_DAY = "date(s.created_at, '+1 hours')";

function reportRepository(db) {
  function today() {
    return db.prepare("SELECT date('now', '+1 hours') AS d").get().d;
  }

  function salesTotal(date) {
    const row = db
      .prepare(`SELECT COALESCE(SUM(s.total), 0) AS total FROM sales s WHERE ${LOCAL_DAY} = ?`)
      .get(date);
    return row.total;
  }

  // Profit = (selling price - buying price) x quantity, for every item sold that day.
  function profit(date) {
    const row = db
      .prepare(
        `SELECT COALESCE(SUM(i.quantity * (i.unit_price - i.unit_cost)), 0) AS profit
         FROM sale_items i JOIN sales s ON s.id = i.sale_id
         WHERE ${LOCAL_DAY} = ?`,
      )
      .get(date);
    return row.profit;
  }

  function totalsByPaymentMethod(date) {
    return db
      .prepare(
        `SELECT s.payment_method AS paymentMethod, SUM(s.total) AS total
         FROM sales s WHERE ${LOCAL_DAY} = ?
         GROUP BY s.payment_method ORDER BY s.payment_method`,
      )
      .all(date)
      .map((r) => ({ paymentMethod: r.paymentMethod, total: r.total }));
  }

  return { today, salesTotal, profit, totalsByPaymentMethod };
}

module.exports = { reportRepository };
