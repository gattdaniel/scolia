import type { Metadata } from "next";
import Link from "next/link";
import HeroBackground from "@/app/components/HeroBackground";

export const metadata: Metadata = {
  title: "Questions fréquentes – Scolia",
  description:
    "Les réponses aux questions les plus courantes sur Scolia, pour les parents et pour les établissements.",
};

// À remplacer par votre vrai contact.
const CONTACT_EMAIL = "contact@scolia.cm";

type Question = { question: string; answer: string };

const parents: Question[] = [
  {
    question: "Qu’est-ce que Scolia ?",
    answer:
      "Scolia est une plateforme qui rassemble les listes de fournitures scolaires publiées par les établissements. Vous retrouvez la liste de votre enfant en cherchant son école, sa classe et l’année scolaire.",
  },
  {
    question: "Comment retrouver la liste de mon enfant ?",
    answer:
      "Utilisez la recherche de la page d’accueil : indiquez l’établissement, la ville, la classe et l’année scolaire, puis cliquez sur « Rechercher ». Ouvrez ensuite la liste qui correspond.",
  },
  {
    question: "Faut-il créer un compte pour consulter une liste ?",
    answer:
      "Non. La consultation des listes est gratuite et ne demande ni compte ni inscription.",
  },
  {
    question: "Comment savoir si une liste est officielle ?",
    answer:
      "Les listes marquées « Publiée par l’établissement » ont été publiées par un responsable dont l’identité a été vérifiée. La date de mise à jour est indiquée sur chaque liste.",
  },
  {
    question: "Je ne trouve pas mon établissement ou ma classe. Que faire ?",
    answer:
      "Scolia démarre : tous les établissements n’ont pas encore publié leurs listes. Vérifiez l’orthographe, essayez avec moins de filtres, ou contactez directement votre établissement pour l’inviter à rejoindre Scolia.",
  },
  {
    question: "Puis-je partager ou imprimer une liste ?",
    answer:
      "Oui. En bas de chaque liste, le bouton « Partager » envoie le lien (par exemple dans un groupe WhatsApp), et le bouton de téléchargement permet d’enregistrer ou d’imprimer la liste en PDF.",
  },
  {
    question: "La liste peut-elle changer après sa publication ?",
    answer:
      "Oui, l’établissement peut la mettre à jour. La date de mise à jour affichée vous indique si la version que vous avez enregistrée est encore la dernière.",
  },
];

// Ces trois réponses décrivent l'espace établissement : à publier quand il est prêt.
const etablissements: Question[] = [
  {
    question: "Comment publier les listes de mon établissement ?",
    answer:
      "Ouvrez l’Espace établissement et demandez à rejoindre votre établissement. Une fois la demande vérifiée, créez vos listes par classe, puis publiez-les.",
  },
  {
    question: "Comment mon établissement est-il vérifié ?",
    answer:
      "Avant de pouvoir publier, chaque responsable est vérifié par l’équipe Scolia. Cette étape garantit que les listes affichées viennent bien des établissements.",
  },
  {
    question: "Qui peut modifier une liste publiée ?",
    answer:
      "Seuls les responsables vérifiés de l’établissement concerné peuvent créer, modifier ou retirer ses listes.",
  },
];

export default function FaqPage() {
  return (
    <main className="relative isolate flex-1">
      <HeroBackground />

      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        {/* En-tête */}
        <header className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-badge px-3.5 py-1.5 text-xs font-semibold text-[#0F35A3]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
            </svg>
            Centre d’aide
          </span>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
            Questions <span className="text-brand">fréquentes</span>
          </h1>

          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-ink">
            Retrouvez les réponses aux questions que vous pourriez vous poser
            sur l’utilisation de Scolia.
          </p>
        </header>

        <Groupe
          titre="Pour les parents"
          nom="parents"
          questions={parents}
          icone={
            <>
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </>
          }
        />

        <Groupe
          titre="Pour les établissements"
          nom="etablissements"
          questions={etablissements}
          icone={
            <>
              <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
              <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4" />
            </>
          }
        />

        {/* Bandeau de contact, dans le style de l'accueil */}
        <section className="mt-14 flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#E6F1FC] to-[#DCE9FD] p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <h2 className="text-xl font-extrabold text-[#062CCF]">
              Vous ne trouvez pas votre réponse ?
            </h2>
            <p className="mt-1 text-sm text-navy">
              Écrivez-nous, nous vous répondrons dès que possible.
            </p>
          </div>
          <Link
            href={`mailto:${CONTACT_EMAIL}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-blue-200 bg-white px-5 py-2.5 text-sm font-bold text-brand shadow-sm hover:bg-blue-50"
          >
            Nous contacter <span aria-hidden="true">→</span>
          </Link>
        </section>
      </div>
    </main>
  );
}

function Groupe({
  titre,
  nom,
  questions,
  icone,
}: {
  titre: string;
  nom: string;
  questions: Question[];
  icone: React.ReactNode;
}) {
  return (
    <section className="mt-12">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-tint text-brand">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            {icone}
          </svg>
        </span>
        <h2 className="text-lg font-extrabold text-navy">{titre}</h2>
      </div>

      <div className="space-y-3">
        {questions.map((item) => (
          <details
            key={item.question}
            name={nom}
            className="group rounded-2xl border border-blue-100 bg-white/85 shadow-[0_5px_18px_rgba(16,45,99,0.07)] backdrop-blur open:border-blue-200 open:bg-white"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold text-navy hover:text-brand [&::-webkit-details-marker]:hidden">
              {item.question}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-tint text-brand transition-transform group-open:rotate-180">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </span>
            </summary>
            <p className="border-t border-blue-50 px-5 py-4 text-sm leading-7 text-ink">
              {item.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
