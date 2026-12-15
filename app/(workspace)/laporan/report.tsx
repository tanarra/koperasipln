"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Button, Card, Input } from "@/app/components/ui/primitives";
import { useTableRows } from "@/app/components/table-controls";
import { printDocument } from "@/src/lib/browser-print";

type ReportRow = {
  id: string; number: string; name: string; date: string; received: string;
  divisionId: string; division: string; status: string; pic: string; location: string;
  contact: string; kind: string; description: string; needed: string; shipped: string | null;
  history: { id: string; status: string; date: string }[];
  offer: { number: string; status: string; total: number; missing: number; date: string; sent: string | null; received: string | null;
    items: { requestItemId: string | null; name: string; specification: string; quantity: number; price: number | null; subtotal: number | null }[] } | null;
  contract: { number: string; date: string; billingDate: string; items: { requestItemId: string; name: string; quantity: number; price: number }[] } | null;
  items: { id: string; name: string; specification: string; quantity: number; type: string;
    price: number | null; purchased: boolean; purchasedAt: string | null }[];
};
const money = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 2 }).format(n);
const date = (s: string | null) => s ? new Date(s).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }) : "Belum tercatat";
const reference = (r: ReportRow) => r.items.reduce((sum, i) => sum + (i.price ?? 0) * i.quantity, 0);
const contractValue = (r: ReportRow) => r.contract?.items.reduce((sum, i) => sum + i.price * i.quantity, 0) ?? 0;
const offerItemFor = (r: ReportRow, itemId: string, name: string) => r.offer?.items.find(i => i.requestItemId === itemId) ?? r.offer?.items.find(i => !i.requestItemId && i.name === name) ?? null;
const contractItemFor = (r: ReportRow, itemId: string, name: string) => r.contract?.items.find(i => i.requestItemId === itemId) ?? r.contract?.items.find(i => i.name === name) ?? null;
const finished = (r: ReportRow) => ["Pengadaan Telah Selesai", "Pekerjaan Selesai"].includes(r.status);
const stages = ["Permintaan diterima", "Referensi harga", "Penawaran dibuat", "Penawaran dikirim", "Kontrak dibuat", "Proses belanja", "Siap dikirim", "Barang terkirim", "Penagihan", "Sudah dibayar", "Pekerjaan selesai", "Penawaran disetujui", "Pengadaan selesai"];
function stage(status: string) {
  if (/pengadaan telah selesai/i.test(status)) return 12;
  if (/pekerjaan selesai/i.test(status)) return 10;
  if (/sudah dibayar/i.test(status)) return 9;
  if (/penagihan/i.test(status)) return 8;
  if (/barang terkirim/i.test(status)) return 7;
  if (/siap dikirim/i.test(status)) return 6;
  if (/proses belanja/i.test(status)) return 5;
  if (/disetujui/i.test(status)) return 4;
  if (/kontrak/i.test(status)) return 4;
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
  const [printId, setPrintId] = useState<string | null>(null);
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
    <div className="dashboard-welcome"><div><p className="eyebrow">LAPORAN PENGADAAN</p><h1>Laporan Pengadaan</h1><p>Telusuri permintaan, biaya, dan riwayat proses pengadaan sampai selesai.</p><p className="no-print mt-1 text-xs text-gray-500">Untuk memastikan URL, tanggal, jam, dan nomor halaman browser tidak ikut tercetak, matikan Headers and footers di More settings pada dialog cetak.</p></div><Button variant="outline" disabled={!filtered.length} onClick={exportCsv}>Unduh CSV</Button></div>
    <Card className="overflow-hidden"><div className="panel-heading"><div><h2>Filter laporan</h2><p>Periode berdasarkan tanggal surat permintaan, termasuk tanggal awal dan akhir.</p></div></div><div className="p-5">
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="grid gap-2 text-sm">Dari tanggal<Input type="date" value={from} max={to || undefined} onChange={e => setFrom(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Sampai tanggal<Input type="date" value={to} min={from || undefined} onChange={e => setTo(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Divisi<select className="ui-input" value={division} onChange={e => setDivision(e.target.value)}><option value="">Semua divisi</option>{divisions.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
        <label className="grid gap-2 text-sm sm:col-span-2">Cari nomor atau item pengadaan<Input type="search" placeholder="Nomor surat, nama pengadaan, item, atau spesifikasi…" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Status<select className="ui-input" value={status} onChange={e => setStatus(e.target.value)}><option value="">Semua status</option>{[...new Set(data.map(r => r.status))].sort().map(s => <option key={s}>{s}</option>)}</select></label>
      </div><div className="mt-4 flex flex-wrap items-center gap-4"><Button variant="ghost" onClick={() => { setFrom(""); setTo(""); setDivision(""); setQuery(""); setStatus(""); }}>Reset filter</Button><span className="text-sm text-gray-500" aria-live="polite">{filtered.length} dari {data.length} pengadaan</span></div>
      {invalidRange && <p role="alert" className="mt-3 text-red-700">Tanggal akhir harus sama dengan atau setelah tanggal awal.</p>}
    </div></Card>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[["Jumlah pengadaan", filtered.length], ["Pengadaan selesai", filtered.filter(finished).length], ["Total biaya referensi", money(totalReference)], ["Total nilai penawaran", money(totalOffer)]].map(([label, value]) => <Card key={label} className="p-5"><p className="text-sm text-gray-500">{label}</p><p className="mt-2 break-words text-xl font-bold">{value}</p></Card>)}</div>
    <p className="text-sm text-gray-500">Ringkasan mengikuti filter. Biaya referensi = jumlah permintaan × harga referensi; nilai penawaran mengikuti surat penawaran. Biaya realisasi belum dicatat dalam sistem.{missingPrices > 0 && ` Ada ${missingPrices} item tanpa harga referensi; total biaya belum lengkap.`}{filtered.some(r => r.offer?.missing) && " Ada harga penawaran yang belum lengkap."}</p>
    <Card className="overflow-hidden"><div className="panel-heading"><div><h2>Rincian pengadaan</h2><p>Buka rincian proses untuk melihat tahapan, riwayat status, dan biaya setiap item.</p></div></div>
      <div className="overflow-x-auto"><table className="user-table w-full min-w-[1150px] text-left text-sm"><thead><tr>{["Nomor / tanggal", "Pengadaan / divisi", "Status", "Item", "Biaya referensi", "Nilai penawaran", "Rincian", "Laporan PDF"].map(h => <th key={h} className="px-5 py-4">{h}</th>)}</tr></thead><tbody className="divide-y">
        {!filtered.length && <tr><td colSpan={8} className="p-10 text-center text-gray-500">{data.length ? "Tidak ada pengadaan yang sesuai filter." : "Belum ada data pengadaan."}</td></tr>}
        {table.rows.map(r => <Fragment key={r.id}><tr className="align-top"><td className="px-5 py-4"><strong>{r.number}</strong><p className="mt-1 text-gray-500">{date(r.date)}</p></td><td className="px-5 py-4"><p className="font-medium">{r.name}</p><p className="mt-1 text-gray-500">{r.division}</p></td><td className="px-5 py-4"><span className={`inline-block rounded-full px-3 py-1 text-xs ${finished(r) ? "bg-green-100 text-green-700" : "bg-blue-100 text-blue-700"}`}>{r.status}</span></td><td className="px-5 py-4">{r.items.length}</td><td className="px-5 py-4">{money(reference(r))}{r.items.some(i => i.price == null) && <p className="text-xs text-amber-700">Harga belum lengkap</p>}</td><td className="px-5 py-4">{r.offer ? money(r.offer.total) : "Belum ada penawaran"}</td><td className="px-5 py-4"><Button variant="outline" aria-expanded={expanded === r.id} aria-controls={`detail-${r.id}`} onClick={() => setExpanded(expanded === r.id ? null : r.id)}>{expanded === r.id ? "Tutup rincian" : "Rincian proses"}</Button></td><td className="px-5 py-4"><Button variant="outline" onClick={() => setPrintId(r.id)}>Cetak PDF</Button></td></tr>
        {expanded === r.id && <tr><td colSpan={8} className="bg-gray-50 p-5"><section id={`detail-${r.id}`} aria-label={`Rincian ${r.number}`} className="space-y-5">
          <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">Proses {r.number}</h3><Link className="text-blue-700 underline" href={`/permintaan/${r.id}`}>Buka detail permintaan</Link></div>
          <ol className="grid gap-2 sm:grid-cols-4">{stages.map((s, index) => <li key={s} className={`rounded-lg border p-3 ${index === stage(r.status) ? "border-blue-500 bg-blue-100 text-blue-700" : "bg-white"}`}><span className="block text-xs text-gray-500">Tahap {index + 1}{index === stage(r.status) ? " • Status saat ini" : ""}</span>{s}</li>)}</ol>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><p><strong>PIC:</strong> {r.pic}</p><p><strong>Permintaan diterima:</strong> {date(r.received)}</p><p><strong>Tanggal kebutuhan:</strong> {date(r.needed)}</p><p><strong>Lokasi pengiriman:</strong> {r.location}</p><p><strong>Tanggal pengiriman:</strong> {date(r.shipped)}</p><p><strong>Penawaran:</strong> {r.offer ? `${r.offer.number} (${r.offer.status})` : "Belum dibuat"}</p></div>
          <div><h4 className="mb-3 font-semibold">Riwayat proses tercatat</h4>{r.history.length ? <ol className="space-y-2 border-l-2 border-blue-200 pl-4">{r.history.map(h => <li key={h.id}><span className="font-medium">{h.status}</span><span className="ml-3 text-gray-500">{new Date(h.date).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })} WIB</span></li>)}</ol> : <p className="text-gray-500">Belum ada riwayat perubahan status tersimpan. Status saat ini: {r.status}.</p>}</div>
          <div className="overflow-x-auto"><table className="w-full text-left"><caption className="mb-3 text-left font-semibold">Item dan biaya referensi</caption><thead><tr>{["Item / spesifikasi", "Jenis", "Jumlah", "Harga satuan", "Subtotal", "Pembelian"].map(h => <th key={h} className="border-b p-3">{h}</th>)}</tr></thead><tbody>{r.items.map(i => <tr key={i.id}><td className="border-b p-3"><strong>{i.name}</strong><p className="whitespace-pre-wrap text-gray-500">{i.specification}</p></td><td className="border-b p-3">{i.type}</td><td className="border-b p-3">{i.quantity}</td><td className="border-b p-3">{i.price == null ? "Belum diisi" : money(i.price)}</td><td className="border-b p-3">{i.price == null ? "Belum diisi" : money(i.price * i.quantity)}</td><td className="border-b p-3">{i.purchased ? `Sudah dibeli${i.purchasedAt ? ` • ${date(i.purchasedAt)}` : ""}` : "Belum dibeli"}</td></tr>)}</tbody></table></div>
        </section></td></tr>}
        </Fragment>)}
      </tbody></table></div>{table.controls}
    </Card>
  </div>{printId && data.find(r => r.id === printId) && <PdfPrint row={data.find(r => r.id === printId)!} onDone={() => setPrintId(null)} />}</main>;
}

function PdfPrint({ row: r, onDone }: { row: ReportRow; onDone: () => void }) {
  useEffect(() => {
    document.body.classList.add("printing-report");
    const timer = window.setTimeout(printDocument, 300);
    const done = () => { document.body.classList.remove("printing-report"); onDone(); };
    window.addEventListener("afterprint", done);
    return () => { window.clearTimeout(timer); window.removeEventListener("afterprint", done); document.body.classList.remove("printing-report"); };
  }, [onDone]);
  const profile = [["Nomor surat", r.number], ["Tanggal surat", date(r.date)], ["Tanggal diterima", date(r.received)], ["Divisi", r.division], ["Jenis pengadaan", r.kind], ["Nama pengadaan", r.name], ["PIC", r.pic], ["Kontak PIC", r.contact], ["Lokasi pengiriman", r.location], ["Tanggal kebutuhan", date(r.needed)], ["Status saat ini", r.status]];
  return createPortal(<article className="pdf-print-root">
    <header className="pdf-header"><h1>LAPORAN PENGADAAN DAN KEUANGAN</h1><h2>{r.name}</h2><p>Nomor surat: {r.number} &nbsp;|&nbsp; Divisi: {r.division}</p><hr /></header>
    <section className="pdf-section"><h2>1. PROFIL PENGADAAN</h2><table className="pdf-table pdf-profile-table"><tbody>{Array.from({ length: Math.ceil(profile.length / 2) }, (_, row) => <tr key={row}><th>{profile[row * 2][0]}</th><td>{profile[row * 2][1] || "—"}</td><th>{profile[row * 2 + 1]?.[0] ?? ""}</th><td>{profile[row * 2 + 1]?.[1] ?? ""}</td></tr>)}<tr><th>Deskripsi kebutuhan</th><td colSpan={3} className="pdf-preserve-lines">{r.description || "Tidak ada deskripsi."}</td></tr></tbody></table></section>
    <section className="pdf-section"><h2>2. TIMELINE PROSES</h2><table className="pdf-table"><thead><tr><th>No.</th><th>Tahapan</th><th>Tanggal</th><th>Status</th></tr></thead><tbody>{r.history.length ? r.history.map((h, index) => <tr key={h.id}><td>{index + 1}</td><td>{h.status}</td><td>{date(h.date)}</td><td>{index === r.history.length - 1 && h.status === r.status ? "Status saat ini" : "Tercatat"}</td></tr>) : <tr><td>1</td><td>{r.status}</td><td>Belum tercatat</td><td>Status saat ini</td></tr>}</tbody></table><p className="pdf-note">Riwayat ditampilkan menurut urutan tanggal perubahan status yang tersimpan di sistem.</p></section>
    <section className="pdf-section"><h2>3. LAPORAN KEUANGAN PENGADAAN</h2><table className="pdf-table pdf-summary-table"><tbody><tr><th>Total estimasi harga referensi</th><td>{money(reference(r))}</td></tr><tr><th>Total nilai penawaran</th><td>{r.offer ? money(r.offer.total) : "Belum tersedia"}</td></tr><tr><th>Total nilai kontrak</th><td>{r.contract ? money(contractValue(r)) : "Belum tersedia"}</td></tr><tr><th>Selisih kontrak dengan referensi</th><td>{r.contract ? money(contractValue(r) - reference(r)) : "Belum tersedia"}</td></tr><tr><th>Jumlah item telah dibeli</th><td>{r.items.filter(i => i.purchased).length} dari {r.items.length} item</td></tr></tbody></table>
      <p className="pdf-note"><b>Catatan realisasi:</b> sistem mencatat status pembelian item, tetapi belum mencatat nilai transaksi aktual atau pembayaran. Nilai referensi dan nilai kontrak bukan bukti pembayaran/realisasi kas. Harga yang belum tersedia ditampilkan sebagai “Belum diisi”.</p>
      <table className="pdf-table pdf-finance-table"><thead><tr><th>Item / spesifikasi</th><th>Qty</th><th>Referensi</th><th>Nilai referensi</th><th>Penawaran</th><th>Nilai penawaran</th><th>Harga kontrak</th><th>Nilai kontrak</th><th>Status pembelian</th></tr></thead><tbody>{r.items.map(i => { const offerItem = offerItemFor(r, i.id, i.name); const contractItem = contractItemFor(r, i.id, i.name); const offerValue = offerItem?.subtotal ?? (offerItem?.price == null ? null : offerItem.price * offerItem.quantity); return <tr key={i.id}><td><strong>{i.name}</strong><small>{i.specification || "Tanpa spesifikasi"}</small></td><td>{i.quantity}{contractItem && contractItem.quantity !== i.quantity ? ` / ${contractItem.quantity} kontrak` : ""}</td><td>{i.price == null ? "Belum diisi" : money(i.price)}</td><td>{i.price == null ? "Belum diisi" : money(i.price * i.quantity)}</td><td>{offerItem?.price == null ? "Belum diisi" : money(offerItem.price)}</td><td>{offerValue == null ? "Belum diisi" : money(offerValue)}</td><td>{contractItem ? money(contractItem.price) : "Belum tersedia"}</td><td>{contractItem ? money(contractItem.price * contractItem.quantity) : "Belum tersedia"}</td><td>{i.purchased ? `Sudah dibeli${i.purchasedAt ? ` · ${date(i.purchasedAt)}` : ""}` : "Belum dibeli"}</td></tr>; })}</tbody><tfoot><tr><th colSpan={3}>Total</th><th>{money(reference(r))}</th><th></th><th>{r.offer ? money(r.offer.total) : "—"}</th><th></th><th>{r.contract ? money(contractValue(r)) : "—"}</th><th></th></tr></tfoot></table></section>
    <section className="pdf-section"><h2>4. PENAWARAN DAN KONTRAK</h2><h3>A. Surat Penawaran</h3><table className="pdf-table pdf-summary-table"><tbody>{[["Nomor surat", r.offer?.number ?? "Belum dibuat"], ["Status surat", r.offer?.status ?? "Belum tersedia"], ["Tanggal surat", r.offer ? date(r.offer.date) : "Belum tersedia"], ["Tanggal dikirim", date(r.offer?.sent ?? null)], ["Tanggal diterima", date(r.offer?.received ?? null)], ["Nilai penawaran", r.offer ? money(r.offer.total) : "Belum tersedia"]].map(([label, value]) => <tr key={label}><th>{label}</th><td>{value}</td></tr>)}</tbody></table>
      <h3>B. Kontrak Pengadaan</h3><table className="pdf-table pdf-summary-table"><tbody>{[["Nomor kontrak", r.contract?.number ?? "Belum tersedia"], ["Tanggal kontrak", r.contract ? date(r.contract.date) : "Belum tersedia"], ["Tanggal penagihan", date(r.contract?.billingDate ?? null)], ["Tanggal pengiriman", date(r.shipped)], ["Nilai kontrak", r.contract ? money(contractValue(r)) : "Belum tersedia"]].map(([label, value]) => <tr key={label}><th>{label}</th><td>{value}</td></tr>)}</tbody></table>
      <table className="pdf-table pdf-contract-table"><thead><tr><th>Detail barang</th><th>Jumlah</th><th>Harga satuan</th><th>Nilai kontrak</th></tr></thead><tbody>{r.contract?.items.length ? r.contract.items.map((item, index) => <tr key={`${item.requestItemId}-${index}`}><td>{item.name}</td><td>{item.quantity}</td><td>{money(item.price)}</td><td>{money(item.price * item.quantity)}</td></tr>) : <tr><td colSpan={4}>Detail kontrak belum tersedia.</td></tr>}</tbody><tfoot><tr><th colSpan={3}>Total nilai kontrak</th><th>{r.contract ? money(contractValue(r)) : "Belum tersedia"}</th></tr></tfoot></table></section>
    <footer className="pdf-footer">Laporan dibuat dari data yang tercatat dalam aplikasi Koperasi PLN.</footer>
  </article>, document.body);
}
