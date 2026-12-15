"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

type ContractItem = {
  id: string;
  nama_item: string;
  spesifikasi_item: string;
  jumlah: number;
  jenis_item: string;
  harga_negosiasi: string;
};

type ContractData = {
  status: string;
  kontrak: {
    nomor_kontrak: string;
    tanggal_kontrak: string;
    tanggal_penagihan: string;
    dokumen_nama_file: string | null;
    items: ContractItem[];
  } | null;
  items: ContractItem[];
};

function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(value);
}

export default function KontrakPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [data, setData] = useState<ContractData | null>(null);
  const [nomorKontrak, setNomorKontrak] = useState("");
  const [tanggalKontrak, setTanggalKontrak] = useState("");
  const [tanggalPenagihan, setTanggalPenagihan] = useState("");
  const [items, setItems] = useState<ContractItem[]>([]);
  const [dokumen, setDokumen] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    try {
      setError("");
      const response = await fetch(`/api/permintaan/${id}/kontrak`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal mengambil data kontrak.");

      const detail: ContractData = result.data;
      setData(detail);
      setNomorKontrak(detail.kontrak?.nomor_kontrak ?? "");
      setTanggalKontrak(detail.kontrak?.tanggal_kontrak ?? "");
      setTanggalPenagihan(detail.kontrak?.tanggal_penagihan ?? "");
      setItems(detail.kontrak?.items ?? detail.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengambil data kontrak.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { void loadData(); }, [loadData]);

  const canEdit = data !== null && ["Surat Terkirim", "Penawaran Dikirim", "Kontrak Dibuat"].includes(data.status);
  const totalKontrak = items.reduce((total, item) => total + Number(item.harga_negosiasi || 0) * item.jumlah, 0);

  function ubahHarga(itemId: string, value: string) {
    setItems((current) => current.map((item) => item.id === itemId ? { ...item, harga_negosiasi: value } : item));
  }

  async function simpanKontrak(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!data || !canEdit) return;

    if (items.some((item) => !item.harga_negosiasi || Number(item.harga_negosiasi) <= 0)) {
      setError("Isi harga hasil negosiasi yang lebih dari nol untuk setiap item.");
      return;
    }

    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const form = new FormData();
      form.set("nomor_kontrak", nomorKontrak);
      form.set("tanggal_kontrak", tanggalKontrak);
      form.set("tanggal_penagihan", tanggalPenagihan);
      form.set("items", JSON.stringify(items.map((item) => ({ id: item.id, harga_negosiasi: item.harga_negosiasi }))));
      if (dokumen) form.set("dokumen", dokumen);

      const response = await fetch(`/api/permintaan/${id}/kontrak`, { method: "PUT", body: form });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "Gagal menyimpan kontrak.");

      setDokumen(null);
      setSuccess(result.message || "Data kontrak berhasil disimpan.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menyimpan kontrak.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <main className="p-8 text-center">Memuat data kontrak...</main>;
  if (!data) return <main className="mx-auto max-w-4xl p-6"><p className="text-red-600">{error || "Data kontrak tidak ditemukan."}</p></main>;

  return (
    <main className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Tahap Kontrak</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Kontrak Pengadaan</h1>
          <p className="mt-1 text-sm text-slate-500">Masukkan detail kontrak dan harga item hasil negosiasi.</p>
        </div>
        <Link href="/monitoring" className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50">Kembali ke Monitoring</Link>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
      {success && <div role="status" className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">{success}</div>}

      {!canEdit && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">Kontrak sudah dikunci karena proses pengadaan telah disetujui atau berlanjut.</div>}
      {data.status === "Kontrak Dibuat" && <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">Kontrak tersimpan. Kembali ke Monitoring untuk memulai proses penagihan.</div>}

      <form onSubmit={simpanKontrak} className="space-y-6">
        <section className="rounded-xl border bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-semibold text-slate-900">Informasi Kontrak</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 text-sm font-medium">Nomor Kontrak *
              <input required disabled={!canEdit} value={nomorKontrak} onChange={(e) => setNomorKontrak(e.target.value)} className="rounded-lg border px-3 py-2 disabled:bg-slate-100" />
            </label>
            <label className="grid gap-2 text-sm font-medium">Tanggal Kontrak *
              <input required type="date" disabled={!canEdit} value={tanggalKontrak} onChange={(e) => setTanggalKontrak(e.target.value)} className="rounded-lg border px-3 py-2 disabled:bg-slate-100" />
            </label>
            <label className="grid gap-2 text-sm font-medium">Tanggal Penagihan *
              <input required type="date" disabled={!canEdit} value={tanggalPenagihan} onChange={(e) => setTanggalPenagihan(e.target.value)} className="rounded-lg border px-3 py-2 disabled:bg-slate-100" />
            </label>
          </div>
          <label className="mt-4 grid max-w-xl gap-2 text-sm font-medium">Dokumen Kontrak <span className="font-normal text-slate-500">Opsional, maksimal 20 MB.</span>
            <input type="file" disabled={!canEdit} onChange={(e) => setDokumen(e.target.files?.[0] ?? null)} className="rounded-lg border px-3 py-2 text-sm disabled:bg-slate-100" />
          </label>
          {data.kontrak?.dokumen_nama_file && <div className="mt-3 text-sm"><p>Dokumen tersimpan: <a className="font-medium text-blue-700 underline" href={`/api/permintaan/${id}/kontrak/dokumen`}>{data.kontrak.dokumen_nama_file}</a></p><p className="print:hidden mt-1 text-xs text-gray-500">Saat mencetak PDF ini dari browser, matikan Headers and footers di More settings untuk menghilangkan URL, tanggal, jam, dan nomor halaman browser.</p></div>}
        </section>

        <section className="rounded-xl border bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div><h2 className="font-semibold text-slate-900">Harga Hasil Negosiasi</h2><p className="mt-1 text-sm text-slate-500">Harga ini disimpan terpisah dari harga referensi dan surat penawaran.</p></div>
            <p className="text-sm font-semibold">Total: {formatRupiah(totalKontrak)}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600"><tr><th className="p-3">Item</th><th className="p-3">Jumlah</th><th className="p-3">Harga Negosiasi Satuan *</th></tr></thead>
              <tbody className="divide-y">
                {items.map((item) => <tr key={item.id}>
                  <td className="p-3"><p className="font-medium">{item.nama_item}</p>{item.spesifikasi_item && <p className="mt-1 text-xs text-slate-500">{item.spesifikasi_item}</p>}</td>
                  <td className="p-3">{item.jumlah} {item.jenis_item === "Jasa" ? "jasa" : "unit"}</td>
                  <td className="p-3"><input type="number" min="0.01" step="0.01" required disabled={!canEdit} value={item.harga_negosiasi} onChange={(e) => ubahHarga(item.id, e.target.value)} className="w-full max-w-xs rounded-lg border px-3 py-2 disabled:bg-slate-100" /></td>
                </tr>)}
                {items.length === 0 && <tr><td colSpan={3} className="p-5 text-center text-slate-500">Tidak ada item permintaan.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>

        {canEdit && <div className="flex justify-end"><button type="submit" disabled={saving} className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">{saving ? "Menyimpan..." : "Simpan Kontrak"}</button></div>}
      </form>
    </main>
  );
}
