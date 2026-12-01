import IntelligenceLayout, { metadata } from "./intelligence/layout";
import IntelligenceOverview from "./intelligence/page";

export { metadata };
export const dynamic = "force-dynamic";

export default function PublicHome() {
  return (
    <IntelligenceLayout>
      <IntelligenceOverview />
    </IntelligenceLayout>
  );
}
