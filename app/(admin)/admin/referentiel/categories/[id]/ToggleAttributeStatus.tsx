"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toggleAttributeStatus } from "../actions";

type Props = {
  id: string;
  isActive: boolean;
};

export default function ToggleAttributeStatus({ id, isActive }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleToggle() {
    setLoading(true);
    setMessage("");

    try {
      const result = await toggleAttributeStatus(id);

      if (result.success) {
        router.refresh();
      } else {
        setMessage(result.message);
      }
    } catch {
      setMessage("Impossible de modifier le statut.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className={`rounded-lg border px-3 py-2 text-xs font-bold transition disabled:opacity-50 ${
          isActive
            ? "border-red-100 text-red-600 hover:bg-red-50"
            : "border-emerald-100 text-emerald-700 hover:bg-emerald-50"
        }`}
      >
        {loading ? "Traitement..." : isActive ? "Désactiver" : "Réactiver"}
      </button>

      {message && <p className="mt-2 text-xs text-red-600">{message}</p>}
    </div>
  );
}
