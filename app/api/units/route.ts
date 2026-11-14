import { authorizeApi } from "@/src/lib/auth";
import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { Prisma } from "@/src/generated/prisma/client";

async function mutate(request: Request, method: "POST" | "PUT" | "DELETE") {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  let body;
  try { body = await request.json(); }
  catch { return NextResponse.json({ message: "Data tidak valid." }, { status: 400 }); }
  const nama_unit = typeof body?.nama_unit === "string" ? body.nama_unit.trim() : "";
  const penanggung_jawab = typeof body?.penanggung_jawab === "string" ? body.penanggung_jawab.trim() : "";
  if (method !== "POST" && (typeof body?.id !== "string" || !/^[1-9]\d{0,18}$/.test(body.id) || BigInt(body.id) > 9223372036854775807n)) {
    return NextResponse.json({ message: "ID divisi tidak valid." }, { status: 400 });
  }
  if (method !== "DELETE" && (!nama_unit || nama_unit.length > 150 || !penanggung_jawab || penanggung_jawab.length > 150)) {
    return NextResponse.json({ message: "Nama divisi dan penanggung jawab wajib diisi, maksimal 150 karakter." }, { status: 400 });
  }
  try {
    const data = { nama_unit, penanggung_jawab };
    if (method === "POST") await prisma.unit_pln.create({ data });
    else if (method === "PUT") await prisma.unit_pln.update({ where: { id: BigInt(body.id) }, data });
    else await prisma.unit_pln.delete({ where: { id: BigInt(body.id) } });
    return NextResponse.json({ success: true }, { status: method === "POST" ? 201 : 200 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return NextResponse.json({ message: "Nama divisi sudah digunakan." }, { status: 409 });
      if (error.code === "P2025") return NextResponse.json({ message: "Divisi tidak ditemukan." }, { status: 404 });
      if (error.code === "P2003") return NextResponse.json({ message: "Divisi masih digunakan dalam permintaan pengadaan dan tidak dapat dihapus." }, { status: 409 });
    }
    console.error("Gagal mengelola divisi:", error);
    return NextResponse.json({ message: "Gagal memproses data divisi." }, { status: 500 });
  }
}

export async function POST(request: Request) { return mutate(request, "POST"); }
export async function PUT(request: Request) { return mutate(request, "PUT"); }
export async function DELETE(request: Request) { return mutate(request, "DELETE"); }

export async function GET() {
  const denied = await authorizeApi(false);
  if (denied) return denied;
  try {
    const units = await prisma.unit_pln.findMany({
      orderBy: {
        nama_unit: "asc",
      },
    });

    return NextResponse.json({
  success: true,
  data: units.map((unit) => ({
    ...unit,
    id: unit.id.toString(),
  })),
});
  } catch (error) {
    console.error("Gagal mengambil data unit PLN:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal mengambil data unit PLN",
      },
      { status: 500 }
    );
  }
}
