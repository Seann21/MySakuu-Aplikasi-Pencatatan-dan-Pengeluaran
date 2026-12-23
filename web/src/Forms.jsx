import { useState, useRef, useEffect } from "react";
import {
  Utensils,
  CarFront,
  ShoppingBag,
  Clapperboard,
  Ellipsis,
  BriefcaseBusiness,
  Laptop,
  HeartPulse,
  House,
  GraduationCap,
  Plane,
  Coffee,
  X,
  Wallet,
} from "lucide-react";
import { today, kindLabel, api } from "./data";
export const icons = {
  food: Utensils,
  car: CarFront,
  bag: ShoppingBag,
  film: Clapperboard,
  dots: Ellipsis,
  work: BriefcaseBusiness,
  laptop: Laptop,
  health: HeartPulse,
  home: House,
  school: GraduationCap,
  travel: Plane,
  coffee: Coffee,
};
export function SymbolIcon({ icon }) {
  const Icon = Object.hasOwn(icons, icon) ? icons[icon] : Ellipsis;
  return (
    <span className={"symbol " + icon}>
      <Icon size={18} />
    </span>
  );
}
export function Brand() {
  return (
    <div className="brand">
      <span>
        <Wallet size={23} strokeWidth={2.1} />
      </span>
      MySakuu
    </div>
  );
}
export function Auth({ register, setMode, enter }) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api(
        register ? "register" : "login",
        "POST",
        Object.fromEntries(new FormData(e.target)),
      );
      await enter();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth">
      <form className="panel stack" onSubmit={submit}>
        <Brand />
        <h1>{register ? "Buat akun" : "Masuk ke MySakuu"}</h1>
        {register && (
          <label>
            Nama lengkap
            <input
              required
              name="name"
              autoComplete="name"
              maxLength={60}
              pattern=".*\S.*"
            />
          </label>
        )}
        <label>
          Email
          <input
            required
            name="email"
            type="email"
            autoComplete="email"
            maxLength={180}
          />
        </label>
        <label>
          Kata sandi
          <input
            required
            name="password"
            type="password"
            minLength={8}
            maxLength={72}
            placeholder="Minimal 8 karakter"
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {register ? "Daftar" : "Masuk"}
        </button>
        <button
          type="button"
          onClick={() => setMode(register ? "login" : "register")}
        >
          {register ? "Sudah punya akun? Masuk" : "Belum punya akun? Daftar"}
        </button>
        <button type="button" className="muted" onClick={() => setMode("demo")}>
          Coba akun demo
        </button>
      </form>
    </div>
  );
}

export function Editor({ modal, close, save, categories, open }) {
  const { table, row = {}, remove } = modal,
    category = table === "categories";
  const [error, fail] = useState(""),
    [busy, setBusy] = useState(false),
    [kind, setKind] = useState(row.kind || "expense"),
    [icon, setIcon] = useState(row.icon || "food");
  const dialog = useRef();
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(e.target));
    const body = category
      ? { ...values, name: values.name?.trim(), icon, budget: +values.budget }
      : { ...values, kind, category: +values.category, amount: +values.amount };
    if (!remove && category && !body.name) return fail("Isi nama kategori.");
    setBusy(true);
    try {
      await save(
        table,
        row.id,
        remove ? "DELETE" : row.id ? "PUT" : "POST",
        remove ? undefined : body,
      );
    } catch (err) {
      fail(err.message);
      setBusy(false);
    }
  }
  const title =
    (remove ? "Hapus" : row.id ? "Edit" : "Tambah") +
    (category ? " Kategori" : " Transaksi");
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      aria-label={title}
    >
      <form className="stack" onSubmit={submit}>
        <div className="between">
          <h2>{title}</h2>
          <button type="button" aria-label="Tutup" onClick={close}>
            <X size={21} />
          </button>
        </div>
        {remove ? (
          <p>
            Hapus {row.name || row.note || "transaksi ini"}? Data yang dihapus
            tidak bisa dipulihkan.
          </p>
        ) : category ? (
          <>
            <label>
              Nama kategori
              <input
                required
                name="name"
                defaultValue={row.name}
                maxLength={45}
                placeholder="Misalnya, Makanan"
              />
            </label>
            <div>
              Ikon
              <div className="grid grid-cols-6 gap-2 mt-2">
                {Object.entries(icons).map(([key, Icon]) => (
                  <button
                    type="button"
                    key={key}
                    aria-pressed={icon === key}
                    aria-label={key}
                    className="ico"
                    onClick={() => setIcon(key)}
                  >
                    <Icon size={19} />
                  </button>
                ))}
              </div>
            </div>
            <label>
              Anggaran bulanan (Rp)
              <input
                type="number"
                name="budget"
                min="0"
                max="9999999999999"
                defaultValue={row.budget || ""}
                placeholder="Kosongkan jika tanpa batas"
              />
            </label>
          </>
        ) : !categories.length ? (
          <>
            <p>Buat kategori pertama untuk mencatat transaksi.</p>
            <button
              type="button"
              className="primary"
              onClick={() => open({ table: "categories", next: true })}
            >
              Buat Kategori
            </button>
          </>
        ) : (
          <>
            <div className="segments">
              {["expense", "income"].map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={kind === k}
                  onClick={() => setKind(k)}
                >
                  {kindLabel[k]}
                </button>
              ))}
            </div>
            <label>
              Jumlah (Rp)
              <input
                required
                name="amount"
                type="number"
                min="1"
                max="9999999999999"
                defaultValue={row.amount}
                placeholder="0"
              />
            </label>
            <label>
              Kategori
              <select
                name="category"
                required
                defaultValue={row.category || ""}
              >
                <option value="" disabled>
                  Pilih kategori
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Tanggal
              <input
                type="date"
                name="booked"
                min="1000-01-01"
                max={today}
                required
                defaultValue={row.booked || today}
              />
            </label>
            <label>
              Catatan
              <input
                name="note"
                maxLength={200}
                defaultValue={row.note}
                placeholder="Opsional"
              />
            </label>
          </>
        )}
        {error && <p role="alert">{error}</p>}
        {(category || categories.length > 0) && (
          <button
            disabled={busy}
            className={"primary " + (remove ? "danger" : "")}
          >
            {remove ? "Hapus" : "Simpan"}
          </button>
        )}
      </form>
    </dialog>
  );
}
