import { NextResponse } from "next/server";
import { authorizeApi } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";
import { DEADLINE_STAGES } from "@/src/lib/deadline";

export async function PUT(request: Request) {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  let body;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Data tidak valid." }, { status: 400 }); }
  const values = body?.settings;
  if (!Array.isArray(values) || values.length !== DEADLINE_STAGES.length ||
    DEADLINE_STAGES.some(status => values.filter(v => v?.status === status).length !== 1) ||
    values.some(v => !Number.isInteger(v?.days) || v.days < 1 || v.days > 3650)) {
    return NextResponse.json({ error: "Isi seluruh tahap dengan jumlah hari antara 1 dan 3650." }, { status: 400 });
  }
  try {
    await prisma.$transaction(values.map(({ status, days }: { status: string; days: number }) =>
      prisma.deadlineSetting.upsert({ where: { status }, create: { status, days }, update: { days } })));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Gagal menyimpan deadline", error);
    return NextResponse.json({ error: "Pengaturan deadline gagal disimpan." }, { status: 500 });
  }
}
