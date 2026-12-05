import test from "node:test";
import assert from "node:assert/strict";
import { AGENCY_PROJECTS } from "../data/projectsData";
import { AGENCY_SERVICES } from "../data/servicesData";
import {
  filterHomepageProjects,
  formatShortClientLabel,
  formatShortServiceLabel,
  getHeroPeekProject,
  matchesHomepageWorkFilter,
} from "./homepageShowcase";

test("filterHomepageProjects preserves NORTH 6 first for all and web filters", () => {
  const allProjects = filterHomepageProjects(AGENCY_PROJECTS, "all", 10);
  assert.equal(allProjects.length, 10);
  assert.equal(allProjects[0].slug, "north-6-agartala");

  const webProjects = filterHomepageProjects(AGENCY_PROJECTS, "web", 10);
  assert.ok(webProjects.length > 0);
  assert.equal(webProjects[0].slug, "north-6-agartala");
});

test("matchesHomepageWorkFilter accurately classifies growth, branding, and commerce projects", () => {
  assert.equal(
    matchesHomepageWorkFilter(
      {
        category: "Meta & Google Ads",
        client: "Apex Growth",
        tagline: "ROAS Engine",
        serviceId: "meta-google-ads",
        techStack: ["Meta Ads"],
      },
      "growth"
    ),
    true
  );
  assert.equal(
    matchesHomepageWorkFilter(
      {
        category: "Branding & Identity",
        client: "Royal Kraft",
        tagline: "Packaging System",
        serviceId: "branding-identity",
        techStack: ["Figma"],
      },
      "branding"
    ),
    true
  );
  assert.equal(
    matchesHomepageWorkFilter(
      {
        category: "Quick Commerce",
        client: "FreshCart",
        tagline: "Blinkit Scaling",
        serviceId: "quick-commerce",
        techStack: ["Shopify"],
      },
      "commerce"
    ),
    true
  );
});

test("getHeroPeekProject wraps positive and negative offsets safely", () => {
  const first = getHeroPeekProject(AGENCY_PROJECTS, 0);
  assert.equal(first.index, 0);
  assert.equal(first.project?.slug, "north-6-agartala");

  const wrappedNeg = getHeroPeekProject(AGENCY_PROJECTS, -1);
  assert.equal(wrappedNeg.index, AGENCY_PROJECTS.length - 1);
  assert.equal(wrappedNeg.project?.id, AGENCY_PROJECTS[AGENCY_PROJECTS.length - 1].id);

  const empty = getHeroPeekProject([], 3);
  assert.equal(empty.project, null);
  assert.equal(empty.total, 0);
});

test("formatShortServiceLabel maps all AGENCY_SERVICES titles cleanly without trailing ampersands", () => {
  assert.equal(formatShortServiceLabel("Meta & Google Ads"), "Paid Ads");
  assert.equal(formatShortServiceLabel("Website Development"), "Web Dev");
  assert.equal(formatShortServiceLabel("Branding & Visual Identity"), "Branding");
  assert.equal(formatShortServiceLabel("Quick Commerce Services"), "Q-Commerce");
  assert.equal(formatShortServiceLabel("Packaging & Label Production"), "Packaging");

  for (const service of AGENCY_SERVICES) {
    const label = formatShortServiceLabel(service.title);
    assert.ok(label.length > 0 && label.length <= 14, `Label too long: ${label}`);
    assert.equal(label.endsWith("&"), false, `Dangling ampersand in: ${label}`);
  }
});

test("formatShortClientLabel prevents dangling ampersands on real project names", () => {
  assert.equal(formatShortClientLabel("NORTH 6 Cafe, Dining & Banquet"), "NORTH 6");
  assert.equal(formatShortClientLabel("YOU & ME Photography"), "YOU & ME");
  assert.equal(formatShortClientLabel("Saffron & Salt Kitchen"), "Saffron & Salt");

  for (const project of AGENCY_PROJECTS.slice(0, 10)) {
    const label = formatShortClientLabel(project.client);
    assert.equal(label.endsWith("&"), false, `Dangling ampersand in client label: ${label}`);
  }
});
