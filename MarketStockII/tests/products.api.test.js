const request = require("supertest");
const { openDatabase } = require("../src/db");
const { createApp } = require("../src/app");
const { seedUsers, loginAs } = require("./helpers");

let db, app, ownerToken, assistantToken;

beforeEach(async () => {
  db = openDatabase(":memory:");
  seedUsers(db);
  app = createApp(db);
  ownerToken = await loginAs(app, "owner");
  assistantToken = await loginAs(app, "assistant");
  const insert = db.prepare(
    "INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity) VALUES (?, ?, ?, ?, ?, ?)",
  );
  insert.run("Sugar (1 kg)", "kg", 750, 900, 5, 5); // id 1, exactly at alert level
  insert.run("Rice (cup)", "cup", 400, 500, 10, 4); // id 2
});

test("login with a wrong password returns 401", async () => {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ phone: "670000000", password: "nope" });
  expect(res.status).toBe(401);
});

test("a request with no token returns 401", async () => {
  const res = await request(app).get("/api/products");
  expect(res.status).toBe(401);
});

test("FR-03: low=true includes a product exactly at its alert level", async () => {
  const res = await request(app)
    .get("/api/products?low=true")
    .set("Authorization", `Bearer ${assistantToken}`);
  expect(res.status).toBe(200);
  expect(res.body.map((p) => p.name)).toEqual(["Sugar (1 kg)"]);
});

test("FR-01: an owner can create a product", async () => {
  const res = await request(app)
    .post("/api/products")
    .set("Authorization", `Bearer ${ownerToken}`)
    .send({ name: "Soap", unit: "piece", buyPrice: 200, sellPrice: 250 });
  expect(res.status).toBe(201);
  expect(res.body.name).toBe("Soap");
});

test("NFR-04: an assistant cannot create a product", async () => {
  const res = await request(app)
    .post("/api/products")
    .set("Authorization", `Bearer ${assistantToken}`)
    .send({ name: "Soap", unit: "piece", buyPrice: 200, sellPrice: 250 });
  expect(res.status).toBe(403);
});

test("an unknown product id returns 404", async () => {
  const res = await request(app)
    .get("/api/products/9999")
    .set("Authorization", `Bearer ${ownerToken}`);
  expect(res.status).toBe(404);
});
