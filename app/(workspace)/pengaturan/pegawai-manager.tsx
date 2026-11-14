"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui/primitives";

type Pegawai = { id: number; nip: string; nama: string; jabatan: string; penanda_tangan: boolean };
export default function PegawaiManager({ pegawai }: { pegawai: Pegawai[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Pegawai | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  async function persist(data: Omit<Pegawai, "id"> & { id?: number }) {
    const response = await fetch("/api/pegawai", { method: data.id ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Pegawai gagal disimpan.");
    router.refresh();
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true); setMessage("");
    try {
      await persist({ id: editing?.id, nip: String(values.get("nip")), nama: String(values.get("nama")), jabatan: String(values.get("jabatan")), penanda_tangan: values.get("penanda_tangan") === "on" });
      setEditing(null); form.reset(); setMessage("Pegawai berhasil disimpan.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Gagal menyimpan pegawai."); }
    finally { setBusy(false); }
  }
  async function select(person: Pegawai, checked: boolean) {
    setBusy(true); setMessage("");
    try { await persist({ ...person, penanda_tangan: checked }); setEditing(null); setMessage("Pejabat penanda tangan berhasil diperbarui."); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Gagal memperbarui pejabat."); }
    finally { setBusy(false); }
  }
  return <>
    <p role="status" className="mb-4">{message}</p>
    <div className="user-grid">
      <section className="ui-card p-6">
        <h2 className="mb-4 text-lg font-semibold">{editing ? "Ubah Pegawai" : "Tambah Pegawai"}</h2>
        <form key={editing?.id ?? "new"} onSubmit={save} className="auth-form">
          <fieldset disabled={busy} className="auth-form">
            <label>NIP<input name="nip" required maxLength={50} defaultValue={editing?.nip ?? ""} /></label>
            <label>Nama<input name="nama" required maxLength={150} defaultValue={editing?.nama ?? ""} /></label>
            <label>Jabatan<input name="jabatan" required maxLength={150} defaultValue={editing?.jabatan ?? ""} /></label>
            <label className="flex items-center gap-2"><input type="checkbox" name="penanda_tangan" defaultChecked={editing?.penanda_tangan ?? false} />Pejabat penanda tangan</label>
            <Button type="submit">{busy ? "Menyimpan..." : "Simpan Pegawai"}</Button>
            {editing && <Button type="button" variant="outline" onClick={() => setEditing(null)}>Batal</Button>}
          </fieldset>
        </form>
      </section>
      <section className="ui-card overflow-x-auto">
        <table className="user-table">
          <caption className="sr-only">Daftar pegawai dan pejabat penanda tangan</caption>
          <thead><tr><th>NIP</th><th>Nama</th><th>Jabatan</th><th>Penanda Tangan</th><th>Aksi</th></tr></thead>
          <tbody>{pegawai.length === 0 ? <tr><td colSpan={5}>Belum ada pegawai.</td></tr> : pegawai.map(person => <tr key={person.id}>
            <td>{person.nip}</td><td>{person.nama}</td><td>{person.jabatan}</td>
            <td><input type="checkbox" aria-label={`Pejabat penanda tangan ${person.nama}`} checked={person.penanda_tangan} disabled={busy} onChange={event => select(person, event.target.checked)} /></td>
            <td><Button variant="outline" disabled={busy} onClick={() => setEditing(person)}>Ubah</Button></td>
          </tr>)}</tbody>
        </table>
      </section>
    </div>
  </>;
}
