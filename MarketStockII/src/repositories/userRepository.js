function toUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    passwordHash: row.password_hash,
    role: row.role,
  };
}

function userRepository(db) {
  function findById(id) {
    return toUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id));
  }

  function findByPhone(phone) {
    return toUser(db.prepare("SELECT * FROM users WHERE phone = ?").get(phone));
  }

  function insert({ name, phone, passwordHash, role }) {
    const result = db
      .prepare("INSERT INTO users (name, phone, password_hash, role) VALUES (?, ?, ?, ?)")
      .run(name, phone, passwordHash, role);
    return findById(result.lastInsertRowid);
  }

  return { findById, findByPhone, insert };
}

module.exports = { userRepository };
