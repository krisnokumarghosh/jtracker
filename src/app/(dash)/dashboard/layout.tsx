import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardNav } from "@/components/dashboard/DashboardNav";
import { getUserSession } from "@/lib/core/session";
import { redirect } from "next/navigation";
import { ReactNode } from "react";

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  const rawUser = await getUserSession();
  if (!rawUser) redirect("/login");

  const user = {
    name: rawUser.name,
    email: rawUser.email,
    image: rawUser.image,
  };

  return (
    <div className="min-h-screen">
      <DashboardSidebar user={user} />
      <div className="flex min-h-screen flex-col md:pl-64">
        <DashboardNav user={user} />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};

export default DashboardLayout;