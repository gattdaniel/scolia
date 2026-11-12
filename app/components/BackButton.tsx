"use client";

import { useRouter } from "next/navigation";

export default function BackButton({
  fallbackHref = "/recherche",
  children = "Retour aux résultats",
}: {
  fallbackHref?: string;
  children?: React.ReactNode;
}) {
  const router = useRouter();

  function retour() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(fallbackHref);
    }
  }

  return (
    <button
      type="button"
      onClick={retour}
      className="mb-2 inline-flex items-center gap-2 text-xs font-medium text-[#31547F] hover:text-[#1764E8]"
    >
      <span aria-hidden="true">←</span>
      {children}
    </button>
  );
}
