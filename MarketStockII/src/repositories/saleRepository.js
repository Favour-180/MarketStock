function saleRepository(db) {
  function insert({ userId, customerId, paymentMethod, total }) {
    const result = db
      .prepare(
        "INSERT INTO sales (user_id, customer_id, payment_method, total) VALUES (?, ?, ?, ?)",
      )
      .run(userId, customerId, paymentMethod, total);
    return Number(result.lastInsertRowid);
  }

  function insertItem({ saleId, productId, quantity, unitPrice, unitCost }) {
    db.prepare(
      `INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, unit_cost)
       VALUES (?, ?, ?, ?, ?)`,
    ).run(saleId, productId, quantity, unitPrice, unitCost);
  }

  function findById(id) {
    const row = db.prepare("SELECT * FROM sales WHERE id = ?").get(id);
    if (!row) return null;
    const items = db
      .prepare("SELECT * FROM sale_items WHERE sale_id = ? ORDER BY id")
      .all(id)
      .map((i) => ({
        productId: i.product_id,
        quantity: i.quantity,
        unitPrice: i.unit_price,
        unitCost: i.unit_cost,
      }));
    return {
      id: row.id,
      userId: row.user_id,
      customerId: row.customer_id,
      paymentMethod: row.payment_method,
      total: row.total,
      createdAt: row.created_at,
      items,
    };
  }

  return { insert, insertItem, findById };
}

module.exports = { saleRepository };
