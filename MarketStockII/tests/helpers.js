const request = require("supertest");
const { hashPassword } = require("../src/security");
const { userRepository } = require("../src/repositories/userRepository");

const PASSWORDS = { owner: "demo-owner", assistant: "demo-assistant" };
const PHONES = { owner: "670000000", assistant: "671000000" };

// Puts one owner and one assistant in the test database.
function seedUsers(db) {
  const users = userRepository(db);
  users.insert({
    name: "Owner",
    phone: PHONES.owner,
    passwordHash: hashPassword(PASSWORDS.owner),
    role: "owner",
  });
  users.insert({
    name: "Assistant",
    phone: PHONES.assistant,
    passwordHash: hashPassword(PASSWORDS.assistant),
    role: "assistant",
  });
}

// Logs in through the real API and returns the token.
async function loginAs(app, role) {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ phone: PHONES[role], password: PASSWORDS[role] });
  return res.body.token;
}

module.exports = { seedUsers, loginAs };
