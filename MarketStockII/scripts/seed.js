// Creates demo users and products. Safe to run twice: it skips what already exists.
const { openDatabase } = require("../src/db");
const { hashPassword } = require("../src/security");
const { userRepository } = require("../src/repositories/userRepository");
const { productRepository } = require("../src/repositories/productRepository");

const db = openDatabase();
const users = userRepository(db);
const products = productRepository(db);

const demoUsers = [
  { name: "Mami Ngum", phone: "670000000", password: "demo-owner", role: "owner" },
  { name: "Divine", phone: "671000000", password: "demo-assistant", role: "assistant" },
];
for (const u of demoUsers) {
  if (!users.findByPhone(u.phone)) {
    users.insert({
      name: u.name,
      phone: u.phone,
      passwordHash: hashPassword(u.password),
      role: u.role,
    });
    console.log(`Created ${u.role}: ${u.phone} / ${u.password}`);
  }
}

const demoProducts = [
  {
    name: "Rice (50 kg bag)",
    unit: "bag",
    buyPrice: 21000,
    sellPrice: 23500,
    quantity: 4,
    minQuantity: 2,
  },
  {
    name: "Rice (cup)",
    unit: "cup",
    buyPrice: 400,
    sellPrice: 500,
    quantity: 100,
    minQuantity: 20,
  },
  {
    name: "Groundnut oil (1 L)",
    unit: "litre",
    buyPrice: 1100,
    sellPrice: 1300,
    quantity: 1,
    minQuantity: 6,
  },
  { name: "Sugar (1 kg)", unit: "kg", buyPrice: 750, sellPrice: 900, quantity: 3, minQuantity: 5 },
  {
    name: "Maggi cubes (packet)",
    unit: "packet",
    buyPrice: 900,
    sellPrice: 1000,
    quantity: 30,
    minQuantity: 10,
  },
];
const existing = new Set(products.findAll().map((p) => p.name));
for (const p of demoProducts) {
  if (!existing.has(p.name)) {
    products.insert(p);
    console.log(`Created product: ${p.name}`);
  }
}
console.log("Seed done.");
