let showLowOnly = false;

function showMessage(text) {
  document.querySelector("#message").textContent = text || "";
}

async function login() {
  const button = document.querySelector("#login");
  button.disabled = true; // stop double-taps
  try {
    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phone: document.querySelector("#phone").value,
        password: document.querySelector("#password").value,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      showMessage(data.message);
      return;
    }
    localStorage.setItem("token", data.token);
    showMessage("");
    document.querySelector("#login-box").hidden = true;
    document.querySelector("#stock-box").hidden = false;
    await loadProducts();
  } catch {
    showMessage("No connection. Check your data and try again.");
  } finally {
    button.disabled = false;
  }
}

async function loadProducts() {
  const url = showLowOnly ? "/api/products?low=true" : "/api/products";
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    });
    const data = await response.json();
    if (!response.ok) {
      showMessage(data.message);
      return;
    }
    const list = document.querySelector("#products");
    list.innerHTML = "";
    for (const p of data) {
      const li = document.createElement("li");
      li.textContent = `${p.name}: ${p.quantity} left (${p.sellPrice} XAF)`;
      if (p.quantity <= p.minQuantity) li.className = "low";
      list.appendChild(li);
    }
  } catch {
    showMessage("No connection. Check your data and try again.");
  }
}

document.querySelector("#login").addEventListener("click", login);
document.querySelector("#toggle-low").addEventListener("click", () => {
  showLowOnly = !showLowOnly;
  document.querySelector("#toggle-low").textContent = showLowOnly
    ? "Show all products"
    : "Show low stock only";
  loadProducts();
});
