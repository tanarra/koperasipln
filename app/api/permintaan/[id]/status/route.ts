import { authorizeApi } from "@/src/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";

type Context = {
  params: Promise<{ id: string }>;
};

type StatusTujuan = "Penawaran Dikirim" | "Proses Belanja Barang/Jasa" | "Penagihan" | "Sudah Dibayar" | "Pekerjaan Selesai";

function tanggalJakartaHariIni() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);

  return new Date(Date.UTC(year, month - 1, day));
}

export async function POST(
  request: NextRequest,
  { params }: Context
) {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  try {
    const { id } = await params;

    if (!/^\d+$/.test(id)) {
      return NextResponse.json(
        { success: false, message: "ID permintaan tidak valid." },
        { status: 400 }
      );
    }

    const requestId = BigInt(id);
    const body = await request.json();
    const statusTujuan = body.status as StatusTujuan;

    if (!["Penawaran Dikirim", "Proses Belanja Barang/Jasa", "Penagihan", "Sudah Dibayar", "Pekerjaan Selesai"].includes(statusTujuan)) {
      return NextResponse.json(
        { success: false, message: "Status tujuan tidak valid." },
        { status: 400 }
      );
    }

    const hasil = await prisma.$transaction(async (tx) => {
      const permintaan = await tx.permintaan_pengadaan.findUnique({
        where: { id: requestId },
        include: {
          surat_penawaran: true,
          kontrak_pengadaan: true,
        },
      });

      if (!permintaan) {
        throw new Error("NOT_FOUND:Data permintaan tidak ditemukan.");
      }

      const surat = permintaan.surat_penawaran;

      if (!surat) {
        throw new Error(
          "INVALID:Surat penawaran belum dibuat."
        );
      }

      if (statusTujuan === "Penawaran Dikirim") {
        const statusSebelumnyaValid = [
          "Penawaran Dibuat",
          "Penawaran Harga Dibuat",
        ].includes(permintaan.status);

        if (!statusSebelumnyaValid) {
          throw new Error(
            "INVALID:Status harus Penawaran Dibuat sebelum ditandai dikirim."
          );
        }

        if (surat.status !== "Draft") {
          throw new Error(
            "INVALID:Surat tidak lagi berstatus Draft. Periksa status pengiriman surat."
          );
        }

        const tanggalKirim = tanggalJakartaHariIni();

        await tx.surat_penawaran.update({
          where: { id: surat.id },
          data: {
            status: "Surat Terkirim",
            tanggal_dikirim: tanggalKirim,
          },
        });
      }

      if (statusTujuan === "Proses Belanja Barang/Jasa") {
        if (permintaan.status !== "Kontrak Dibuat") {
          throw new Error("INVALID:Kontrak harus dibuat sebelum proses belanja.");
        }
        if (!permintaan.kontrak_pengadaan) {
          throw new Error("INVALID:Data kontrak belum disimpan.");
        }
      }

      if (statusTujuan === "Penagihan") {
        if (permintaan.status !== "Barang Terkirim") {
          throw new Error("INVALID:Barang harus dikirim sebelum proses penagihan.");
        }
        if (!permintaan.kontrak_pengadaan) {
          throw new Error("INVALID:Data kontrak belum disimpan.");
        }
      }

      if (statusTujuan === "Sudah Dibayar" && permintaan.status !== "Penagihan") {
        throw new Error("INVALID:Status harus Penagihan sebelum ditandai sudah dibayar.");
      }

      if (statusTujuan === "Pekerjaan Selesai" && permintaan.status !== "Sudah Dibayar") {
        throw new Error("INVALID:Tagihan harus ditandai sudah dibayar sebelum pekerjaan diselesaikan.");
      }

      // Pastikan status belum berubah oleh proses lain.
      const updatePermintaan = await tx.permintaan_pengadaan.updateMany({
        where: {
          id: requestId,
          status: permintaan.status,
        },
        data: {
          status: statusTujuan,
        },
      });

      if (updatePermintaan.count !== 1) {
        throw new Error(
          "CONFLICT:Status permintaan baru saja berubah. Muat ulang Dashboard."
        );
      }

      // changedAt akan diisi otomatis oleh default pada model riwayat.
      await tx.procurementStatusHistory.create({
        data: {
          requestId,
          status: statusTujuan,
        },
      });

      return { status: statusTujuan };
    });

    return NextResponse.json({
      success: true,
      message: ({
        "Penawaran Dikirim": "Penawaran berhasil ditandai telah dikirim.",
        "Proses Belanja Barang/Jasa": "Proses belanja berhasil dimulai.",
        Penagihan: "Proses penagihan berhasil dimulai.",
        "Sudah Dibayar": "Tagihan berhasil ditandai sudah dibayar.",
        "Pekerjaan Selesai": "Pekerjaan berhasil ditandai selesai.",
      } as Record<StatusTujuan, string>)[hasil.status],
      data: hasil,
    });
  } catch (error) {
    console.error("API perubahan status pengadaan:", error);

    const message =
      error instanceof Error ? error.message : "Terjadi kesalahan server.";

    if (message.startsWith("NOT_FOUND:")) {
      return NextResponse.json(
        { success: false, message: message.replace("NOT_FOUND:", "") },
        { status: 404 }
      );
    }

    if (message.startsWith("INVALID:")) {
      return NextResponse.json(
        { success: false, message: message.replace("INVALID:", "") },
        { status: 400 }
      );
    }

    if (message.startsWith("CONFLICT:")) {
      return NextResponse.json(
        { success: false, message: message.replace("CONFLICT:", "") },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Gagal memperbarui status permintaan pengadaan.",
      },
      { status: 500 }
    );
  }
}
