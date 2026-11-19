import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/core/session";
import { getApplications } from "@/lib/api/application";
import { buildWeeklyApplicationData, calculateApplicationStats } from "@/lib/utils/ApplicationStats";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { WeeklyApplicationsChart } from "@/components/dashboard/WeeklyApplicationChart";
import { ApplicationCalendar } from "@/components/dashboard/ApplicationCalender";


const DashHomePage = async () => {
  const user = await getUserSession();
  if (!user) redirect("/login");

  const { applications } = await getApplications(1, 1000);
  const stats = calculateApplicationStats(applications);
  const weeklyData = buildWeeklyApplicationData(applications);

  return (
    <div className="px-4 pb-24 pt-6 sm:px-6 sm:pb-10 sm:pt-10 lg:px-8">
      <DashboardStats stats={stats} />

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="min-w-0 lg:col-span-3">
          <WeeklyApplicationsChart data={weeklyData} />
        </div>
        <div className="mb-5 min-w-0 md:mb-0 lg:col-span-2">
          <ApplicationCalendar applications={applications} />
        </div>
      </div>
    </div>
  );
};

export default DashHomePage;