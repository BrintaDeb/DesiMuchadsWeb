import test from "node:test";
import assert from "node:assert/strict";
import {
  APK_SCROLL_COMPACT_THRESHOLD_PX,
  resolveApkWidgetMode,
} from "./floatingControlsState";
import { buildCaseStudySpecs } from "./caseStudySpecs";

test("resolveApkWidgetMode hides widget when standalone, dismissed, or drawer is open", () => {
  assert.equal(
    resolveApkWidgetMode({
      isStandalone: true,
      isBannerDismissed: false,
      isDrawerOpen: false,
      isProposalExpanded: false,
      isMobile: false,
      scrollY: 0,
      manualMode: "auto",
    }),
    "hidden"
  );

  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: true,
      isDrawerOpen: false,
      isProposalExpanded: false,
      isMobile: false,
      scrollY: 0,
      manualMode: "expanded",
    }),
    "hidden"
  );

  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: false,
      isDrawerOpen: true,
      isProposalExpanded: false,
      isMobile: true,
      scrollY: 0,
      manualMode: "auto",
    }),
    "hidden"
  );
});

test("resolveApkWidgetMode compacts on mobile and yields when proposal bar expands", () => {
  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: false,
      isDrawerOpen: false,
      isProposalExpanded: false,
      isMobile: true,
      scrollY: 0,
      manualMode: "auto",
    }),
    "compact"
  );

  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: false,
      isDrawerOpen: false,
      isProposalExpanded: true,
      isMobile: true,
      scrollY: 500,
      manualMode: "auto",
    }),
    "hidden"
  );
});

test("resolveApkWidgetMode always stays compact on desktop regardless of scroll, page, or manual mode", () => {
  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: false,
      isDrawerOpen: false,
      isProposalExpanded: false,
      isMobile: false,
      scrollY: APK_SCROLL_COMPACT_THRESHOLD_PX - 1,
      manualMode: "auto",
    }),
    "compact"
  );

  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: false,
      isDrawerOpen: false,
      isProposalExpanded: false,
      isMobile: false,
      scrollY: APK_SCROLL_COMPACT_THRESHOLD_PX,
      manualMode: "auto",
    }),
    "compact"
  );

  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: false,
      isDrawerOpen: false,
      isProposalExpanded: false,
      isMobile: false,
      isHomePage: false,
      scrollY: 0,
      manualMode: "auto",
    }),
    "compact"
  );

  assert.equal(
    resolveApkWidgetMode({
      isStandalone: false,
      isBannerDismissed: false,
      isDrawerOpen: false,
      isProposalExpanded: false,
      isMobile: false,
      scrollY: 900,
      manualMode: "expanded",
    }),
    "compact"
  );
});

test("buildCaseStudySpecs maps verified project data into 4 deterministic executive specs", () => {
  const specs = buildCaseStudySpecs({
    heroStat: "500+ Banquet Capacity",
    category: "Web Development Services",
    year: "2026",
    techStack: ["Next.js", "TypeScript", "Tailwind CSS", "Framer Motion"],
    deliverables: [
      "Hospitality Flagship Web Platform",
      "Banquet & Dining Inquiry Funnel",
      "SEO Architecture",
    ],
  });

  assert.equal(specs.length, 4);
  assert.equal(specs[0].id, "impact");
  assert.equal(specs[0].value, "500+ Banquet Capacity");
  assert.equal(specs[0].accent, true);
  assert.equal(specs[1].detail, "Shipped 2026");
  assert.equal(specs[2].value, "Next.js · TypeScript · Tailwind CSS");
  assert.equal(specs[2].detail, "+1 supporting system");
  assert.equal(specs[3].value, "3 Deliverables");
  assert.equal(specs[3].detail, "Hospitality Flagship Web Platform");
});
