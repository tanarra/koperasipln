import { redirect } from "next/navigation";
import { currentUser } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";
import Report from "./report";

export default async function LaporanPage() {
  if (!await currentUser()) redirect("/login");
  const [requests, divisions] = await Promise.all([
    prisma.permintaan_pengadaan.findMany({
      include: {
        unit_pln: true,
        procurement_request_items: { orderBy: { id: "asc" } },
        status_history: { orderBy: [{ changedAt: "asc" }, { id: "asc" }] },
        surat_penawaran: { include: { item_surat_penawaran: true } },
      },
      orderBy: [{ tanggal_surat: "desc" }, { id: "desc" }],
    }),
    prisma.unit_pln.findMany({ orderBy: { nama_unit: "asc" } }),
  ]);
  return <Report divisions={divisions.map(d => ({ id: String(d.id), name: d.nama_unit }))} data={requests.map(r => ({
    id: String(r.id), number: r.nomor_surat, name: r.nama_pengadaan,
    date: r.tanggal_surat.toISOString(), received: r.tanggal_diterima.toISOString(),
    divisionId: String(r.unit_pln_id), division: r.unit_pln.nama_unit,
    status: r.status, pic: r.nama_pic, location: r.lokasi_pengiriman,
    needed: r.tanggal_kebutuhan.toISOString(), shipped: r.tanggal_pengiriman?.toISOString() ?? null,
    history: r.status_history.map(h => ({ id: String(h.id), status: h.status, date: h.changedAt.toISOString() })),
    offer: r.surat_penawaran ? { number: r.surat_penawaran.nomor_surat, status: r.surat_penawaran.status,
      total: r.surat_penawaran.item_surat_penawaran.reduce((sum, i) => sum + Number(i.subtotal ?? (i.harga_satuan == null ? 0 : Number(i.harga_satuan) * i.jumlah_penawaran)), 0),
      missing: r.surat_penawaran.item_surat_penawaran.filter(i => i.harga_satuan == null && i.subtotal == null).length,
    } : null,
    items: r.procurement_request_items.map(i => ({ id: String(i.id), name: i.nama_item, specification: i.spesifikasi_item,
      quantity: i.jumlah_permintaan, type: i.jenis_item, price: i.referencePrice == null ? null : Number(i.referencePrice),
      purchased: i.sudah_dibeli, purchasedAt: i.tanggal_pembelian?.toISOString() ?? null })),
  }))} />;
}
