import { redirect } from "next/navigation";
import { currentUser } from "@/src/lib/auth";
import AppShell from "@/app/components/app-shell";
export default async function WorkspaceLayout({ children }: { children: React.ReactNode }) {
 const user = await currentUser();
 if (!user) redirect("/login");
 return <AppShell user={user}>{children}</AppShell>;
}
