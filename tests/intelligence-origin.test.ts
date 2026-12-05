import { afterEach, expect, test, vi } from "vitest";
import { sameIntelligenceOrigin } from "../apps/web/lib/intelligence-access";

afterEach(() => vi.unstubAllEnvs());

test("uses only the exact trusted deployment origin in an unconfigured Vercel preview", () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("VERCEL", "1");
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_URL", "flownix-preview.vercel.app");
  vi.stubEnv("NEXTAUTH_URL", undefined);
  const source = (origin: string) =>
    new Request(
      "https://flownix-preview.vercel.app/api/v1/intelligence/wallet-discovery",
      {
        headers: { origin },
      },
    );
  expect(
    sameIntelligenceOrigin(source("https://flownix-preview.vercel.app")),
  ).toBe(true);
  expect(sameIntelligenceOrigin(source("https://other.vercel.app"))).toBe(
    false,
  );
  vi.stubEnv("NEXTAUTH_URL", "https://flownix.xyz");
  expect(
    sameIntelligenceOrigin(source("https://flownix-preview.vercel.app")),
  ).toBe(false);
  expect(sameIntelligenceOrigin(source("https://flownix.xyz"))).toBe(true);
  vi.stubEnv("NEXTAUTH_URL", undefined);
  vi.stubEnv("VERCEL_ENV", "production");
  expect(
    sameIntelligenceOrigin(source("https://flownix-preview.vercel.app")),
  ).toBe(false);
});
