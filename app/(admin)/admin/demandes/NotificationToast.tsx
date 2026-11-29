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

    if (success === "approved") {
      toast.success("Établissement approuvé !", {
        description: "L'établissement a été créé avec succès.",
      });

      hasDisplayed.current = true;
    }

    if (error === "approval") {
      toast.error("Échec de l'approbation", {
        description: "Une erreur est survenue pendant le traitement.",
      });

      hasDisplayed.current = true;
    }

    if (error === "invalid") {
      toast.error("Demande invalide.");
      hasDisplayed.current = true;
    }

    if (hasDisplayed.current) {
      router.replace("/admin/demandes", { scroll: false });
    }
    if (success === "rejected") {
      toast.success("Demande rejetée", {
        description: "Le motif du rejet a bien été enregistré.",
      });
    }

    if (error === "note") {
      toast.error("Motif obligatoire", {
        description: "Veuillez expliquer pourquoi vous rejetez cette demande.",
      });
    }

    if (error === "processed") {
      toast.error("Cette demande a déjà été traitée.");
    }

    if (error === "rejection") {
      toast.error("Une erreur est survenue pendant le rejet.");
    }
  }, [success, error, router]);

  return null;
}
