import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
function account() {
  let cookie = "";
  const credentials = {
    name: "QA",
    email: randomUUID() + "@example.invalid",
    password: randomUUID(),
  };
  async function request(path, method = "GET", data, status = 200) {
    const response = await fetch("http://127.0.0.1:8097/api/" + path, {
      headers: {
        Cookie: cookie,
        "X-MySakuu": "1",
        "Content-Type": "application/json",
      },
      method,
      body: JSON.stringify(data),
    });
    const body = await response.text();
    assert.equal(response.status, status, path + " " + body);
    if (path === "register" || path === "login")
      cookie = response.headers.get("set-cookie").split(";")[0];
    return body && JSON.parse(body);
  }
  return { request, credentials };
}
const a = account(),
  b = account();
for (const u of [a, b]) await u.request("register", "POST", u.credentials);
const cat = { name: "Makan", icon: "food", budget: 500 };
await a.request("categories", "POST", cat);
const id = (await a.request("data")).categories[0].id;
await a.request("categories/" + id, "PUT", { ...cat, budget: 2000 });
const entry = {
  amount: 1000,
  category: id,
  booked: "2025-02-06",
  kind: "expense",
  note: "Test",
};
for (const bad of [{ amount: 0 }, { amount: -1 }, { booked: "2999-01-01" }])
  await a.request("entries", "POST", { ...entry, ...bad }, 400);
await b.request("entries", "POST", entry, 404);
await b.request("categories/" + id, "PUT", cat, 404);
await a.request("entries", "POST", entry);
const data = await a.request("data");
assert.equal(data.report[0].total, 1000);
assert.equal(data.entries[0].booked, entry.booked);
assert.equal((await b.request("data")).entries.length, 0);
const path = "entries/" + data.entries[0].id;
await b.request(path, "DELETE", undefined, 404);
await a.request(path, "PUT", { ...entry, amount: 3000 });
assert.equal((await a.request("data")).report[0].total, 3000);
await a.request("categories/" + id, "DELETE", undefined, 409);
await a.request(path, "DELETE");
await a.request("categories/" + id, "DELETE");
for (const u of [a, b]) {
  await u.request("logout", "POST");
  await u.request("data", "GET", undefined, 401);
  await u.request("login", "POST", u.credentials);
  await u.request("logout", "POST");
}
console.log("API OK");
