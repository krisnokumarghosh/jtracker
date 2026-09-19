import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { getUserSession } from "@/lib/core/session";
import { redirect } from "next/navigation";
import { ReactNode } from "react";

const DashboardLayout = async ({ children }: { children: ReactNode }) => {
  const rawUser = await getUserSession();
  if (!rawUser) redirect("/login");

  return (
    <div className="min-h-screen">
      <DashboardSidebar
        user={{
          name: rawUser.name,
          email: rawUser.email,
          image: rawUser.image,
        }}
      />
      <main className="md:pl-64">{children}</main>
    </div>
  );
};

export default DashboardLayout;