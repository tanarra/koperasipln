"use client";
import { useMemo, useState } from "react";
import { Button, Input } from "./ui/primitives";
export function useTableRows<T>(data: T[], getText: (item: T) => string, getDate?: (item: T) => string) { const [page, setPage] = useState(0); const [size, setSize] = useState(10); const [sort, setSort] = useState("original"); const sorted = useMemo(() => {
  if (sort === "original") return data;
  const rows = [...data];
  if (sort === "date-newest" || sort === "date-oldest") {
    return getDate ? rows.sort((a, b) => (Date.parse(getDate(b)) - Date.parse(getDate(a))) * (sort === "date-newest" ? 1 : -1)) : rows;
  }
  return rows.sort((a, b) => getText(a).localeCompare(getText(b), "id", { numeric: true }) * (sort === "asc" ? 1 : -1));
}, [data, getDate, getText, sort]); const pages = Math.max(1, Math.ceil(data.length / size)); const current = Math.min(page, pages - 1); return { rows: sorted.slice(current * size, (current + 1) * size), offset: current * size, controls: <div className="table-pagination"><span>{data.length ? current * size + 1 : 0}–{Math.min((current + 1) * size, data.length)} dari {data.length} data</span><div className="flex flex-wrap items-center gap-2"><label className="sr-only" htmlFor="table-sort">Urutan data</label><select id="table-sort" value={sort} onChange={e => { setSort(e.target.value); setPage(0); }} className="rounded border px-2 py-1"><option value="original">Urutan awal</option><option value="asc">Nomor surat A–Z</option><option value="desc">Nomor surat Z–A</option>{getDate && <><option value="date-newest">Tanggal terbaru</option><option value="date-oldest">Tanggal terlama</option></>}</select><select aria-label="Baris per halaman" value={size} onChange={e => { setSize(Number(e.target.value)); setPage(0); }} className="rounded border px-2 py-1">{[10, 25, 50].map(n => <option key={n} value={n}>{n} / halaman</option>)}</select><Button variant="outline" disabled={current === 0} onClick={() => setPage(current - 1)}>Sebelumnya</Button><span>{current + 1} / {pages}</span><Button variant="outline" disabled={current + 1 >= pages} onClick={() => setPage(current + 1)}>Berikutnya</Button></div></div> }; }
export function TableSearch({ value, onChange }: {
    value: string;
    onChange: (value: string) => void;
}) { return <Input aria-label="Cari permintaan" placeholder="Cari nomor surat, unit, PIC, atau pengadaan…" type="search" value={value} onChange={e => onChange(e.target.value)}/>; }
