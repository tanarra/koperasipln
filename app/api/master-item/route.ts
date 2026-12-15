import { NextRequest, NextResponse } from "next/server";
import { authorizeApi } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";

export async function GET(request: NextRequest) {
  const denied = await authorizeApi(false);
  if (denied) return denied;

  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!query) return NextResponse.json({ success: true, data: [] });

  try {
    const items = await prisma.masterItemBarang.findMany({
      where: { nama_item: { startsWith: query, mode: "insensitive" } },
      orderBy: { nama_item: "asc" },
      take: 8,
    });

    return NextResponse.json({
      success: true,
      data: items.map((item) => ({
        id: item.id.toString(),
        nama_item: item.nama_item,
        spesifikasi_item: item.spesifikasi_item,
        jenis_item: item.jenis_item,
        referencePrice: item.referencePrice?.toString() ?? "",
      })),
    });
  } catch (error) {
    console.error("Gagal mencari master barang:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil master barang." },
      { status: 500 }
    );
  }
}
