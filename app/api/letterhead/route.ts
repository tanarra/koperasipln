import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { authorizeApi } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";

export const runtime = "nodejs";
const settingKey = "letterheadImage";
const uploadDir = path.join(process.cwd(), "public", "uploads", "letterhead");
const maxBytes = 5 * 1024 * 1024;
const types = new Map([
  ["image/png", ".png"],
  ["image/jpeg", ".jpg"],
  ["image/webp", ".webp"],
]);

export async function GET() {
  const denied = await authorizeApi();
  if (denied) return denied;
  const setting = await prisma.appSetting.findUnique({ where: { key: settingKey } });
  return NextResponse.json({ imageUrl: setting?.value ?? null });
}

export async function PUT(request: Request) {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "Data unggahan tidak valid." }, { status: 400 }); }
  const file = form.get("image");
  if (!(file instanceof File) || !types.has(file.type) || file.size === 0 || file.size > maxBytes) {
    return NextResponse.json({ error: "Pilih gambar PNG, JPG, atau WebP maksimal 5 MB." }, { status: 400 });
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const validSignature = file.type === "image/png" ? bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    : file.type === "image/jpeg" ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9
      : bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP";
  if (!validSignature) return NextResponse.json({ error: "Isi file tidak sesuai dengan format gambar." }, { status: 400 });

  const filename = `${randomUUID()}${types.get(file.type)}`;
  const imageUrl = `/uploads/letterhead/${filename}`;
  try {
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), bytes, { flag: "wx" });
    const previous = await prisma.appSetting.findUnique({ where: { key: settingKey } });
    await prisma.appSetting.upsert({ where: { key: settingKey }, create: { key: settingKey, value: imageUrl }, update: { value: imageUrl } });
    if (previous?.value.startsWith("/uploads/letterhead/")) {
      await unlink(path.join(uploadDir, path.basename(previous.value))).catch(() => undefined);
    }
    return NextResponse.json({ imageUrl });
  } catch (error) {
    await unlink(path.join(uploadDir, filename)).catch(() => undefined);
    console.error("Gagal menyimpan gambar kop surat", error);
    return NextResponse.json({ error: "Gambar kop surat gagal disimpan." }, { status: 500 });
  }
}

export async function DELETE() {
  const denied = await authorizeApi(true);
  if (denied) return denied;
  const setting = await prisma.appSetting.findUnique({ where: { key: settingKey } });
  await prisma.appSetting.deleteMany({ where: { key: settingKey } });
  if (setting?.value.startsWith("/uploads/letterhead/")) {
    await unlink(path.join(uploadDir, path.basename(setting.value))).catch(() => undefined);
  }
  return NextResponse.json({ imageUrl: null });
}
