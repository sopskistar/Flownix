import { CaseList } from "../case-list";
export const metadata = { title: "Sentinel investigations" };
export default async function Cases({
  searchParams,
}: {
  searchParams: Promise<{ offset?: string }>;
}) {
  const { offset } = await searchParams;
  const start =
    typeof offset === "string" && /^\d{1,4}$/.test(offset) ? Number(offset) : 0;
  return (
    <>
      <header className="intel-intro">
        <h1>Sentinel investigations</h1>
        <p>Follow the evidence for published Alpha wallet cases.</p>
      </header>
      <CaseList limit={20} offset={start} />
    </>
  );
}
