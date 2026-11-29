"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/lib/auth-client";

const navigation = [
  { href: "/admin", label: "Tableau de bord", icon: "▦" },
  {
    href: "/admin/etablissements",
    label: "Établissements",
    icon: "⌂",
  },
  {
    href: "/admin/demandes",
    label: "Demandes de création",
    icon: "▤",
  },
  {
    href: "/admin/rattachements",
    label: "Rattachements",
    icon: "♙",
  },
  {
    href: "/admin/produits",
    label: "Produits",
    icon: "▣",
  },
  {
    href: "/admin/referentiel/categories",
    label: "Référentiel",
    icon: "▤",
  },
  {
    href: "/admin/approvisionnements",
    label: "Approvisionnements",
    icon: "▤",
  },
  {
    href: "/admin/reservations",
    label: "Réservations",
    icon: "▣",
  },
  {
    href: "/admin/parametres-commerciaux",
    label: "Paramètres commerciaux",
    icon: "⚙",
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useSession();

  const nomUtilisateur = session?.user?.name || "Administrateur";
  const initiale = nomUtilisateur.charAt(0).toUpperCase();

  async function deconnecter() {
    await signOut();
    router.push("/connexion");
    router.refresh();
  }

  return (
    <aside className="z-40 flex w-full shrink-0 flex-col bg-[#102D63] text-white lg:fixed lg:inset-y-0 lg:left-0 lg:h-screen lg:w-64 lg:overflow-y-auto">
      {/* Logo */}
      <div className="border-b border-white/10 px-6 py-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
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
          Espace administration
        </p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-3 py-6">
        <p className="mb-4 hidden px-3 text-[10px] font-bold uppercase tracking-widest text-blue-300 lg:block">
          Menu principal
        </p>

        <div className="flex gap-2 overflow-x-auto lg:flex-col">
          {navigation.map((lien) => {
            const actif =
              lien.href === "/admin"
                ? pathname === "/admin"
                : pathname === lien.href ||
                  pathname.startsWith(`${lien.href}/`);

            return (
              <Link
                key={lien.href}
                href={lien.href}
                aria-current={actif ? "page" : undefined}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  actif
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="w-5 text-center text-lg" aria-hidden="true">
                  {lien.icon}
                </span>

                {lien.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Profil et déconnexion */}
      <div className="hidden border-t border-white/10 p-4 lg:block">
        <div className="flex items-center gap-3 rounded-xl bg-white/10 p-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFB629] font-bold text-[#102D63]">
            {isPending ? "…" : initiale}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold">
              {isPending ? "Chargement..." : nomUtilisateur}
            </p>

            <p className="text-xs text-blue-200">Administrateur Scolia</p>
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
  );
}
