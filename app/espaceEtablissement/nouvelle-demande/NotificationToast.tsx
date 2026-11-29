
"use client";

import { useEffect } from "react";
import { toast } from "sonner";

type NotificationToastProps = {
  success?: string;
  error?: string;
};

export default function NotificationToast({
  success,
  error,
}: NotificationToastProps) {
  useEffect(() => {
    if (success === "1") {
      toast.success("Demande enregistrée avec succès !", {
        description:
          "L'administration Scolia examinera votre demande.",
      });
    }

    if (error === "required") {
      toast.error("Informations manquantes", {
        description:
          "Veuillez renseigner le nom et la ville de l'établissement.",
      });
    }
  }, [success, error]);

  return null;
}
