import { redirect } from "next/navigation";
import { currentUser } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";
import DocumentArchive from "./document-archive";

export default async function DokumenPage() {
  if (!await currentUser()) redirect("/login");
  const documents = await prisma.dokumen_permintaan.findMany({
    include: { permintaan_pengadaan: { include: { unit_pln: true } } },
    orderBy: [{ created_at: "desc" }, { id: "desc" }],
  });
  return <DocumentArchive documents={documents.map(d => ({
    id: String(d.id), requestId: String(d.permintaan_id), filename: d.nama_file,
    size: Number(d.ukuran_file), uploaded: d.created_at.toISOString(),
    number: d.permintaan_pengadaan.nomor_surat, name: d.permintaan_pengadaan.nama_pengadaan,
    division: d.permintaan_pengadaan.unit_pln.nama_unit, status: d.permintaan_pengadaan.status,
  }))} />;
}
