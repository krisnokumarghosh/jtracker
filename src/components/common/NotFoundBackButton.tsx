"use client";

import { useRouter } from "next/navigation";

export default function NotFoundBackButton() {
  const router = useRouter();

  const handleBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <button
      type="button"
      onClick={handleBack}
      className="inline-block rounded-full bg-neutral-200 px-5 py-3 text-sm font-medium text-black outline-none transition-[transform,background-color] duration-200 hover:bg-white focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95 cursor-pointer"
    >
      Go back
    </button>
  );
}

