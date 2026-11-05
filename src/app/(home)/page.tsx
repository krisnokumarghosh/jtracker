import Hero from "@/components/home/Hero";
import { getUserName } from "@/lib/utils/GetUserName";

export default async function Home() {
  const userName = await getUserName()
  return (
    <div>
      <Hero userName={userName} />
    </div>
  );
}