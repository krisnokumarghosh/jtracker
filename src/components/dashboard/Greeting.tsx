"use client";

// Dashboard home-er title: "Good evening, Krisno". Age eta home page-er hero-te chhilo.
// Shudhu shei kotha gulo, jegulo nam-er age boshle thik shonay.
const GREETINGS = {
  morning: ["Good morning", "Morning", "Rise and shine"],
  afternoon: ["Good afternoon", "Afternoon", "Welcome back"],
  evening: ["Good evening", "Evening", "Good to see you"],
  night: ["Working late", "Burning the midnight oil", "Good evening"],
};

// Ei function ta niche inline script hishebe-o browser-e jay, tai er vitor theke
// baire-r kono variable ba function use kora jabe na.
function getGreeting(greetings: typeof GREETINGS, name: string | null) {
  const now = new Date();
  const hour = now.getHours();

  // Kon shomoy, sheta ager bujhe nei
  let period: "morning" | "afternoon" | "evening" | "night";
  if (hour < 5) period = "night";
  else if (hour < 12) period = "morning";
  else if (hour < 17) period = "afternoon";
  else if (hour < 22) period = "evening";
  else period = "night";

  const list = greetings[period];

  // Aj-er tarikh + shomoy, jeta diye random fix hobe (ekii text dile shobshomoy ekii number)
  const seed = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}-${period}`;
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 1000003;
  }

  const phrase = list[hash % list.length];
  return name ? `${phrase}, ${name}` : phrase;
}

// Script-er bhitore lekha nirapode bosano: "</script>" ba "<!--" thakleo script bhangbe na
function inline(value: unknown) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

// Page ta server-e bane, tai HTML-e thake server-er ghori-r greeting. Porer script ta
// prothom paint-er agei user-er nijer shomoy onujayi bodle dey, tai lekha ta chokher shamne
// bodlay na. Sidebar theke ashle (client-e bane) shoja browser-er shomoy-i nay.
export function Greeting({ name }: { name?: string }) {
  const who = name || null;
  const script = `document.currentScript.previousElementSibling.textContent=(${getGreeting.toString()})(${inline(GREETINGS)},${inline(who)})`;

  return (
    <>
      <span suppressHydrationWarning>{getGreeting(GREETINGS, who)}</span>
      {/* span-er thik porei thakte hobe */}
      <script
        suppressHydrationWarning
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        dangerouslySetInnerHTML={{ __html: script }}
      />
    </>
  );
}
