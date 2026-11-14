"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/primitives";

type Division = { id: string; nama_unit: string; penanggung_jawab: string | null };

export default function DivisionManager({ units, canManage }: { units: Division[]; canManage: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Division | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/units", {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing?.id, nama_unit: data.get("nama_unit"), penanggung_jawab: data.get("penanggung_jawab") }),
      });
      const result = await response.json();
      if (!response.ok) { setMessage(result.message || result.error || "Divisi gagal disimpan."); return; }
      setEditing(null); form.reset(); setMessage("Divisi berhasil disimpan."); router.refresh();
    } catch { setMessage("Gagal menyimpan divisi. Silakan coba lagi."); }
    finally { setBusy(false); }
  }

  async function remove(unit: Division) {
    if (!window.confirm(`Hapus divisi ${unit.nama_unit}?`)) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/units", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: unit.id }) });
      const result = await response.json();
      if (!response.ok) { setMessage(result.message || result.error || "Divisi gagal dihapus."); return; }
      if (editing?.id === unit.id) setEditing(null);
      setMessage("Divisi berhasil dihapus."); router.refresh();
    } catch { setMessage("Gagal menghapus divisi. Silakan coba lagi."); }
    finally { setBusy(false); }
  }

  return <>
    <p role="status" className="mb-4">{message}</p>
    <div className={canManage ? "user-grid" : ""}>
      {canManage && <section className="ui-card p-6">
        <h2 className="text-lg font-semibold mb-4">{editing ? "Ubah Divisi" : "Tambah Divisi"}</h2>
        <form key={editing?.id ?? "new"} onSubmit={save} className="auth-form">
          <fieldset disabled={busy} className="auth-form">
            <label>Nama Divisi<input name="nama_unit" defaultValue={editing?.nama_unit ?? ""} required maxLength={150} /></label>
            <label>Penanggung Jawab<input name="penanggung_jawab" defaultValue={editing?.penanggung_jawab ?? ""} required maxLength={150} /></label>
            <Button type="submit">{busy ? "Memproses..." : "Simpan Divisi"}</Button>
            {editing && <Button type="button" variant="outline" onClick={() => { setEditing(null); setMessage(""); }}>Batal</Button>}
          </fieldset>
        </form>
      </section>}
      <section className="ui-card overflow-x-auto">
        <table className="user-table"><caption className="sr-only">Daftar divisi dan penanggung jawab</caption>
          <thead><tr><th scope="col">Nama Divisi</th><th scope="col">Penanggung Jawab</th>{canManage && <th scope="col">Aksi</th>}</tr></thead>
          <tbody>{units.length === 0 ? <tr><td colSpan={canManage ? 3 : 2}>Belum ada divisi.</td></tr> : units.map(unit => <tr key={unit.id}>
            <td>{unit.nama_unit}</td><td>{unit.penanggung_jawab || "Belum diisi"}</td>
            {canManage && <td><div className="flex gap-2">
              <Button variant="outline" disabled={busy} onClick={() => { setEditing(unit); setMessage(""); }}>Ubah</Button>
              <Button variant="destructive" disabled={busy} onClick={() => remove(unit)}>Hapus</Button>
            </div></td>}
          </tr>)}</tbody>
        </table>
      </section>
    </div>
  </>;
}
