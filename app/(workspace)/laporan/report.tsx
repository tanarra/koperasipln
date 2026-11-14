"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { Button, Card, Input } from "@/app/components/ui/primitives";
import { useTableRows } from "@/app/components/table-controls";

type ReportRow = {
  id: string; number: string; name: string; date: string; received: string;
  divisionId: string; division: string; status: string; pic: string; location: string;
  needed: string; shipped: string | null;
  history: { id: string; status: string; date: string }[];
  offer: { number: string; status: string; total: number; missing: number } | null;
  items: { id: string; name: string; specification: string; quantity: number; type: string;
    price: number | null; purchased: boolean; purchasedAt: string | null }[];
};
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(n);
const date = (s: string | null) => s ? new Date(s).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }) : "Belum tercatat";
const reference = (r: ReportRow) => r.items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);
const finished = (r: ReportRow) => r.status === "Pengadaan Telah Selesai";
const stages = ["Permintaan diterima", "Referensi harga", "Penawaran dibuat", "Penawaran dikirim", "Penawaran disetujui", "Belanja barang/jasa", "Siap dikirim", "Selesai"];
function stage(status: string) {
  if (/selesai/i.test(status) && /pengadaan/i.test(status)) return 7;
  if (/siap dikirim/i.test(status)) return 6;
  if (/belanja/i.test(status)) return 5;
  if (/disetujui/i.test(status)) return 4;
  if (/terkirim|penawaran dikirim/i.test(status)) return 3;
  if (/penawaran.*dibuat/i.test(status)) return 2;
  if (/referensi/i.test(status)) return 1;
  return 0;
}

