import { authorizeApi } from "@/src/lib/auth";
import { NextResponse } from "next/server";
import { readFile } from "fs/promises";
import path from "path";
import prisma from "@/src/lib/prisma";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  const denied = await authorizeApi(false);
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ success: false, message: "ID permintaan tidak valid." }, { status: 400 });
    }

    const kontrak = await prisma.kontrak_pengadaan.findUnique({
      where: { permintaan_id: BigInt(id) },
      select: { dokumen_nama_file: true, dokumen_path: true, dokumen_mime: true },
    });
    if (!kontrak?.dokumen_path || !kontrak.dokumen_nama_file) {
      return NextResponse.json({ success: false, message: "Dokumen kontrak tidak ditemukan." }, { status: 404 });
    }

    const fullPath = path.resolve(process.cwd(), kontrak.dokumen_path);
    const uploadFolder = path.resolve(process.cwd(), "uploads", "kontrak");
    if (!fullPath.startsWith(`${uploadFolder}${path.sep}`)) {
      return NextResponse.json({ success: false, message: "Lokasi dokumen tidak valid." }, { status: 400 });
    }

    const file = await readFile(fullPath);
    return new Response(new Uint8Array(file), {
      headers: {
        "Content-Type": kontrak.dokumen_mime || "application/octet-stream",
        "Content-Length": String(file.byteLength),
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(kontrak.dokumen_nama_file)}`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Gagal mengunduh dokumen kontrak:", error);
    return NextResponse.json({ success: false, message: "Gagal mengunduh dokumen kontrak." }, { status: 500 });
  }
}
