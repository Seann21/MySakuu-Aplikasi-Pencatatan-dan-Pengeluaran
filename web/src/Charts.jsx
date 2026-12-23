import { useState } from "react";
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Eye,
  EyeOff,
  TrendingUp,
  TrendingDown,
  ChevronDown,
} from "lucide-react";
import { dateLabel, shift, money, kindLabel, total, monthLabel } from "./data";

export function Dunes() {
  return (
    <svg
      className="dunes"
      viewBox="0 0 400 180"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sand" x2="1" y2=".3">
          <stop stopColor="#b79970" stopOpacity="0" />
          <stop offset="1" stopColor="#dec29b" />
        </linearGradient>
      </defs>
      {Array.from({ length: 39 }, (_, i) => (
        <path
          key={i}
          d={`M 70 ${190 + i * 2} C 210 ${98 + i * 3} 241 ${233 - i * 3.8} 410 ${19 + i * 5}`}
          fill="none"
          stroke="url(#sand)"
          opacity=".55"
          strokeWidth=".85"
        />
      ))}
      {Array.from({ length: 22 }, (_, i) => (
        <path
          key={i}
          d={`M 129 ${198 + i * 2} Q 286 ${34 + i * 6} 415 ${135 + i * 3}`}
          fill="none"
          stroke="url(#sand)"
          strokeWidth=".75"
          opacity=".44"
        />
      ))}
    </svg>
  );
}

