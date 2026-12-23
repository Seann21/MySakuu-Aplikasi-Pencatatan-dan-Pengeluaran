import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Shapes,
  ChartNoAxesCombined,
  WalletMinimal,
  Bell,
  ChevronDown,
  CalendarDays,
  Plus,
  ArrowRight,
  Pencil,
  Trash2,
  Download,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";
import {
  api,
  byDate,
  today,
  current,
  shift,
  monthLabel,
  dateLabel,
  kindLabel,
  money,
  demoData,
  exportCSV,
  total,
} from "./data";
import { Stats, Charts, summary } from "./Charts";
import { Auth, Brand, Editor, SymbolIcon } from "./Forms";

const pages = ["Dashboard", "Transaksi", "Kategori", "Anggaran", "Laporan"];
const nav = [
  LayoutDashboard,
  ArrowLeftRight,
  Shapes,
  WalletMinimal,
  ChartNoAxesCombined,
];
function Header({ page, go, user, alerts, logout }) {
  const [menu, set] = useState("");
  useEffect(() => {
    const close = (e) => {
      if (
        e.key === "Escape" ||
        (e.type === "pointerdown" && !e.target.closest(".tools"))
      )
        set("");
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  return (
    <header>
      <div className="wrap between">
        <Brand />
        <nav>
          {nav.map((Icon, i) => (
            <button
              key={i}
              className={page === i ? "selected" : ""}
              onClick={() => go(i)}
            >
              <Icon size={17} />
              {pages[i]}
            </button>
          ))}
        </nav>
        <div className="tools">
          <button
            aria-label="Notifikasi"
            onClick={() => set(menu === "bell" ? "" : "bell")}
          >
            <Bell size={20} />
          </button>
          <button
            className="profile"
            aria-label="Menu akun"
            onClick={() => set(menu === "user" ? "" : "user")}
          >
            <span>
              {user.name
                .split(/\s+/)
                .slice(0, 2)
                .map((n) => n[0])
                .join("")
                .toUpperCase()}
            </span>
            {user.email === "Akun demo" && <small>Akun demo</small>}
            <ChevronDown size={16} />
          </button>
          {menu && (
            <div className="panel pop stack">
              {menu === "user" ? (
                <>
                  <div>
                    <b>{user.name}</b>
                    <p>{user.email}</p>
                  </div>
                  {user.email === "Akun demo" ? (
                    <>
                      <p>Data contoh hanya disimpan di browser ini.</p>
                      <button
                        className="primary"
                        onClick={() => logout("login")}
                      >
                        Masuk
                      </button>
                      <button onClick={() => logout("register")}>Daftar</button>
                    </>
                  ) : (
                    <button onClick={() => logout("login")}>
                      <LogOut size={17} />
                      Keluar
                    </button>
                  )}
                </>
              ) : (
                <>
                  <b>Notifikasi</b>
                  {alerts.length ? (
                    alerts.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => {
                          go(3);
                          set("");
                        }}
                      >
                        {c.name} melebihi anggaran sebesar{" "}
                        {money(c.used - c.budget)}
                      </button>
                    ))
                  ) : (
                    <p>Tidak ada peringatan anggaran.</p>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function Actions({ row, table, open }) {
  return (
    <div className="flex gap-3">
      <button aria-label="Edit" onClick={() => open({ table, row })}>
        <Pencil size={16} />
      </button>
      <button
        aria-label="Hapus"
        onClick={() => open({ table, row, remove: true })}
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
function Transactions({ entries, categories, recent, open, go }) {
  const [filters, set] = useState({}),
    [index, jump] = useState(0);
  function bind(k) {
    return {
      value: filters[k] || "",
      onChange: (e) => {
        set({ ...filters, [k]: e.target.value });
        jump(0);
      },
    };
  }
  const { query, kind, category, start, end } = filters;
  const rows = entries.filter(
    (r) =>
      (!query || r.note.toLowerCase().includes(query.toLowerCase())) &&
      (!kind || kind === r.kind) &&
      (!category || category == r.category) &&
      (!start || r.booked >= start) &&
      (!end || r.booked <= end),
  );
  const last = Math.max(0, Math.ceil(rows.length / 10) - 1),
    p = Math.min(index, last);
  return (
    <section className="panel transactions">
      <div className="between">
        <h2>{recent ? "Transaksi Terbaru" : "Riwayat Transaksi"}</h2>
        {recent ? (
          <button onClick={() => go(1)}>
            Lihat Semua <ArrowRight size={16} />
          </button>
        ) : (
          <button
            disabled={!rows.length}
            onClick={() => exportCSV(rows, categories)}
          >
            <Download size={17} />
            Ekspor CSV
          </button>
        )}
      </div>
      {!recent && (
        <div className="filters">
          <label>
            Catatan
            <input placeholder="Cari catatan" {...bind("query")} />
          </label>
          <label>
            Tipe
            <select {...bind("kind")}>
              <option value="">Semua tipe</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </label>
          <label>
            Kategori
            <select {...bind("category")}>
              <option value="">Semua kategori</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Dari
            <input type="date" {...bind("start")} max={end || today} />
          </label>
          <label>
            Sampai
            <input type="date" {...bind("end")} min={start} max={today} />
          </label>
          <button
            onClick={() => {
              set({});
              jump(0);
            }}
          >
            Reset
          </button>
        </div>
      )}
      <div className="tablehead tr">
        <span>Transaksi</span>
        <span>Kategori</span>
        <span>Tanggal</span>
        <span>Tipe</span>
        <span>Jumlah</span>
        <span />
      </div>
      {rows.slice(p * 10, p * 10 + (recent ? 5 : 10)).map((r) => {
        const c = categories.find((c) => c.id === r.category);
        return (
          <div className="tr" key={r.id}>
            <button
              className="desc"
              onClick={() => open({ table: "entries", row: r })}
            >
              <SymbolIcon icon={c.icon} />
              <span className="truncate">{r.note || c.name}</span>
            </button>
            <span className="cat truncate">{c.name}</span>
            <span className="date">{dateLabel(r.booked)}</span>
            <span className={"tag " + r.kind}>{kindLabel[r.kind]}</span>
            <b className={r.kind}>
              {r.kind === "income" ? "+" : "−"}
              {money(r.amount)}
            </b>
            <Actions row={r} table="entries" open={open} />
          </div>
        );
      })}
      {!rows.length && (
        <div className="empty">Tidak ada transaksi untuk ditampilkan.</div>
      )}
      {!recent && (
        <div className="between mt-5">
          <p>{rows.length} transaksi</p>
          <div className="flex items-center gap-4">
            <button
              disabled={!p}
              aria-label="Sebelumnya"
              onClick={() => jump(p - 1)}
            >
              <ChevronLeft />
            </button>
            {p + 1} / {last + 1}
            <button
              disabled={p === last}
              aria-label="Berikutnya"
              onClick={() => jump(p + 1)}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
function App() {
  const [mode, setMode] = useState(
    localStorage.getItem("sakuu-mode") || "demo",
  );
  const [data, setData] = useState(demoData),
    [page, change] = useState(0),
    [month, select] = useState(current),
    [modal, open] = useState(null),
    [toast, say] = useState("");
  function go(i) {
    change(i);
    window.scrollTo(0, 0);
  }
  function switchMode(m) {
    localStorage.setItem("sakuu-mode", m);
    setMode(m);
    setData(demoData());
    select(current);
    go(0);
    open(null);
  }
  async function enter() {
    const account = await api("data");
    switchMode("account");
    setData(account);
  }
  useEffect(() => {
    if (mode === "account") enter().catch(() => switchMode("login"));
    function syncAccount(event) {
      if (event.key === "sakuu-mode") window.location.reload();
    }
    window.addEventListener("storage", syncAccount);
    return () => window.removeEventListener("storage", syncAccount);
  }, []);
  useEffect(() => {
    if (toast) {
      const id = setTimeout(() => say(""), 3200);
      return () => clearTimeout(id);
    }
  }, [toast]);
  async function logout(m) {
    try {
      if (mode === "account") await api("logout", "POST");
      switchMode(m);
    } catch (err) {
      if (err.status === 401) switchMode(m);
      else say(err.message);
    }
  }
  if (mode === "login" || mode === "register")
    return (
      <Auth
        key={mode}
        register={mode === "register"}
        setMode={switchMode}
        enter={enter}
      />
    );
  if (mode === "account" && data.user.email === "Akun demo")
    return <div className="auth">Memuat akun…</div>;
  const months = Array.from({ length: 12 }, (_, i) =>
    summary(data, shift(month, i - 11)),
  );
  const period = months.at(-1);
  const spent = data.categories.map((c) => ({
    ...c,
    used: total(
      period.rows.filter((e) => e.kind === "expense" && e.category === c.id),
    ),
  }));
  const alerts = spent.filter((c) => c.budget && c.used > c.budget);
  async function save(table, id, method, body) {
    let next;
    if (mode === "demo") {
      if (table === "categories") {
        if (method === "DELETE" && data.entries.some((r) => r.category === id))
          throw Error("Pindahkan transaksi ke kategori lain terlebih dahulu.");
        if (
          body &&
          data.categories.some(
            (c) =>
              c.id !== id && c.name.toLowerCase() === body.name.toLowerCase(),
          )
        )
          throw Error("Kategori sudah ada.");
      }
      const items = [...data[table]];
      if (!id) items.push({ ...body, id: Date.now() });
      else {
        const i = items.findIndex((v) => v.id === id);
        if (method === "DELETE") items.splice(i, 1);
        else items[i] = { id, ...body };
      }
      next = {
        ...data,
        [table]: table === "entries" ? items.sort(byDate) : items,
      };
      localStorage.setItem("sakuu-example", JSON.stringify(next));
    } else {
      try {
        await api(table + (id ? "/" + id : ""), method, body);
        next = await api("data");
      } catch (err) {
        if (err.status === 401) switchMode("login");
        throw err;
      }
    }
    setData(next);
    if (body?.booked) select(body.booked.slice(0, 7));
    open(modal.next ? { table: "entries" } : null);
    say(method === "DELETE" ? "Data dihapus" : "Perubahan disimpan");
  }
  const cat = page === 2 || page === 3;
  return (
    <>
      <Header {...{ page, go, user: data.user, alerts, logout }} />
      <main className="wrap stack" key={page}>
        <div className="between heading">
          <h1>{pages[page]}</h1>
          <div className="flex gap-3">
            {page !== 1 && page !== 2 && (
              <label className="period month">
                <CalendarDays size={17} />
                {monthLabel(month)}
                <ChevronDown size={16} />
                <input
                  aria-label="Bulan"
                  type="month"
                  max={current}
                  min="1000-01"
                  value={month}
                  onClick={(e) => e.target.showPicker?.()}
                  onChange={(e) => {
                    if (e.target.value && e.target.validity.valid)
                      select(e.target.value);
                  }}
                />
              </label>
            )}
            <button
              className="primary"
              onClick={() => open({ table: cat ? "categories" : "entries" })}
            >
              <Plus size={19} />
              Tambah {cat ? "Kategori" : "Transaksi"}
            </button>
          </div>
        </div>
        {alerts.length > 0 && [0, 3, 4].includes(page) && (
          <button className="warning" onClick={() => go(3)}>
            Anggaran terlampaui untuk {alerts.map((c) => c.name).join(", ")}
          </button>
        )}
        {(page === 0 || page === 4) && (
          <>
            <Stats months={months} />
            <Charts {...{ months, spent }} />
          </>
        )}
        {(page === 0 || page === 1) && (
          <Transactions
            entries={page ? data.entries : period.rows}
            recent={!page}
            categories={data.categories}
            {...{ go, open }}
          />
        )}
        {cat && (
          <div className="grid md:grid-cols-2 gap-5">
            {spent.map((c) => (
              <section key={c.id} className="panel stack">
                <div className="between gap-4">
                  <h2 className="flex items-center gap-3 min-w-0">
                    <SymbolIcon icon={c.icon} />
                    <span className="truncate">{c.name}</span>
                  </h2>
                  <Actions row={c} open={open} table="categories" />
                </div>
                {page === 3 && (
                  <>
                    <div>
                      {money(c.used)} dari{" "}
                      {c.budget ? money(c.budget) : "anggaran tanpa batas"}
                    </div>
                    <progress
                      className={c.budget && c.used > c.budget ? "over" : ""}
                      max={c.budget || 1}
                      value={c.budget ? c.used : 0}
                    />
                  </>
                )}
                <button
                  className="period"
                  onClick={() => open({ table: "categories", row: c })}
                >
                  {c.budget
                    ? "Anggaran " + money(c.budget) + " / bulan"
                    : "Atur anggaran"}
                </button>
              </section>
            ))}
            {!spent.length && (
              <p>Buat kategori untuk mengatur anggaran bulanan.</p>
            )}
          </div>
        )}
        {page === 4 && (
          <section className="panel stack">
            <h2>Ringkasan Bulanan</h2>
            {months
              .slice()
              .reverse()
              .map((m) => (
                <button
                  key={m.m}
                  className="report"
                  onClick={() => select(m.m)}
                >
                  <b>{monthLabel(m.m)}</b>
                  <span>Pemasukan {money(m.income)}</span>
                  <span>Pengeluaran {money(m.expense)}</span>
                  <b>Saldo {money(m.balance)}</b>
                </button>
              ))}
          </section>
        )}
        {mode === "demo" && (
          <footer>
            Mode demo · Data contoh tersimpan di browser{" "}
            <button onClick={() => switchMode("login")}>Masuk</button>
            <button onClick={() => switchMode("register")}>Daftar</button>
          </footer>
        )}
      </main>
      {modal && (
        <Editor
          key={modal.table}
          categories={data.categories}
          {...{ modal, open, save }}
          close={() => open(null)}
        />
      )}
      {toast && <div role="status">{toast}</div>}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
