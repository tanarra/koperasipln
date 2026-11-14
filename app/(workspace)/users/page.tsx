import { redirect } from "next/navigation";
import { currentUser } from "@/src/lib/auth";
import prisma from "@/src/lib/prisma";
import UserManager from "./user-manager";
export default async function UsersPage() {
 const user = await currentUser();
 if (!user || user.role !== "admin") redirect("/");
 const users = await prisma.user.findMany({select:{id:true,username:true,nama:true,role:true,active:true},orderBy:{id:"asc"}});
 return <main className="p-6"><h1 className="text-2xl font-bold mb-2">Kelola User</h1><p className="mb-6">Admin memiliki akses penuh. Pimpinan dapat melihat data pengadaan.</p><UserManager users={users}/></main>;
}
