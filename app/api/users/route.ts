import { NextResponse } from "next/server";
import { Prisma } from "@/src/generated/prisma/client";
import { authorizeApi, currentUser } from "@/src/lib/auth";
import { hashPassword } from "@/src/lib/password";
import prisma from "@/src/lib/prisma";
async function save(request:Request, editing:boolean) {
 const denied=await authorizeApi(true,true); if(denied) return denied;
 let body;try{body=await request.json();}catch{return NextResponse.json({error:"Data tidak valid."},{status:400});}
 const username=typeof body?.username==="string"?body.username.trim().toLowerCase():"";
 const nama=typeof body?.nama==="string"?body.nama.trim():"";
 const password=typeof body?.password==="string"?body.password:"";
 const role=body?.role;const active=body?.active;const id=body?.id;
 if(!/^[a-z0-9_.-]{1,50}$/.test(username)||!nama||nama.length>150||!["admin","pimpinan"].includes(role)||typeof active!=="boolean"||((!editing||password!=="")&&(password.length<6||password.length>128))||(editing&&(!Number.isInteger(id)||id<1))) return NextResponse.json({error:"Periksa isian. Password minimal 6 karakter; username hanya huruf, angka, titik, garis bawah, atau strip."},{status:400});
 const self=await currentUser();
 if(editing&&self?.id===id&&(!active||role!=="admin")) return NextResponse.json({error:"Akun sendiri harus tetap menjadi admin aktif."},{status:400});
 try {
 await prisma.$transaction(async tx=>{
 const data={username,nama,role,active,...(password?{password:hashPassword(password)}:{})};
 if(editing){await tx.user.update({where:{id},data});if(password||!active) await tx.userSession.deleteMany({where:{userId:id}});}
 else await tx.user.create({data:{...data,password:hashPassword(password)}});
 });return NextResponse.json({ok:true});
 }catch(error){if(error instanceof Prisma.PrismaClientKnownRequestError){if(error.code==="P2002")return NextResponse.json({error:"Username sudah digunakan."},{status:409});if(error.code==="P2025")return NextResponse.json({error:"User tidak ditemukan."},{status:404});}console.error("User save failed",error);return NextResponse.json({error:"User gagal disimpan."},{status:500});}
}
export async function POST(request:Request){return save(request,false);}
export async function PUT(request:Request){return save(request,true);}
