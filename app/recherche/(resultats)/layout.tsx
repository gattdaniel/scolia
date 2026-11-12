import ParentHeader from "@/app/components/ParentHeader";

export default function RechercheLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50/50">
      <ParentHeader />
      {children}
    </div>
  );
}
