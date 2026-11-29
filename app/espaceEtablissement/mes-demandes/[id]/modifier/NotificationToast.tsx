"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export default function NotificationToast() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const hasDisplayed = useRef(false);

  const success = searchParams.get("success");
  const error = searchParams.get("error");

  useEffect(() => {
    if (hasDisplayed.current) return;

    if (success === "resubmitted") {
      toast.success("Demande renvoyée avec succès !", {
        description:
          "Votre demande est de nouveau en attente d'examen par l'administration Scolia.",
      });

      hasDisplayed.current = true;
    }

    if (error === "not-editable") {
      toast.error("Modification impossible", {
        description: "Cette demande n'est plus disponible pour modification.",
      });

      hasDisplayed.current = true;
    }

    if (error === "invalid") {
      toast.error("Identifiant de demande invalide.");
      hasDisplayed.current = true;
    }

    if (hasDisplayed.current) {
      router.replace("/espaceEtablissement/mes-demandes", {
        scroll: false,
      });
    }
  }, [success, error, router]);

  return null;
}
