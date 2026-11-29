"use client";

import { useState } from "react";
import { toast } from "sonner";
import { toggleCategoryStatus } from "./actions";

type Props = {
  id: string;
  isActive: boolean;
};

export default function ToggleCategoryStatus({ id, isActive }: Props) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleToggle() {
    setIsLoading(true);

    try {
      const result = await toggleCategoryStatus(id);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isLoading}
      className={`rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
        isActive
          ? "bg-red-50 text-red-600 hover:bg-red-100"
          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
      }`}
    >
      {isLoading ? "Traitement..." : isActive ? "Désactiver" : "Activer"}
    </button>
  );
}