export default function Report({ data, divisions }: { data: ReportRow[]; divisions: { id: string; name: string }[] }) {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [division, setDivision] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const invalidRange = !!(from && to && from > to);
  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("id-ID");
    return data.filter(r => !invalidRange && (!from || r.date.slice(0, 10) >= from) && (!to || r.date.slice(0, 10) <= to)
      && (!division || r.divisionId === division) && (!status || r.status === status)
      && (!q || [r.number, r.name, r.division, r.offer?.number ?? "", ...r.items.flatMap(i => [i.name, i.specification])].some(v => v.toLocaleLowerCase("id-ID").includes(q))));
  }, [data, from, to, division, query, status, invalidRange]);
  const table = useTableRows(filtered, r => r.number);
  const totalReference = filtered.reduce((sum, r) => sum + reference(r), 0);
  const totalOffer = filtered.reduce((sum, r) => sum + (r.offer?.total ?? 0), 0);
  const missingPrices = filtered.reduce((sum, r) => sum + r.items.filter(i => i.price == null).length, 0);
  function exportCsv() {
    const rows = [["Nomor pengadaan / surat", "Tanggal surat", "Divisi", "Pengadaan", "Status", "Jumlah jenis item", "Total referensi", "Nilai penawaran", "Tanggal pengiriman"],
      ...filtered.map(r => [r.number, r.date.slice(0, 10), r.division, r.name, r.status, r.items.length, reference(r), r.offer?.total ?? "", r.shipped ? date(r.shipped) : ""])];
    const csv = "\uFEFF" + rows.map(row => row.map(value => {
      const raw = String(value);
      return `"${(/^[=+\-@\t\r]/.test(raw) ? "'" + raw : raw).replaceAll('"', '""')}"`;
    }).join(";")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const a = document.createElement("a"); a.href = url; a.download = `laporan-pengadaan-${from || "awal"}-${to || "terakhir"}.csv`; a.click(); URL.revokeObjectURL(url);
  }
  return <main className="min-h-screen p-4 md:p-8"><div className="mx-auto max-w-7xl space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-2xl font-bold">Laporan Pengadaan</h1><p className="mt-2 text-sm text-gray-500">Telusuri permintaan, biaya, dan riwayat proses pengadaan sampai selesai.</p></div><Button variant="outline" disabled={!filtered.length} onClick={exportCsv}>Unduh CSV</Button></div>
    <Card className="p-5"><h2 className="font-semibold">Filter laporan</h2><p className="mt-1 text-sm text-gray-500">Periode berdasarkan tanggal surat permintaan, termasuk tanggal awal dan akhir.</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid gap-2 text-sm">Dari tanggal<Input type="date" value={from} max={to || undefined} onChange={e => setFrom(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Sampai tanggal<Input type="date" value={to} min={from || undefined} onChange={e => setTo(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Divisi<select className="ui-input" value={division} onChange={e => setDivision(e.target.value)}><option value="">Semua divisi</option>{divisions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label className="grid gap-2 text-sm sm:col-span-2">Cari nomor atau item pengadaan<Input type="search" placeholder="Nomor surat, nama pengadaan, item, atau spesifikasi…" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Status<select className="ui-input" value={status} onChange={e => setStatus(e.target.value)}><option value="">Semua status</option>{[...new Set(data.map(r => r.status))].sort().map(s => <option key={s}>{s}</option>)}</select></label>
      </div><div className="mt-4 flex flex-wrap items-center gap-4"><Button variant="ghost" onClick={() => { setFrom(""); setTo(""); setDivision(""); setQuery(""); setStatus(""); }}>Reset filter</Button><span className="text-sm text-gray-500" aria-live="polite">{filtered.length} dari {data.length} pengadaan</span></div>
      {invalidRange && <p role="alert" className="mt-3 text-red-700">Tanggal akhir harus sama dengan atau setelah tanggal awal.</p>}
    </Card>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Jumlah pengadaan", filtered.length], ["Pengadaan selesai", filtered.filter(finished).length], ["Total biaya referensi", money(totalReference)], ["Total nilai penawaran", money(totalOffer)]].map(([label, value]) => <Card key={label} className="p-5"><p className="text-sm text-gray-500">{label}</p><p className="mt-2 break-words text-xl font-bold">{value}</p></Card>)}</div>
    <p className="text-sm text-gray-500">Ringkasan mengikuti filter. Biaya referensi = jumlah permintaan × harga referensi; nilai penawaran mengikuti surat penawaran. Biaya realisasi belum dicatat dalam sistem.{missingPrices > 0 && ` Ada ${missingPrices} item tanpa harga referensi; total biaya belum lengkap.`}{filtered.some(r => r.offer?.missing) && " Ada harga penawaran yang belum lengkap."}</p>
    <Card className="overflow-hidden"><div className="border-b p-5"><h2 className="font-semibold">Rincian pengadaan</h2><p className="mt-1 text-sm text-gray-500">Buka rincian proses untuk melihat tahapan, riwayat status, dan biaya setiap item.</p></div>
      <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm"><thead className="bg-gray-50"><tr>{["Nomor / tanggal", "Pengadaan / divisi", "Status", "Item", "Biaya referensi", "Nilai penawaran", "Rincian"].map(h => <th key={h} className="px-5 py-4">{h}</th>)}</tr></thead><tbody className="divide-y">
        {!filtered.length && <tr><td colSpan={7} className="p-10 text-center text-gray-500">{data.length ? "Tidak ada pengadaan yang sesuai filter." : "Belum ada data pengadaan."}</td></tr>}
        {table.rows.map(r => <Fragment key={r.id}><tr className="align-top"><td className="px-5 py-4"><strong>{r.number}</strong><p className="mt-1 text-gray-500">{date(r.date)}</p></td><td className="px-5 py-4"><p className="font-medium">{r.name}</p><p className="mt-1 text-gray-500">{r.division}</p></td><td className="px-5 py-4"><span className={`inline-block rounded-full px-3 py-1 text-xs ${finished(r) ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>{r.status}</span></td><td className="px-5 py-4">{r.items.length}</td><td className="px-5 py-4">{money(reference(r))}{r.items.some(i => i.price == null) && <p className="text-xs text-amber-700">Harga belum lengkap</p>}</td><td className="px-5 py-4">{r.offer ? money(r.offer.total) : "Belum ada penawaran"}</td><td className="px-5 py-4"><Button variant="outline" aria-expanded={expanded === r.id} aria-controls={`detail-${r.id}`} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>{expanded === r.id ? "Tutup rincian" : "Rincian proses"}</Button></td></tr>
        {expanded === r.id && <tr><td colSpan={7} className="bg-gray-50 p-5"><section id={`detail-${r.id}`} aria-label={`Rincian ${r.number}`} className="space-y-5">
          <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">Proses {r.number}</h3><Link className="text-blue-700 underline" href={`/permintaan/${r.id}`}>Buka detail permintaan</Link></div>
          <ol className="grid gap-2 sm:grid-cols-4">{stages.map((s, index) => <li key={s} className={`rounded-lg border p-3 ${index === stage(r.status) ? "border-blue-500 bg-blue-100 text-blue-700" : "bg-white"}`}><span className="block text-xs text-gray-500">Tahap {index + 1}{index === stage(r.status) ? " • Status saat ini" : ""}</span>{s}</li>)}</ol>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><p><strong>PIC:</strong> {r.pic}</p><p><strong>Permintaan diterima:</strong> {date(r.received)}</p><p><strong>Tanggal kebutuhan:</strong> {date(r.needed)}</p><p><strong>Lokasi pengiriman:</strong> {r.location}</p><p><strong>Tanggal pengiriman:</strong> {date(r.shipped)}</p><p><strong>Penawaran:</strong> {r.offer ? `${r.offer.number} (${r.offer.status})` : "Belum dibuat"}</p></div>
          <div><h4 className="mb-3 font-semibold">Riwayat proses tercatat</h4>{r.history.length ? <ol className="space-y-2 border-l-2 border-blue-200 pl-4">{r.history.map(h => <li key={h.id}><span className="font-medium">{h.status}</span><span className="ml-3 text-gray-500">{new Date(h.date).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</span></li>)}</ol> : <p className="text-gray-500">Belum ada riwayat perubahan status tersimpan. Status saat ini: {r.status}.</p>}</div>
          <div className="overflow-x-auto"><table className="w-full text-left"><caption className="mb-3 text-left font-semibold">Item dan biaya referensi</caption><thead><tr>{["Item / spesifikasi", "Jenis", "Jumlah", "Harga satuan", "Subtotal", "Pembelian"].map(h => <th key={h} className="border-b p-3">{h}</th>)}</tr></thead><tbody>{r.items.map(i => <tr key={i.id}><td className="border-b p-3"><strong>{i.name}</strong><p className="whitespace-pre-wrap text-gray-500">{i.specification}</p></td><td className="border-b p-3">{i.type}</td><td className="border-b p-3">{i.quantity}</td><td className="border-b p-3">{i.price == null ? "Belum diisi" : money(i.price)}</td><td className="border-b p-3">{i.price == null ? "Belum diisi" : money(i.price * i.quantity)}</td><td className="border-b p-3">{i.purchased ? `Sudah dibeli${i.purchasedAt ? ` • ${date(i.purchasedAt)}` : ""}` : "Belum dibeli"}</td></tr>)}</tbody></table></div>
        </section></td></tr>}
        </Fragment>)}
      </tbody></table></div>{table.controls}
    </Card>
  </div></main>;
}
