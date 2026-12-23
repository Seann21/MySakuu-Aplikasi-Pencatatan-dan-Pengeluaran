export const pad = (n) => String(n).padStart(2, "0");
export function iso(date = new Date()) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-");
}
export const today = iso(),
  current = today.slice(0, 7);
export function shift(month, n) {
  const [y, m] = month.split("-").map(Number);
  return iso(new Date(y, m - 1 + n, 1)).slice(0, 7);
}
export const dateLabel = (
  date,
  options = { day: "numeric", month: "short", year: "numeric" },
) => new Date(date + "T12:00:00").toLocaleDateString("id-ID", options);
export const monthLabel = (m) =>
  dateLabel(m + "-01", { month: "long", year: "numeric" });
export const money = (value) =>
  (value < 0 ? "−" : "") + "Rp\u00a0" + Math.abs(value).toLocaleString("id-ID");
export const kindLabel = { income: "Pemasukan", expense: "Pengeluaran" };
export const total = (rows) => rows.reduce((value, r) => value + r.amount, 0);
export const byDate = (a, b) => b.booked.localeCompare(a.booked) || b.id - a.id;
export function demoData() {
  const stored = localStorage.getItem("sakuu-example");
  if (stored) return JSON.parse(stored);
  const categories = [
    "Makanan",
    "Transportasi",
    "Belanja",
    "Hiburan",
    "Lainnya",
    "Gaji",
    "Freelance",
  ].map((name, i) => ({
    name,
    id: i + 1,
    icon: ["food", "car", "bag", "film", "dots", "work", "laptop"][i],
    budget: [2000000, 1200000, 1000000, 800000, 500000, 0, 0][i],
  }));
  const entries = [];
  function add(m, day, category, amount, note) {
    entries.push({
      id: entries.length + 1,
      booked:
        m +
        "-" +
        pad(Math.min(day, m === current ? Number(today.slice(-2)) : 28)),
      category,
      amount,
      kind: category > 5 ? "income" : "expense",
      note,
    });
  }
  [
    [6200, 3400],
    [7300, 4000],
    [6700, 3550],
    [7900, 4700],
    [6500, 3200],
    [8800, 4800],
    [7200, 3650],
    [10200, 5300],
    [8500, 4200],
    [11100, 5850],
    [9600, 5150],
    [12500, 4750],
  ].forEach(([income, expense], i) => {
    let m = shift(current, i - 11);
    add(m, 1, 6, income * 800, "Gaji bulanan");
    add(m, 2, 5, expense * 100, "Tagihan internet");
    add(m, 3, 1, expense * 350 - 45000, "Belanja bahan makanan");
    add(m, 4, 4, expense * 150, "Langganan & bioskop");
    add(m, 6, 2, expense * 200 - 28000, "Bensin dan tol");
    add(m, 9, 3, expense * 200, "Belanja bulanan");
    add(m, 13, 2, 28000, "Grab ke kantor");
    add(m, 17, 7, income * 200, "Proyek desain UI");
    add(m, 24, 1, 45000, "Makan siang");
  });
  return {
    user: { name: "Raka Pratama", email: "Akun demo" },
    categories,
    entries: entries.sort(byDate),
  };
}
export async function api(path, method = "GET", body) {
  let response;
  try {
    response = await fetch("/api/" + path, {
      method,
      headers: { "X-MySakuu": "1", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw Error("Periksa koneksi ke server.");
  }
  if (!response.ok) {
    const error = new Error(
      response.status === 401
        ? path === "login"
          ? "Email atau kata sandi salah."
          : "Sesi berakhir. Silakan masuk kembali."
        : response.status === 409
          ? "Email atau nama kategori sudah dipakai, atau kategori masih memiliki transaksi."
          : response.status >= 500
            ? "Server MySakuu belum tersedia."
            : "Periksa isian dan kategori yang dipilih.",
    );
    error.status = response.status;
    throw error;
  }
  if (method === "GET") return response.json();
}
export function exportCSV(rows, categories) {
  const quote = (value) =>
    '"' +
    String(value)
      .replace(/^(\s*[=+@-])/, "'$1")
      .replaceAll('"', '""') +
    '"';
  const lines = [
    ["Tanggal", "Tipe", "Kategori", "Jumlah (Rp)", "Catatan"],
    ...rows.map((r) => [
      r.booked,
      kindLabel[r.kind],
      categories.find((c) => c.id === r.category).name,
      r.amount,
      r.note,
    ]),
  ];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob(
      ["\uFEFF" + lines.map((line) => line.map(quote).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  link.download = "MySakuu-" + today + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
