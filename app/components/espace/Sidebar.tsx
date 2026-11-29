"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";

const groupes = [
  {
    titre: "Menu principal",
    liens: [
      {
        href: "/espace-etablissement",
        label: "Tableau de bord",
        icon: "▦",
      },
    ],
  },
  {
    titre: "Gestion pédagogique",
    liens: [
      {
        href: "/espace-etablissement/classes",
        label: "Classes",
        icon: "▤",
      },
      {
        href: "/espace-etablissement/matieres",
        label: "Matières",
        icon: "▧",
      },
      {
        href: "/espace-etablissement/listes",
        label: "Listes de fournitures",
        icon: "▣",
      },
    ],
  },
  {
    titre: "Gestion de l'établissement",
    liens: [
      {
        href: "/espace-etablissement/etablissement",
        label: "Mon établissement",
        icon: "⌂",
      },
      {
        href: "/espace-etablissement/enseignants",
        label: "Mes enseignants",
        icon: "♙",
      },
    ],
  },
  {
    titre: "Communication",
    liens: [
      {
        href: "/espace-etablissement/contributions",
        label: "Contributions",
        icon: "▤",
      },
      {
        href: "/espace-etablissement/publications",
        label: "Publications",
        icon: "▣",
      },
      {
        href: "/espace-etablissement/notifications",
        label: "Notifications",
        icon: "♧",
      },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [menuOuvert, setMenuOuvert] = useState(false);

  const nomUtilisateur = session?.user?.name || "Utilisateur";
  const initiale = nomUtilisateur.charAt(0).toUpperCase();

  async function deconnecter() {
    await signOut();
    router.push("/connexion");
    router.refresh();
  }

  function fermerMenu() {
    setMenuOuvert(false);
  }

  return (
    <>
      {/* Barre supérieure mobile */}
      <header className="sticky top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:hidden">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl font-extrabold tracking-tight text-[#102D63]">
            Scolia
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setMenuOuvert(!menuOuvert)}
          aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={menuOuvert}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-2xl text-[#102D63] hover:bg-slate-100"
        >
          {menuOuvert ? "✕" : "☰"}
        </button>
      </header>

      {/* Fond sombre mobile */}
      {menuOuvert && (
        <button
          type="button"
          aria-label="Fermer le menu"
          onClick={fermerMenu}
          className="fixed inset-x-0 bottom-0 top-16 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-16 z-50 flex h-[calc(100vh-4rem)] w-64 flex-col overflow-y-auto bg-[#102D63] text-white transition-transform duration-300 lg:top-0 lg:h-screen lg:translate-x-0 ${
          menuOuvert ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="border-b border-white/10 px-6 py-6">
          <Link
            href="/"
            onClick={fermerMenu}
            className="flex shrink-0 items-center gap-2"
          >
            <svg
              viewBox="0 0 40 40"
              fill="none"
              className="h-9 w-9"
              aria-hidden="true"
            >
              <path d="M4 12.5L20 4L36 12.5L20 21L4 12.5Z" fill="#0352E6" />
              <path
                d="M8 17V27C15 31.5 25 31.5 32 27V17L20 23.5L8 17Z"
                fill="#07124F"
              />
              <path
                d="M36 13V25"
                stroke="#FFB629"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <circle cx="36" cy="27.5" r="2" fill="#FFB629" />
            </svg>

            <span className="text-2xl font-extrabold tracking-tight text-white">
              Scolia
            </span>
          </Link>

          <p className="mt-2 pl-11 text-xs text-blue-200">
            Espace établissement
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-6 px-3 py-6">
          {groupes.map((groupe) => (
            <div key={groupe.titre}>
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-widest text-blue-300">
                {groupe.titre}
              </p>

              <div className="space-y-2">
                {groupe.liens.map((lien) => {
                  const actif =
                    pathname === lien.href ||
                    (lien.href !== "/espace-etablissement" &&
                      pathname.startsWith(lien.href + "/"));

                  return (
                    <Link
                      key={lien.href}
                      href={lien.href}
                      onClick={fermerMenu}
                      aria-current={actif ? "page" : undefined}
                      className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                        actif
                          ? "bg-white/15 text-white shadow-sm"
                          : "text-blue-100 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span
                        className="w-5 text-center text-lg"
                        aria-hidden="true"
                      >
                        {lien.icon}
                      </span>
                      {lien.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Profil et déconnexion */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFB629] font-bold text-[#102D63]">
              {isPending ? "…" : initiale}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">
                {isPending ? "Chargement..." : nomUtilisateur}
              </p>
              <p className="text-xs text-blue-200">Espace établissement</p>
            </div>
          </div>

          <button
            type="button"
            onClick={deconnecter}
            className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-blue-100 transition hover:bg-white/10 hover:text-white"
          >
            <span aria-hidden="true">↪</span>
            Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
}
