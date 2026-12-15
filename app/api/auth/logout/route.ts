import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/src/lib/prisma";
import { sameOrigin, SESSION_COOKIE, tokenHash } from "@/src/lib/auth";
const redirectTo = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path } });
export async function POST(request: Request) {
 if (!await sameOrigin()) return NextResponse.json({error:"Permintaan tidak valid."},{status:403});
 const store = await cookies(); const token = store.get(SESSION_COOKIE)?.value;
 if (token) await prisma.userSession.deleteMany({where:{token:tokenHash(token)}});
 store.delete(SESSION_COOKIE);
 return redirectTo("/login");
}
