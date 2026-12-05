import { redirect } from "next/navigation";
import { getUserSession } from "@/lib/core/session";
import { getApplications } from "@/lib/api/application";
import {
  MAX_WEEKS,
  buildWeeklyApplicationData,
  calculateApplicationStats,
} from "@/lib/utils/ApplicationStats";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { Greeting } from "@/components/dashboard/Greeting";
import { WeeklyApplicationsChart } from "@/components/dashboard/WeeklyApplicationChart";
import { ApplicationCalendar } from "@/components/dashboard/ApplicationCalender";
import { FollowUpPanel, ProgressPanel, UpcomingPanel } from "@/components/dashboard/HomePanels";
import { getProgress, toDateKey } from "@/lib/utils/homeLists";

export const metadata = {
  title: "Home | JTracker",
  description: "An overview of your job search",
};

const DashHomePage = async () => {
  const user = await getUserSession();
  if (!user) redirect("/login");

  const firstName = user.name?.trim().split(/\s+/)[0];
  const { applications } = await getApplications(1, 1000);
  const stats = calculateApplicationStats(applications);
  const weeklyData = buildWeeklyApplicationData(applications, MAX_WEEKS);
  const serverToday = toDateKey(new Date());

  // Breakpoint gulo screen na, page-er nijer width dekhe (@container),
  // karon md theke sidebar 256px jayga niye ney.
  // md:py-3: title panel ta Applications page-er moto sidebar-er soman line-e thake.
  //
  // Shob panel ek grid-e: upore chart (2 column) ar calendar, niche soman lomba 3 ta panel.
  // Tai shob faka jayga ek line-e mile. min-h sidebar-er soman, boro screen-e dui row-i
  // baki jayga bhag kore ney, ar choto window-te chapa na pore page scroll kore.
  // Upcoming calendar-er niche, kintu phone-e shobar age (order).
  // Layout bodlale home/loading.tsx-eo bodlate hobe.
  return (
    <div className="@container px-4 pt-6 pb-24 sm:px-6 md:py-3 lg:px-8">
      <div className="flex flex-col gap-4 md:min-h-[calc(100dvh-1.5rem)]">
        {/* "Good evening, Krisno": user-er nijer ghori onujayi */}
        <DashboardStats title={<Greeting name={firstName} />} stats={stats} />

        <div className="grid flex-1 grid-cols-1 gap-4 @2xl:grid-cols-2 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_20rem] @min-[69rem]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_22rem]">
          <WeeklyApplicationsChart data={weeklyData} className="@2xl:col-span-2" />
          <ApplicationCalendar applications={applications} className="@max-4xl:order-1" />

          <ProgressPanel items={getProgress(applications)} total={applications.length} />
          <FollowUpPanel
            applications={applications}
            serverToday={serverToday}
            className="@4xl:min-h-72"
          />
          <UpcomingPanel
            applications={applications}
            serverToday={serverToday}
            className="@max-2xl:-order-1 @2xl:@max-4xl:order-1 @4xl:min-h-72"
          />
        </div>
      </div>
    </div>
  );
};

export default DashHomePage;
