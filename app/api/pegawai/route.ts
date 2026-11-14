import { NextResponse } from "next/server";
import { Prisma } from "@/src/generated/prisma/client";
import prisma from "@/src/lib/prisma";
import { authorizeApi } from "@/src/lib/auth";

export async function GET() {
  const denied = await authorizeApi();
  if (denied) return denied;
  const data = await prisma.pegawai.findMany({ orderBy: { nama: "asc" } });
  return NextResponse.json({ data });
}

async function save(request: Request, editing: boolean) {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  let body;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  const nip = typeof body?.nip === "string" ? body.nip.trim() : "";
  const nama = typeof body?.nama === "string" ? body.nama.trim() : "";
  const jabatan = typeof body?.jabatan === "string" ? body.jabatan.trim() : "";
  if (!nip || nip.length > 50 || !nama || nama.length > 150 || !jabatan || jabatan.length > 150 || typeof body?.penanda_tangan !== "boolean" || (editing && (!Number.isInteger(body?.id) || body.id < 1))) {
    return NextResponse.json({ error: "Lengkapi NIP, nama, dan jabatan dengan benar." }, { status: 400 });
  }
  try {
    await prisma.$transaction(async tx => {
      // Serialize changes to the single official selected for signing.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(7142026)`;
      if (body.penanda_tangan) await tx.pegawai.updateMany({ where: { penanda_tangan: true }, data: { penanda_tangan: false } });
      const data = { nip, nama, jabatan, penanda_tangan: body.penanda_tangan };
      if (editing) await tx.pegawai.update({ where: { id: body.id }, data });
      else await tx.pegawai.create({ data });
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return NextResponse.json({ error: "NIP sudah digunakan." }, { status: 409 });
      if (error.code === "P2025") return NextResponse.json({ error: "Pegawai tidak ditemukan." }, { status: 404 });
    }
    console.error("Simpan pegawai gagal", error);
    return NextResponse.json({ error: "Pegawai gagal disimpan." }, { status: 500 });
  }
}
export async function POST(request: Request) { return save(request, false); }
export async function PUT(request: Request) { return save(request, true); }
