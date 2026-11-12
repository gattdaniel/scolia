"use client";

import { useRouter } from "next/navigation";

export default function TriSelect({
  tri,
  params,
}: {
  tri: string;
  params: Record<string, string>;
}) {
  const router = useRouter();

  return (
    <label className="flex items-center gap-2 text-xs text-ink">
      <span className="font-medium">Trier par :</span>
      <select
        value={tri}
        onChange={(e) => {
          const suite = new URLSearchParams(params);
          suite.set("tri", e.target.value);
          router.push(`/recherche?${suite.toString()}`);
        }}
        className="rounded-xl border border-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-navy shadow-sm focus:border-brand focus:outline-none"
      >
        <option value="recent">Plus récent</option>
        <option value="ancien">Plus ancien</option>
        <option value="ecole">École (A–Z)</option>
      </select>
    </label>
  );
}
