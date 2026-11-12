export default function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      {/* Dégradé de base : plusieurs nappes de couleur superposées */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            "radial-gradient(60% 55% at 78% 6%, #F7F8FF 0%, transparent 62%)",
            "radial-gradient(45% 45% at 6% 72%, #CFE2FD 0%, transparent 66%)",
            "radial-gradient(50% 40% at 40% 38%, #DDE9FC 0%, transparent 72%)",
            "linear-gradient(180deg, #E8EEFD 0%, #E3EDFD 60%, #F4F7FE 100%)",
          ].join(", "),
        }}
      />
      {/* Taches de lumière floues */}
      <span className="absolute left-[38%] top-[8%] h-28 w-28 rounded-full bg-white/70 blur-2xl" />
      <span className="absolute left-[54%] top-[18%] h-16 w-16 rounded-full bg-white/80 blur-xl" />
      <span className="absolute left-[26%] top-[5%] h-10 w-10 rounded-full bg-white/70 blur-lg" />
      {/* Forme bleue en bas à gauche */}
      <span className="absolute -bottom-10 -left-16 h-56 w-[40%] rounded-full bg-[#9CC9FD]/60 blur-3xl" />
    </div>
  );
}
