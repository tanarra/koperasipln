"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/app/components/app-shell";
import { Badge, Button, Card, Input } from "@/app/components/ui/primitives";
import { useTableRows } from "@/app/components/table-controls";

type DocumentRow = {
  id: string; requestId: string; filename: string; size: number; uploaded: string;
  number: string; name: string; division: string; status: string;
};
const date = (value: string) => new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Jakarta" }).format(new Date(value));
const dateKey = (value: string) => new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "Asia/Jakarta" }).format(new Date(value));
const fileSize = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1024 * 1024 ? `${(bytes / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 })} KB` : `${(bytes / (1024 * 1024)).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB`;

export default function DocumentArchive({ documents }: { documents: DocumentRow[] }) {
  const [query, setQuery] = useState("");
  const [division, setDivision] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const divisions = useMemo(() => [...new Set(documents.map(d => d.division))].sort((a, b) => a.localeCompare(b, "id")), [documents]);
  const invalidRange = Boolean(from && to && from > to);
  const filtered = useMemo(() => {
    const search = query.trim().toLocaleLowerCase("id-ID");
    return documents.filter(d => !invalidRange && (!division || d.division === division)
      && (!from || dateKey(d.uploaded) >= from) && (!to || dateKey(d.uploaded) <= to)
      && (!search || [d.filename, d.number, d.name, d.division].some(v => v.toLocaleLowerCase("id-ID").includes(search))));
  }, [documents, query, division, from, to, invalidRange]);
  const table = useTableRows(filtered, d => d.number);
  const activeFilters = Boolean(query || division || from || to);
  function reset() { setQuery(""); setDivision(""); setFrom(""); setTo(""); }

  return <main className="min-h-screen p-4 md:p-8"><div className="mx-auto max-w-7xl space-y-6">
    <div className="dashboard-welcome"><div><p className="eyebrow">ARSIP PENGADAAN</p><h1 className="font-bold">Dokumen</h1><p>Temukan dan unduh dokumen permintaan pengadaan dalam satu tempat.</p><p className="print:hidden mt-1 text-xs text-gray-500">PDF arsip dibuka apa adanya. Untuk menghilangkan URL, tanggal, jam, dan nomor halaman browser saat mencetak, matikan Headers and footers di More settings.</p></div><Link className="ui-button ui-button-outline" href="/permintaan"><Icon name="list" />Daftar permintaan</Link></div>
    <div className="grid gap-4 sm:grid-cols-3">
      {[{ label: "Total dokumen", value: documents.length.toLocaleString("id-ID"), note: "Dokumen permintaan PDF", icon: "file" },
        { label: "Divisi", value: divisions.length.toLocaleString("id-ID"), note: "Divisi dengan dokumen tersimpan", icon: "building" },
        { label: "Ukuran total", value: fileSize(documents.reduce((sum, d) => sum + d.size, 0)), note: "Total ukuran dokumen tersimpan", icon: "overview" }].map(s => <Card className="stat-card" key={s.label}><div className="stat-top"><span>{s.label}</span><span className="stat-icon"><Icon name={s.icon} /></span></div><p className="stat-value">{s.value}</p><p className="stat-note">{s.note}</p></Card>)}
    </div>
    <Card className="p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Cari dokumen</h2><p className="mt-1 text-sm text-gray-500">Periode berdasarkan tanggal dokumen diunggah (WIB).</p></div>{activeFilters && <Button variant="ghost" onClick={reset}>Reset filter</Button>}</div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-2 text-sm">Pencarian<Input type="search" placeholder="Nama file, nomor surat, pengadaan…" value={query} onChange={e => setQuery(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Divisi<select className="ui-input" value={division} onChange={e => setDivision(e.target.value)}><option value="">Semua divisi</option>{divisions.map(d => <option key={d} value={d}>{d}</option>)}</select></label>
        <label className="grid gap-2 text-sm">Dari tanggal<Input type="date" value={from} max={to || undefined} aria-invalid={invalidRange} aria-describedby={invalidRange ? "document-date-error" : undefined} onChange={e => setFrom(e.target.value)} /></label>
        <label className="grid gap-2 text-sm">Sampai tanggal<Input type="date" value={to} min={from || undefined} aria-invalid={invalidRange} aria-describedby={invalidRange ? "document-date-error" : undefined} onChange={e => setTo(e.target.value)} /></label>
      </div>{invalidRange && <p id="document-date-error" role="alert" className="mt-3 text-sm text-red-600">Tanggal akhir harus sama dengan atau setelah tanggal awal.</p>}
    </Card>
    <Card className="overflow-hidden"><div className="panel-heading"><div><h2>Dokumen permintaan</h2><p aria-live="polite">{filtered.length.toLocaleString("id-ID")} dokumen{activeFilters ? " sesuai filter" : " tersimpan"}</p></div><Badge>PDF</Badge></div>
      {!filtered.length ? <div className="empty-state"><Icon name="file" /><strong>{documents.length ? "Dokumen tidak ditemukan" : "Belum ada dokumen"}</strong><p>{documents.length ? "Coba kata kunci lain atau reset filter pencarian." : "Dokumen PDF yang dilampirkan pada permintaan akan tampil di sini."}</p>{activeFilters ? <Button className="mt-4" variant="outline" onClick={reset}>Reset filter</Button> : <Link className="ui-button ui-button-outline mt-4" href="/permintaan">Lihat permintaan</Link>}</div>
        : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left"><caption className="sr-only">Arsip dokumen PDF permintaan pengadaan</caption><thead><tr>{["Dokumen", "Permintaan / Divisi", "Tanggal unggah", "Status pengadaan", "Aksi"].map(h => <th scope="col" key={h} className="px-5 py-3">{h}</th>)}</tr></thead><tbody>{table.rows.map(d => <tr className="border-t" key={d.id}>
          <td className="px-5"><div className="flex items-start gap-3"><span className="stat-icon"><Icon name="file" /></span><div className="min-w-0"><a className="block max-w-64 break-words font-semibold hover:underline" href={`/api/permintaan/${d.requestId}/dokumen`} target="_blank" rel="noopener noreferrer" aria-label={`Buka ${d.filename} di tab baru`}>{d.filename}</a><p className="mt-1 text-xs text-gray-500">PDF · {fileSize(d.size)}</p></div></div></td>
          <td className="px-5"><Link className="font-semibold text-blue-700 hover:underline" href={`/permintaan/${d.requestId}`}>{d.number}</Link><p className="mt-1 max-w-64 break-words">{d.name}</p><p className="mt-1 text-xs text-gray-500">{d.division}</p></td>
          <td className="whitespace-nowrap px-5"><time dateTime={d.uploaded}>{date(d.uploaded)}</time></td><td className="px-5"><Badge>{d.status}</Badge></td>
          <td className="px-5"><div className="flex gap-2"><a className="ui-button ui-button-outline" href={`/api/permintaan/${d.requestId}/dokumen`} target="_blank" rel="noopener noreferrer" aria-label={`Buka ${d.filename} di tab baru`}>Buka<span className="sr-only"> (tab baru)</span></a><a className="ui-button ui-button-default" href={`/api/permintaan/${d.requestId}/dokumen?download=1`} aria-label={`Unduh ${d.filename}`}>Unduh</a></div></td>
        </tr>)}</tbody></table></div>}
      {filtered.length > 0 && table.controls}
    </Card>
    <p className="text-sm text-gray-500">Dokumen dikelola melalui permintaan pengadaan terkait. Klik nomor surat untuk melihat detailnya.</p>
  </div></main>;
}
