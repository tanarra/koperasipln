"use client";
import Link from "next/link";
import { useState } from "react";
import TombolHapus from "../(workspace)/permintaan/TombolHapus";
import { TableSearch, useTableRows } from "./table-controls";
import { Icon } from "./app-shell";
export type RequestRow = {
    id: string;
    nomor_surat: string;
    tanggal_surat: string;
    nama_unit: string;
    nama_pic: string;
    jenis_pengadaan: string;
    nama_pengadaan: string;
    dokumen: boolean;
};
const getText = (row: RequestRow) => row.nomor_surat;
export default function RequestTable({ data }: {
    data: RequestRow[];
}) { const [search, setSearch] = useState(""); const [type, setType] = useState(""); const filtered = data.filter(row => (!type || row.jenis_pengadaan === type) && [row.nomor_surat, row.nama_unit, row.nama_pic, row.nama_pengadaan].join(" ").toLowerCase().includes(search.toLowerCase())); const table = useTableRows(filtered, getText); return <><div className="table-toolbar"><TableSearch value={search} onChange={setSearch}/><select aria-label="Filter jenis pengadaan" className="rounded-lg border px-3" value={type} onChange={e => setType(e.target.value)}><option value="">Semua jenis</option><option>Barang</option><option>Jasa</option></select></div><div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left"><thead><tr>{["ID", "Nomor Surat", "Tanggal Surat", "Unit PLN", "Nama PIC", "Jenis Pengadaan", "Nama Pengadaan", "Dokumen", "Aksi"].map(h => <th key={h} className="px-5 py-4">{h}</th>)}</tr></thead><tbody className="divide-y">{table.rows.map(row => <tr key={row.id}><td className="px-5">{row.id}</td><td className="px-5 font-semibold">{row.nomor_surat}</td><td className="px-5 whitespace-nowrap">{row.tanggal_surat}</td><td className="px-5">{row.nama_unit}</td><td className="px-5">{row.nama_pic}</td><td className="px-5"><span className="ui-badge">{row.jenis_pengadaan}</span></td><td className="px-5">{row.nama_pengadaan}</td><td className="px-5"><span className={row.dokumen ? "text-emerald-600" : "text-slate-500"}>{row.dokumen ? "Tersedia" : "Belum ada"}</span></td><td className="px-5"><details className="relative"><summary className="ui-button ui-button-outline whitespace-nowrap">Kelola ···</summary><div className="flex flex-wrap gap-2 py-2"><Link className="ui-button ui-button-outline" href={`/permintaan/${row.id}`}>Detail</Link><Link className="ui-button ui-button-outline" href={`/permintaan/${row.id}/edit`}>Edit</Link><TombolHapus id={row.id}/></div></details></td></tr>)}</tbody></table>{!filtered.length && <div className="empty-state"><Icon name="list"/><strong>{data.length ? "Tidak ada hasil yang sesuai" : "Belum ada permintaan"}</strong><p>{data.length ? "Coba kata pencarian atau filter lain." : "Buat permintaan pengadaan pertama untuk mulai bekerja."}</p>{!data.length && <Link className="ui-button ui-button-default mt-4" href="/permintaan/tambah">Tambah Permintaan</Link>}</div>}</div>{table.controls}</>; }
