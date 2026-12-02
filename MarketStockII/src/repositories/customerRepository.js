function toCustomer(row) {
  if (!row) return null;
  return { id: row.id, name: row.name, phone: row.phone, balance: row.balance };
}

function customerRepository(db) {
  function findById(id) {
    return toCustomer(db.prepare("SELECT * FROM customers WHERE id = ?").get(id));
  }

  // Customers who owe money, largest balance first (the credit book).
  function findOwing() {
    return db
      .prepare("SELECT * FROM customers WHERE balance > 0 ORDER BY balance DESC")
      .all()
      .map(toCustomer);
  }

  // Returns the id of the existing customer with this name and phone, or creates one.
  function findOrCreate(name, phone) {
    const existing = db
      .prepare("SELECT id FROM customers WHERE name = ? AND COALESCE(phone, '') = COALESCE(?, '')")
      .get(name, phone ?? null);
    if (existing) return existing.id;
    const result = db
      .prepare("INSERT INTO customers (name, phone, balance) VALUES (?, ?, 0)")
      .run(name, phone ?? null);
    return Number(result.lastInsertRowid);
  }

  function addToBalance(id, amount) {
    db.prepare("UPDATE customers SET balance = balance + ? WHERE id = ?").run(amount, id);
  }

  return { findById, findOwing, findOrCreate, addToBalance };
}

module.exports = { customerRepository };
