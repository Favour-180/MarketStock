const { productService } = require("../src/services/productService");

function fakeRepo(products = []) {
  return {
    findAll: () => products,
    findById: (id) => products.find((p) => p.id === id) || null,
    insert: (p) => ({ id: 99, ...p }),
  };
}

describe("productService.list", () => {
  const products = [
    { id: 1, name: "Rice", quantity: 4, minQuantity: 2 },
    { id: 2, name: "Oil", quantity: 6, minQuantity: 6 },
    { id: 3, name: "Sugar", quantity: 0, minQuantity: 5 },
  ];

  test("FR-03: lowOnly returns products at or below their alert level", () => {
    const names = productService(fakeRepo(products))
      .list({ lowOnly: true })
      .map((p) => p.name);
    expect(names).toEqual(["Oil", "Sugar"]); // Oil is exactly at the edge
  });
});

describe("productService.create", () => {
  const valid = {
    name: "Sugar (1 kg)",
    unit: "kg",
    buyPrice: 750,
    sellPrice: 900,
    quantity: 20,
    minQuantity: 5,
  };

  test.each([[0], [1], [750]])("accepts buyPrice %p", (price) => {
    const created = productService(fakeRepo()).create({ ...valid, buyPrice: price });
    expect(created.buyPrice).toBe(price);
  });

  test.each([[-1], [2.5], ["750"]])("rejects buyPrice %p", (price) => {
    expect(() => productService(fakeRepo()).create({ ...valid, buyPrice: price })).toThrow(
      "buyPrice must be a whole number",
    );
  });

  test("rejects a product with no name", () => {
    expect(() => productService(fakeRepo()).create({ ...valid, name: "" })).toThrow(
      "Name and unit are required",
    );
  });
});
