import ParentHeader from "@/app/components/ParentHeader";

export default function ListDetailLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <ParentHeader />
      {children}
    </>
  );
}
