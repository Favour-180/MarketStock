// Password hashing and session tokens, using only Node's built-in crypto.
const crypto = require("node:crypto");

function secret() {
  return process.env.SESSION_SECRET || "dev-secret-change-me";
}

// Passwords are never stored in plain text: "salt:hash" in hex.
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return candidate.length === expected.length && crypto.timingSafeEqual(candidate, expected);
}

function sign(payload) {
  return crypto.createHmac("sha256", secret()).update(payload).digest("hex");
}

// Token = base64(userId.expiry) + "." + signature
function createToken(userId, hours = 12) {
  const payload = Buffer.from(`${userId}.${Date.now() + hours * 3600 * 1000}`).toString(
    "base64url",
  );
  return `${payload}.${sign(payload)}`;
}

// Returns the user id, or null when the token is missing, forged or expired.
function readToken(token) {
  if (!token || !token.includes(".")) return null;
  const [payload, signature] = token.split(".");
  const expected = Buffer.from(sign(payload));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  const [userId, expiry] = Buffer.from(payload, "base64url").toString().split(".");
  if (Number(expiry) < Date.now()) return null;
  return Number(userId);
}

module.exports = { hashPassword, verifyPassword, createToken, readToken };
