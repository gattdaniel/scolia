import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold">Liste introuvable</h1>
      <p className="mt-2 text-slate-700">
        Cette liste n&apos;existe pas ou n&apos;est pas encore publiée.
      </p>
      <Link href="/" className="mt-4 inline-block text-blue-700 underline">
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
