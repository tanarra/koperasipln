"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/primitives";

type Tujuan = { id: number; nama: string; isDefault: boolean };
export default function TujuanSuratManager({ initial }: { initial: Tujuan[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Tujuan | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function send(method: string, data: Record<string, unknown>) {
    const response = await fetch("/api/tujuan-surat-penawaran", { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Permintaan gagal.");
    router.refresh();
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const values = new FormData(form);
    setBusy(true); setMessage("");
    try { await send(editing ? "PUT" : "POST", { id: editing?.id, nama: values.get("nama"), isDefault: editing?.isDefault ?? false }); setEditing(null); form.reset(); setMessage("Tujuan surat berhasil disimpan."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Gagal menyimpan tujuan."); }
    finally { setBusy(false); }
  }
  async function remove(item: Tujuan) {
    if (!window.confirm(`Hapus tujuan surat ${item.nama}?`)) return;
    setBusy(true); setMessage("");
    try { await send("DELETE", { id: item.id }); setMessage("Tujuan surat berhasil dihapus."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Gagal menghapus tujuan."); }
    finally { setBusy(false); }
  }
  return <section className="mb-8">
    <h2 className="mb-2 text-2xl font-bold">Tujuan Surat Penawaran</h2>
    <p className="mb-4">Kelola daftar alamat penerima untuk dipilih langsung pada surat penawaran.</p>
    <p role="status" className="mb-3">{message}</p>
    <div className="user-grid">
      <section className="ui-card p-6"><h3 className="mb-4 text-lg font-semibold">{editing ? "Ubah Tujuan" : "Tambah Tujuan"}</h3>
        <form key={editing?.id ?? "new"} onSubmit={save} className="auth-form"><fieldset disabled={busy} className="auth-form">
          <label>Nama tujuan<input name="nama" required maxLength={200} defaultValue={editing?.nama ?? ""} /></label>
          <Button type="submit">{busy ? "Menyimpan..." : "Simpan Tujuan"}</Button>
          {editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Batal</Button>}
        </fieldset></form>
      </section>
      <section className="ui-card overflow-x-auto"><table className="user-table"><caption className="sr-only">Daftar tujuan surat penawaran</caption>
        <thead><tr><th>Nama tujuan</th><th>Aksi</th></tr></thead>
        <tbody>{initial.length === 0 ? <tr><td colSpan={2}>Belum ada tujuan surat.</td></tr> : initial.map(item => <tr key={item.id}>
          <td>{item.nama}</td>
          <td className="flex gap-2"><Button variant="outline" disabled={busy} onClick={() => setEditing(item)}>Ubah</Button><Button variant="outline" disabled={busy} onClick={() => remove(item)}>Hapus</Button></td>
        </tr>)}</tbody>
      </table></section>
    </div>
  </section>;
}
