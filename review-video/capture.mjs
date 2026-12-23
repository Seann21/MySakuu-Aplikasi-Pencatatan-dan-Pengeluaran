import { chromium } from "../web/node_modules/playwright/index.mjs";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:18157";
const browser = await chromium.launch({ channel: "chrome" });
const width = 1280,
  height = 850;
const p = await browser.newPage({
  viewport: { width, height },
  deviceScaleFactor: 1.6,
  locale: "id-ID",
  reducedMotion: "reduce",
});
const frames = [],
  moves = [];
fs.mkdirSync("public/take", { recursive: true });
p.setDefaultTimeout(8000);
const btn = (name) => p.getByRole("button", { name, exact: true }).first();
const field = (name) => p.locator("[name=" + name + "]");
const css = (s) => p.locator(s).first();
async function shot(t, transition = 0) {
  await p.evaluate(() => document.fonts.ready);
  const file = "take/" + String(frames.length).padStart(3, "0") + ".png";
  await p.screenshot({
    path: "public/" + file,
    caret: "hide",
    animations: "disabled",
  });
  frames.push({ t, file, transition });
}
async function aim(t, node, click = true) {
  await node.waitFor({ state: "visible" });
  const { x, y, width: w, height: h } = await node.boundingBox();
  const a = x + w * (w > 160 ? 0.78 : 0.55),
    b = y + h * 0.52;
  assert(b < height && b > 0, "Outside capture " + node);
  moves.push([t, a, b, Number(click)]);
  await p.mouse.move(a, b);
}
async function tap(t, node, after, transition = 0.18) {
  await aim(t, node);
  await shot(t - 0.16);
  await node.click();
  if (after) await after.waitFor({ state: "visible" });
  await shot(t, transition);
  console.log(t, await p.locator("h1").innerText());
}
async function write(t, name, value, duration = 1) {
  const n = field(name);
  await aim(t, n);
  await n.click();
  await shot(t);
  const steps = Math.min(value.length, 12);
  for (let i = 1; i <= steps; i++) {
    await n.fill(value.slice(0, Math.ceil((i * value.length) / steps)));
    await shot(t + (i * duration) / steps);
  }
}
async function choose(t, node, label) {
  await aim(t, node);
  await node.selectOption({ label });
  await shot(t);
}
async function hover(t, node) {
  await aim(t, node, false);
  await shot(t, 0.12);
}
async function clearToast(t) {
  await p.locator("[role=status]").waitFor({ state: "hidden" });
  await shot(t, 0.16);
}
const save = btn("Simpan"),
  add = btn("Tambah Transaksi"),
  profile = btn("Menu akun");
try {
  await p.goto(base);
  await add.waitFor();
  await shot(0);
  await hover(4.2, css(".groupbar:last-child"));
  await hover(6.1, css(".parts button"));
  await tap(8.3, profile, btn("Masuk"));
  await tap(9.9, btn("Daftar"), field("name"));
  const email = "rani." + Date.now().toString().slice(-4) + "@example.com",
    password = crypto.randomUUID().slice(0, 12);
  await write(11.1, "name", "Rani Putri", 1);
  await write(13, "email", email, 1.55);
  await write(15.5, "password", password, 1.25);
  await tap(18, btn("Daftar"), add);
  await tap(20.2, profile, btn("Keluar"));
  await tap(21.6, btn("Keluar"), field("email"));
  await write(23, "email", email, 1.35);
  await write(25.3, "password", password, 1);
  await tap(27.5, btn("Masuk"), add);
  await tap(30, btn("Kategori"), btn("Tambah Kategori"));
  await tap(31.6, btn("Tambah Kategori"), field("name"));
  await write(33, "name", "Makan", 0.8);
  await tap(35.1, btn("food"), null, 0);
  await write(37.2, "budget", "50000", 1);
  await tap(40.5, save, btn("Edit"));
  await clearToast(42.4);
  await tap(43.1, btn("Tambah Kategori"), field("name"));
  await write(44.3, "name", "Gaji", 0.65);
  await tap(46, btn("work"), null, 0);
  await tap(48.4, save, btn("Atur anggaran"));
  await clearToast(49.6);
  await tap(50.2, btn("Dashboard"), add);
  await tap(51.4, add, field("amount"));
  await tap(52.9, btn("Pemasukan"), null, 0.1);
  await write(54.5, "amount", "5000000", 1.15);
  await choose(57, field("category"), "Gaji");
  await hover(58.5, field("booked"));
  await write(60, "note", "Gaji bulan ini", 1.18);
  await tap(62.4, save, css(".tr .desc"));
  await clearToast(64.5);
  await tap(65.4, add, field("amount"));
  await write(68, "amount", "55000", 1);
  await choose(70.2, field("category"), "Makan");
  await write(72.6, "note", "Makan siang", 1.2);
  await tap(75.2, save, css(".warning"));
  await clearToast(77.5);
  await hover(78.3, css(".warning"));
  await tap(81, btn("Notifikasi"), css(".pop"));
  await tap(84.3, css(".pop button"), css("progress"));
  await hover(87, css("progress"));
  await tap(91, btn("Transaksi"), css(".filters"));
  await tap(93, btn("Edit"), field("amount"));
  assert.equal(await field("amount").inputValue(), "55000");
  await write(95.8, "amount", "45000", 1.1);
  await tap(98.2, save, p.getByText(/45\.000/).first());
  await clearToast(99.7);
  await tap(100.7, btn("Dashboard"), add);
  assert.equal(
    await css(".balance strong")
      .innerText()
      .then((s) => s.replace(/\D/g, "")),
    "4955000",
  );
  await hover(103, css(".balance strong"));
  await tap(105, btn("Anggaran"), css("progress"));
  assert.equal(await css("progress").evaluate((n) => n.position), 0.9);
  await tap(108.6, btn("Transaksi"), css(".filters"));
  await choose(110.2, css(".filters select"), "Pengeluaran");
  await choose(112.4, p.locator(".filters select").nth(1), "Makan");
  await hover(114, css(".tr .desc"));
  const dl = p.waitForEvent("download");
  await tap(115.8, btn("Ekspor CSV"), null, 0);
  const file = await dl;
  const csv = fs.readFileSync(await file.path(), "utf8");
  assert(csv.includes("45000") && !csv.includes("5000000"));
  console.log(csv);
  await tap(120, profile, btn("Keluar"));
  await tap(121.3, btn("Keluar"), btn("Coba akun demo"));
  await tap(123, btn("Coba akun demo"), add);
  await hover(126, css(".groupbar:last-child"));
  await hover(128.5, css(".parts button"));
  await hover(130.6, p.locator(".parts button").nth(1));
  await tap(133.4, btn("Laporan"), css(".report"));
  await choose(135.7, css(".bars select"), "12 bulan");
  await hover(138, css(".groupbar:nth-last-child(2)"));
  await hover(140, css(".ringrow"));
  for (let i = 1; i <= 16; i++) {
    await p.evaluate((y) => scrollTo(0, y), Math.round((505 * i) / 16));
    await shot(140.5 + i * 0.065);
  }
  await hover(143, css(".report"));
  fs.writeFileSync("src/take.json", JSON.stringify({ frames, moves }));
  console.log("OK", frames.length, moves.length);
} catch (e) {
  await p.screenshot({ path: "debug.png" });
  throw e;
} finally {
  await browser.close();
}
