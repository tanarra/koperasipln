import Link from "next/link";
import { connection } from "next/server";
import prisma from "@/src/lib/prisma";
import RequestTable from "@/app/components/request-table";
import { Card } from "@/app/components/ui/primitives";
import { Icon } from "@/app/components/app-shell";
export default async function PermintaanPage() { await connection(); const permintaan = await prisma.permintaan_pengadaan.findMany({ include: { unit_pln: true, dokumen_permintaan: true }, orderBy: { created_at: "desc" } }); return <main><div className="dashboard-welcome"><div><p className="eyebrow">MANAJEMEN PERMINTAAN</p><h1>Daftar Permintaan Pengadaan</h1><p>Kelola seluruh kebutuhan pengadaan barang dan jasa dari PLN.</p></div><Link href="/permintaan/tambah" className="ui-button ui-button-default"><Icon name="plus"/>Tambah Permintaan</Link></div><Card className="overflow-hidden"><div className="panel-heading"><div><h2>Seluruh permintaan</h2><p>{permintaan.length} permintaan tercatat dalam sistem</p></div></div><RequestTable data={permintaan.map(p => ({ id: p.id.toString(), nomor_surat: p.nomor_surat, tanggal_surat: p.tanggal_surat.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }), nama_unit: p.unit_pln.nama_unit, nama_pic: p.nama_pic, jenis_pengadaan: p.jenis_pengadaan, nama_pengadaan: p.nama_pengadaan, dokumen: Boolean(p.dokumen_permintaan) }))}/></Card></main>; }
