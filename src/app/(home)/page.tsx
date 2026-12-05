import Hero from "@/components/home/Hero";
import ClaudeDemo from "@/components/home/ClaudeDemo";
import DashboardPreview from "@/components/home/DashboardPreview";
import HowItWorks from "@/components/home/HowItWorks";

export default async function Home() {
  return (
    <div>
      <Hero />
      <ClaudeDemo />
      <DashboardPreview />
      <HowItWorks />
    </div>
  );
}
