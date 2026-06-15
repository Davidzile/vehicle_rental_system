import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import CustomerSidebar from "@/components/CustomerSidebar";
import { CustomerTopbar } from "@/components/CustomerTopbar";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) redirect("/auth/login");

  const role = (session.user as any).role as string;
  if (role === "ADMIN" || role === "MANAGER" || role === "OPERATOR") {
    redirect("/dashboard");
  }

  const user = session.user as any;
  const userProp = { name: user.name, email: user.email, image: user.image ?? null };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      {/* Desktop sidebar — hidden on mobile */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-slate-900 border-r border-slate-800 hidden lg:flex flex-col z-40">
        <CustomerSidebar user={userProp} />
      </aside>

      {/* Main content */}
      <div className="lg:ml-64 flex-1 flex flex-col min-h-screen">
        {/* Topbar: mobile hamburger + theme toggle (client component) */}
        <CustomerTopbar user={userProp} />
        <main className="flex-1 p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
