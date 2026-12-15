"use client";
import { useState } from "react";
import { Button, Card } from "@/app/components/ui/primitives";
import Letterhead from "@/app/components/letterhead";

export default function LetterheadSettings({ initial }: { initial: string | null }) {
  const [imageUrl, setImageUrl] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem("image") as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) { setMessage("Pilih gambar kop surat terlebih dahulu."); return; }
    setBusy(true); setMessage("");
    try {
      const form = new FormData(); form.set("image", file);
      const response = await fetch("/api/letterhead", { method: "PUT", body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setImageUrl(result.imageUrl); input.value = "";
      setMessage("Gambar kop surat berhasil disimpan.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Gagal menyimpan gambar."); }
    finally { setBusy(false); }
  }

  async function remove() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/letterhead", { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setImageUrl(null); setMessage("Gambar kop surat dihapus.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Gagal menghapus gambar."); }
    finally { setBusy(false); }
  }

  return <Card className="mb-8 p-6">
    <h2 className="mb-2 text-xl font-bold">Kop surat bergambar</h2>
    <p className="mb-4 text-sm text-gray-600">Unggah PNG, JPG, atau WebP maksimal 5 MB. Gambar ditampilkan proporsional selebar area cetak A4, dengan tinggi maksimal 35 mm.</p>
    <form onSubmit={save} className="grid max-w-xl gap-4">
      <label className="grid gap-2 text-sm font-medium">Pilih gambar kop surat
        <input name="image" type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} className="rounded-lg border p-2" />
      </label>
      <div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>{busy ? "Menyimpan..." : "Simpan gambar kop"}</Button>
        {imageUrl && <Button type="button" variant="outline" disabled={busy} onClick={remove}>Hapus gambar</Button>}</div>
    </form>
    <div className="mt-5 rounded-lg border bg-white p-3"><p className="mb-3 text-xs text-gray-500">Pratinjau kop surat</p><Letterhead imageUrl={imageUrl} /></div>
    <p role="status" className="mt-3 text-sm">{message}</p>
  </Card>;
}
