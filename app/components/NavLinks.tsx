"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Accueil" },
  { href: "/etablissement", label: "Établissements" },
  { href: "/about", label: "À propos" },
  { href: "/faqs", label: "FAQ" },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-stretch gap-8 self-stretch text-sm font-semibold text-ink md:flex">
      {links.map(({ href, label }) => {
        const actif =
          href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={actif ? "page" : undefined}
            className={`relative flex items-center transition-colors hover:text-brand ${
              actif
                ? "text-brand after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-brand"
                : ""
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
