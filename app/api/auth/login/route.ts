import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/src/lib/prisma";
import { sameOrigin, SESSION_COOKIE, tokenHash } from "@/src/lib/auth";
import { verifyPassword } from "@/src/lib/password";
export async function POST(request: Request) {
 if (!await sameOrigin()) return NextResponse.json({error:"Permintaan tidak valid."},{status:403});
 const form = await request.formData();
 const username = String(form.get("username") || "").trim().toLowerCase();
 const password = String(form.get("password") || "");
 if (!username || username.length > 50 || !password || password.length > 128) return NextResponse.redirect(new URL("/login?error=1",request.url),303);
 const user = await prisma.user.findUnique({where:{username}});
 // Also hash failed usernames to avoid an obvious timing difference.
 const fallback = "00000000000000000000000000000000:" + "00".repeat(64);
 const valid = verifyPassword(password, user?.password ?? fallback);
 if (!user || !valid || !user.active) return NextResponse.redirect(new URL("/login?error=1",request.url),303);
 const token = randomBytes(32).toString("hex");
 const expiresAt = new Date(Date.now()+8*60*60*1000);
 await prisma.userSession.deleteMany({where:{userId:user.id,expiresAt:{lt:new Date()}}});
 await prisma.userSession.create({data:{token:tokenHash(token),userId:user.id,expiresAt}});
 (await cookies()).set(SESSION_COOKIE,token,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",expires:expiresAt});
 return NextResponse.redirect(new URL("/",request.url),303);
}