export function summary(data, m) {
  const rows = data.entries.filter((e) => e.booked.startsWith(m));
  function sum(kind) {
    return data.report
      ? Number(
          data.report.find(
            (a) =>
              a.kind === kind && a.yr == m.slice(0, 4) && a.mo == m.slice(5),
          )?.total || 0,
        )
      : total(rows.filter((e) => e.kind === kind));
  }
  const income = sum("income"),
    expense = sum("expense");
  return { m, rows, income, expense, balance: income - expense };
}
function Spark({ points, kind }) {
  const max = Math.max(...points, 1),
    min = Math.min(...points);
  const xy = points.map((v, i) => [
    i * 14,
    45 - (38 * (v - min)) / (max - min || 1),
  ]);
  const d = xy.reduce(
    (s, [x, y], i) =>
      i
        ? s + ` C ${x - 7} ${xy[i - 1][1]}, ${x - 7} ${y}, ${x} ${y}`
        : `M0 ${y}`,
    "",
  );
  return (
    <svg className={"spark " + kind} viewBox="0 0 154 60" aria-hidden="true">
      <defs>
        <linearGradient id={kind} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".24" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + " V60 H0 Z"} fill={"url(#" + kind + ")"} />
      <path d={d} stroke="currentColor" strokeWidth="2.3" fill="none" />
    </svg>
  );
}
export function Stats({ months }) {
  const [hidden, hide] = useState(false);
  return (
    <div className="stats grid gap-5 md:grid-cols-3">
      {[
        ["balance", "Total Saldo", Wallet],
        ["income", "Pemasukan", ArrowDownLeft],
        ["expense", "Pengeluaran", ArrowUpRight],
      ].map(([key, label, Icon], i) => {
        const value = months.at(-1)[key],
          previous = months.at(-2)[key];
        const diff = previous
          ? ((value - previous) / Math.abs(previous)) * 100
          : 0;
        const Trend = diff >= 0 ? TrendingUp : TrendingDown;
        return (
          <section key={key} className={"stat panel " + key}>
            {!i ? (
              <Dunes />
            ) : (
              <Spark kind={key} points={months.map((m) => m[key])} />
            )}
            <div className="flex items-center gap-3 relative">
              <span className="symbol">
                <Icon size={20} />
              </span>
              {label}
              {!i && (
                <button
                  aria-label="Tampilkan atau sembunyikan saldo"
                  onClick={() => hide(!hidden)}
                >
                  {hidden ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              )}
            </div>
            <strong
              className={String(Math.abs(value)).length > 10 ? "small" : ""}
            >
              {!i && hidden ? "••••••••" : money(value)}
            </strong>
            <div className="change">
              {!!previous && (
                <span className={diff < 0 === (i === 2) ? "good" : "bad"}>
                  <Trend size={15} />
                  {Math.abs(diff).toLocaleString("id-ID", {
                    maximumFractionDigits: 1,
                  })}
                  %
                </span>
              )}
              {previous ? "vs bulan lalu" : "Bulan terpilih"}
            </div>
          </section>
        );
      })}
    </div>
  );
}
function Bars({ months }) {
  const [range, setRange] = useState(6);
  const list = months.slice(-range);
  const max = Math.max(5, ...list.flatMap((a) => [a.income, a.expense]));
  const unit = 10 ** Math.floor(Math.log10(max / 5));
  const step =
    [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * unit * 5 >= max) * unit;
  const compact = (n) =>
    n >= 1e9
      ? n / 1e9 + " M"
      : n >= 1e6
        ? n / 1e6 + " jt"
        : n >= 1000
          ? n / 1000 + " rb"
          : n;
  return (
    <section className="panel bars">
      <div className="between">
        <h2>Arus Kas</h2>
        <label className="period">
          {range} bulan <ChevronDown size={15} />
          <select
            value={range}
            aria-label="Rentang arus kas"
            onChange={(e) => setRange(+e.target.value)}
          >
            {[3, 6, 12].map((n) => (
              <option key={n} value={n}>
                {n} bulan
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="legend">
        <span>
          <i />
          Pemasukan
        </span>
        <span>
          <i />
          Pengeluaran
        </span>
      </div>
      <div className="plot">
        {[5, 4, 3, 2, 1, 0].map((n) => (
          <div className="guide" key={n} style={{ bottom: n * 20 + "%" }}>
            <span>{String(compact(n * step)).replace(".", ",")}</span>
          </div>
        ))}
        {list.map((a) => (
          <div key={a.m} tabIndex={0} className="groupbar">
            {Object.keys(kindLabel).map((k) => (
              <div
                className="column"
                key={k}
                style={{ height: (a[k] / (step * 5)) * 100 + "%" }}
              />
            ))}
            <small>
              {dateLabel(a.m + "-01", { month: "short" }).slice(
                0,
                range === 12 ? 1 : 3,
              )}
            </small>
            <div className="tip">
              {monthLabel(a.m)}
              <br />
              Masuk {money(a.income)}
              <br />
              Keluar {money(a.expense)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
const palette = [
  "#423329",
  "#bb936b",
  "#8e9883",
  "#dbb69c",
  "#dfd4c1",
  "#af7163",
];
function Donut({ spent, expense }) {
  const [active, set] = useState(-1);
  let offset = 0;
  const parts = spent.filter((c) => c.used).sort((a, b) => b.used - a.used);
  if (parts.length > 5)
    parts.splice(4, Infinity, {
      name: "Kategori lain",
      used: parts.slice(4).reduce((s, c) => s + c.used, 0),
    });
  return (
    <section className="panel donut">
      <h2>Pengeluaran per Kategori</h2>
      {!expense ? (
        <div className="empty">Belum ada pengeluaran bulan ini.</div>
      ) : (
        <div className="ringrow">
          <div className="expense-ring">
            <svg viewBox="0 0 120 120">
              {parts.map(({ used }, i) => {
                const pct = (used / expense) * 100,
                  gap = parts.length === 1 ? 0 : Math.min(0.55, pct * 0.2);
                const start = offset;
                offset += pct;
                return (
                  <circle
                    key={i}
                    cx="60"
                    cy="60"
                    r="50"
                    pathLength="100"
                    stroke={palette[i]}
                    strokeWidth={i === active ? 19 : 16}
                    fill="none"
                    strokeDasharray={`${pct - gap} ${100 - pct + gap}`}
                    strokeDashoffset={-start}
                    onMouseEnter={() => set(i)}
                    onMouseLeave={() => set(-1)}
                  />
                );
              })}
            </svg>
            <div>
              <span>{parts[active]?.name || "Total"}</span>
              <b>{money(parts[active]?.used || expense)}</b>
            </div>
          </div>
          <div className="parts">
            {parts.map((c, i) => (
              <button
                key={i}
                onMouseEnter={() => set(i)}
                onMouseLeave={() => set(-1)}
                onFocus={() => set(i)}
                onBlur={() => set(-1)}
                onClick={() => set(active === i ? -1 : i)}
              >
                <i style={{ background: palette[i] }} />
                <span className="truncate">{c.name}</span>
                <b>{+((c.used * 100) / expense).toFixed(1)}%</b>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
export function Charts({ months, spent }) {
  return (
    <div className="charts grid gap-5">
      <Bars months={months} />
      <Donut
        key={months.at(-1).m}
        spent={spent}
        expense={months.at(-1).expense}
      />
    </div>
  );
}
