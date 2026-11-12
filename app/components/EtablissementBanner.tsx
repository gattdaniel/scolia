import Image from "next/image";
import Link from "next/link";

export default function EtablissementBanner() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-gradient-to-r from-[#E6F1FC] to-[#DCE9FD] sm:flex-row sm:items-center">
      <div className="relative h-40 w-full shrink-0 sm:h-36 sm:w-[28%]">
        <Image
          src="/images/ecole.jpg"
          alt="Un établissement scolaire"
          fill
          sizes="(min-width: 640px) 28vw, 100vw"
          className="object-cover"
        />
      </div>

      <div className="flex-1 px-6 py-5 sm:px-8">
        <h2 className="text-xl font-extrabold text-[#062CCF]">
          Votre établissement sur Scolia ?
        </h2>
        <p className="mt-1 max-w-md text-sm text-navy">
          Publiez vos listes en quelques clics et informez les familles à temps.
        </p>
      </div>

      <div className="px-6 pb-5 sm:pb-0 sm:pr-8">
        <Link
          href="/connexion"
          className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-2.5 text-sm font-bold text-brand shadow-sm hover:bg-blue-50"
        >
          Espace établissement <span aria-hidden="true">→</span>
        </Link>
      </div>
    </div>
  );
}
