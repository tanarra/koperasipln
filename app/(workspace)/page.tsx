import { connection } from "next/server";
import prisma from "@/src/lib/prisma";
import Link from "next/link";
import DashboardMonitoring from "@/app/components/dashboard-monitoring";
import { Card, Badge } from "@/app/components/ui/primitives";
import { Icon } from "@/app/components/app-shell";
export default async function Home() {
    await connection();
    const [totalPermintaan, totalUnit, totalDokumen, totalBarang, requests, activities] = await Promise.all([
        prisma.permintaan_pengadaan.count(), prisma.unit_pln.count(), prisma.dokumen_permintaan.count(), prisma.permintaan_pengadaan.count({ where: { jenis_pengadaan: "Barang" } }),
        prisma.permintaan_pengadaan.findMany({ select: { created_at: true } }),
        prisma.procurementStatusHistory.findMany({ take: 5, orderBy: { changedAt: "desc" }, include: { permintaan_pengadaan: { select: { nama_pengadaan: true, nomor_surat: true } } } })
    ]);
    const now = new Date();
    const months = Array.from({ length: 6 }, (_, i) => { const date = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1); return { label: date.toLocaleDateString("id-ID", { month: "short" }), year: date.getFullYear(), month: date.getMonth() }; });
    const chart = months.map(m => ({ ...m, value: requests.filter(r => r.created_at.getMonth() === m.month && r.created_at.getFullYear() === m.year).length }));
    const maximum = Math.max(1, ...chart.map(m => m.value));
    const stats = [{ label: "Total Permintaan", value: totalPermintaan, note: "Seluruh permintaan tercatat", icon: "list" }, { label: "Unit PLN", value: totalUnit, note: "Unit dan divisi terdaftar", icon: "building" }, { label: "Permintaan Barang", value: totalBarang, note: "Pengadaan berjenis barang", icon: "overview" }, { label: "Dokumen", value: totalDokumen, note: "Dokumen permintaan tersimpan", icon: "file" }];
    return <main><div className="dashboard-welcome"><div><p className="eyebrow">PROCUREMENT OVERVIEW</p><h1>Pengadaan dalam satu pandangan</h1><p>Pantau permintaan, kelola proses, dan pastikan setiap kebutuhan terpenuhi.</p></div><Link className="ui-button ui-button-default" href="/permintaan/tambah"><Icon name="plus"/>Tambah Permintaan</Link></div>
    <div className="dashboard-stats">{stats.map(s => <Card key={s.label} className="stat-card"><div className="stat-top"><span>{s.label}</span><span className="stat-icon"><Icon name={s.icon}/></span></div><p className="stat-value">{s.value.toLocaleString("id-ID")}</p><p className="stat-note">{s.note}</p></Card>)}</div>
    <div className="dashboard-grid"><Card><div className="panel-heading"><div><h2>Tren permintaan</h2><p>Jumlah permintaan baru per bulan</p></div><Badge>6 bulan terakhir</Badge></div><div className="bar-chart" role="img" aria-label={chart.map(m => `${m.label} ${m.year}: ${m.value} permintaan`).join(", ")}>{chart.map(m => <div className="chart-column" key={`${m.month}-${m.year}`}><strong>{m.value}</strong><div className="chart-bar" style={{ height: `${m.value / maximum * 150}px` }}/><span>{m.label} {m.year.toString().slice(-2)}</span></div>)}</div></Card>
    <Card><div className="panel-heading"><div><h2>Aktivitas terbaru</h2><p>Perubahan status pengadaan terakhir</p></div><Icon name="chart"/></div>{activities.length ? activities.map(a => <div className="activity-item" key={a.id.toString()}><span className="activity-icon"><Icon name="file"/></span><div><strong>{a.status}</strong><p>{a.permintaan_pengadaan.nama_pengadaan} · {a.permintaan_pengadaan.nomor_surat}</p><time>{a.changedAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</time></div></div>) : <div className="empty-state"><Icon name="chart"/><strong>Belum ada aktivitas</strong><p>Riwayat perubahan status akan tampil di sini.</p></div>}</Card></div>
    <DashboardMonitoring />
    <div className="mt-6 grid gap-4 sm:grid-cols-3">{[{ href: "/permintaan/tambah", title: "Buat permintaan", description: "Catat kebutuhan pengadaan baru", icon: "plus" }, { href: "/permintaan", title: "Daftar permintaan", description: "Lihat dan kelola seluruh permintaan", icon: "list" }, { href: "/monitoring", title: "Monitoring & referensi harga", description: "Lanjutkan proses pengadaan", icon: "chart" }].map(l => <Link key={l.href} href={l.href}><Card className="p-5 hover:border-teal-500"><Icon name={l.icon}/><h2 className="mt-4 text-sm">{l.title}</h2><p className="mt-2 text-xs text-slate-500">{l.description}</p></Card></Link>)}</div></main>;
}
