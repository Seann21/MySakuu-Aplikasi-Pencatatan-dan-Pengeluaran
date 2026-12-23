import { chromium } from "playwright";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(4000);
  page.on("pageerror", console.error);
  await page.goto("http://127.0.0.1:5173", { timeout: 30000 });
  await page.waitForSelector("h1");
  await page.waitForTimeout(900);
  for (const width of [1360, 390, 320, 768, 950]) {
    await page.setViewportSize({ width, height: 960 });
    await page.waitForTimeout(420);
    console.log(width, await page.evaluate(() => document.body.scrollWidth));
    if (width === 1360 || width === 390)
      await page.screenshot({
        path: "../.local/" + width + ".png",
        fullPage: width === 390,
      });
  }
  const click = (s) =>
    page.getByRole("button", { name: s, exact: true }).first().click();
  await click("Tambah Transaksi");
  await page.locator("[name=amount]").fill("8000000");
  await page.locator("[name=category]").selectOption("1");
  await click("Simpan");
  await page.waitForSelector(".warning");
  await click("Transaksi");
  await page.locator(".filters select").first().selectOption("expense");
  const dl = page.waitForEvent("download");
  await click("Ekspor CSV");
  console.log((await dl).suggestedFilename());
  await click("Menu akun");
  await click("Daftar");
  await page.locator("[name=name]").fill("Uji Akun");
  await page
    .locator("[name=email]")
    .fill("qa" + Date.now() + "@example.invalid");
  await page.locator("[name=password]").fill(crypto.randomUUID());
  await click("Daftar");
  await click("Tambah Transaksi");
  await click("Buat Kategori");
  await page.locator("[name=name]").fill("Transportasi");
  await click("Simpan");
  await page.locator("[name=amount]").fill("12000");
  await page.locator("[name=category]").selectOption({ label: "Transportasi" });
  await click("Simpan");
  await page.waitForSelector(".tr .desc");
  await page.reload();
  await page.waitForSelector(".tr .desc");
  await click("Menu akun");
  await click("Keluar");
  await page.waitForSelector("[name=password]");
  console.log("UI OK");
} finally {
  await browser.close();
}
