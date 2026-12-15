import { NextResponse } from "next/server";
import { Prisma } from "@/src/generated/prisma/client";
import prisma from "@/src/lib/prisma";
import { authorizeApi } from "@/src/lib/auth";

export async function GET() {
  const denied = await authorizeApi();
  if (denied) return denied;
  return NextResponse.json({ data: await prisma.tujuanSuratPenawaran.findMany({ orderBy: { nama: "asc" } }) });
}

async function save(request: Request, editing: boolean) {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  const nama = typeof body?.nama === "string" ? body.nama.trim() : "";
  if (!nama || nama.length > 200 || typeof body?.isDefault !== "boolean" || (editing && (!Number.isInteger(body?.id) || body.id < 1))) return NextResponse.json({ error: "Nama tujuan wajib diisi." }, { status: 400 });
  try {
    await prisma.$transaction(async tx => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(7142027)`;
      if (body.isDefault) await tx.tujuanSuratPenawaran.updateMany({ where: { isDefault: true }, data: { isDefault: false } });
      const data = { nama, isDefault: body.isDefault };
      if (editing) await tx.tujuanSuratPenawaran.update({ where: { id: body.id }, data });
      else await tx.tujuanSuratPenawaran.create({ data });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return NextResponse.json({ error: "Nama tujuan sudah terdaftar." }, { status: 409 });
      if (error.code === "P2025") return NextResponse.json({ error: "Tujuan surat tidak ditemukan." }, { status: 404 });
    }
    console.error("Simpan tujuan surat gagal", error);
    return NextResponse.json({ error: "Tujuan surat gagal disimpan." }, { status: 500 });
  }
}
export async function POST(request: Request) { return save(request, false); }
export async function PUT(request: Request) { return save(request, true); }
export async function DELETE(request: Request) {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  if (!Number.isInteger(body?.id) || body.id < 1) return NextResponse.json({ error: "Tujuan surat tidak valid." }, { status: 400 });
  try { await prisma.tujuanSuratPenawaran.delete({ where: { id: body.id } }); return NextResponse.json({ ok: true }); }
  catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return NextResponse.json({ error: "Tujuan surat tidak ditemukan." }, { status: 404 });
    return NextResponse.json({ error: "Tujuan surat gagal dihapus." }, { status: 500 });
  }
}
