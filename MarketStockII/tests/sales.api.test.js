const request = require("supertest");
const { openDatabase } = require("../src/db");
const { createApp } = require("../src/app");
const { seedUsers, loginAs } = require("./helpers");

let db, app, token, ownerToken;

beforeEach(async () => {
  db = openDatabase(":memory:");
  seedUsers(db);
  app = createApp(db);
  token = await loginAs(app, "assistant");
  ownerToken = await loginAs(app, "owner");
  const insert = db.prepare(
    "INSERT INTO products (name, unit, buy_price, sell_price, quantity, min_quantity) VALUES (?, ?, ?, ?, ?, ?)",
  );
  insert.run("Sugar (1 kg)", "kg", 750, 900, 3, 5); // id 1
  insert.run("Rice (cup)", "cup", 400, 500, 10, 4); // id 2
});

function sell(items, paymentMethod = "cash", customer) {
  return request(app)
    .post("/api/sales")
    .set("Authorization", `Bearer ${token}`)
    .send({ items, paymentMethod, customer });
}

function stockOf(id) {
  return db.prepare("SELECT quantity FROM products WHERE id = ?").get(id).quantity;
}

test("FR-06: selling exactly the stock on hand succeeds and empties it", async () => {
  const res = await sell([{ productId: 1, quantity: 3 }]);
  expect(res.status).toBe(201);
  expect(res.body.total).toBe(2700);
  expect(stockOf(1)).toBe(0);
});

test("FR-07: selling one more than the stock is refused", async () => {
  const res = await sell([{ productId: 1, quantity: 4 }]);
  expect(res.status).toBe(409);
  expect(res.body.message).toBe("Only 3 Sugar (1 kg) in stock");
});

test("FR-07: a refused sale changes no stock at all", async () => {
  await sell([
    { productId: 2, quantity: 2 },
    { productId: 1, quantity: 5 },
  ]);
  expect(stockOf(2)).toBe(10); // rice untouched even though it was listed first
});

test.each([[0], [-1], [2.5]])("FR-05: quantity %p is refused with 400", async (quantity) => {
  const res = await sell([{ productId: 1, quantity }]);
  expect(res.status).toBe(400);
});

test("FR-10: a credit sale needs a customer name", async () => {
  const res = await sell([{ productId: 2, quantity: 1 }], "credit");
  expect(res.status).toBe(400);
});

test("FR-10: a credit sale adds the total to the customer's balance", async () => {
  const res = await sell([{ productId: 2, quantity: 2 }], "credit", {
    name: "Pa Ebai",
    phone: "677000000",
  });
  expect(res.status).toBe(201);
  const book = await request(app).get("/api/customers").set("Authorization", `Bearer ${token}`);
  expect(book.body).toHaveLength(1);
  expect(book.body[0]).toMatchObject({ name: "Pa Ebai", balance: 1000 });
});

test("FR-13: the daily report profit is selling minus buying price", async () => {
  await sell([{ productId: 2, quantity: 2 }]); // 2 x (500 - 400) = 200
  const res = await request(app)
    .get("/api/reports/daily")
    .set("Authorization", `Bearer ${ownerToken}`);
  expect(res.status).toBe(200);
  expect(res.body.salesTotal).toBe(1000);
  expect(res.body.profit).toBe(200);
  expect(res.body.byPaymentMethod).toEqual([{ paymentMethod: "cash", total: 1000 }]);
});

test("NFR-04: an assistant cannot view the daily report", async () => {
  const res = await request(app).get("/api/reports/daily").set("Authorization", `Bearer ${token}`);
  expect(res.status).toBe(403);
});
