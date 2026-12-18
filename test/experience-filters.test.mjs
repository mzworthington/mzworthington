import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const template = readFileSync(new URL("../_includes/experience.html", import.meta.url), "utf8");
const script = readFileSync(new URL("../assets/js/experience.js", import.meta.url), "utf8");
const jobs = readFileSync(new URL("../_data/experience.yaml", import.meta.url), "utf8");

test("experience lists every role without a scope filter", () => {
  assert.doesNotMatch(template, /data-experience-filter/);
  assert.doesNotMatch(script, /bindExperienceFilters/);
});

test("experience roles are listed without a track label", () => {
  assert.doesNotMatch(template, /data-track/);
  assert.doesNotMatch(jobs, /^ {2}track:/m);
});

test("experience projects stay on the page", () => {
  assert.match(template, /job\.projects/);
  assert.doesNotMatch(template, /<details class="print-only"/);
});

test("earlier career roles are collapsed out of the primary timeline", () => {
  assert.match(jobs, /^ {2}earlier: true/m);
  assert.match(template, /\{%\s*unless job\.earlier\s*%\}/);
  assert.match(template, /<details class="earlier-career">/);
  assert.doesNotMatch(template, /<details class="earlier-career" open>/);
});

test("earlier career roles expand into the timeline with full details and tech", () => {
  assert.match(template, /<li data-earlier-timeline hidden>/);
  assert.match(template, /class="timeline-earlier-toggle"/);
  assert.match(template, /<div class="earlier-career__items">/);
  assert.match(script, /function syncEarlierCareerTimeline\(/);
  assert.match(script, /function bindEarlierCareerToggle\(/);
  assert.match(script, /timeline-earlier-toggle/);
});

test("off-screen roles skip layout until interaction or the lighthouse quiet window", () => {
  const scss = readFileSync(new URL("../_sass/_experience.scss", import.meta.url), "utf8");
  const print = readFileSync(new URL("../_sass/_print.scss", import.meta.url), "utf8");
  assert.match(scss, />section>section,\s*\.earlier-career\s*\{[^}]*content-visibility:\s*auto;/s);
  assert.match(scss, /contain-intrinsic-size:\s*auto\s+36rem;/);
  assert.match(print, /section#experience \.earlier-career\s*\{[^}]*content-visibility:\s*visible;/s);
  assert.match(script, /setTimeout\(onInteract,\s*8000\)/);
  assert.match(script, /addEventListener\("load", arm/);
  assert.match(script, /pointerdown/);
  assert.match(script, /window\.location\.hash && experience\.contains/);
  assert.doesNotMatch(script, /requestIdleCallback\(boot/);
});

test("experience timeline bars hide the text scrolling underneath", () => {
  const folio = readFileSync(new URL("../_sass/_folio-layout.scss", import.meta.url), "utf8");
  const experience = folio.match(/section#experience\s*\{([\s\S]*?)\n  footer \{/);
  assert.ok(experience, "folio styles the experience section");
  assert.doesNotMatch(experience[1], /color-mix\([^)]*transparent\)/);
  assert.match(
    experience[1],
    />nav\s*\{[^}]*background-color:\s*var\(--background-color\)/s,
  );
  assert.match(
    experience[1],
    /\.projects-panel\s*\{[^}]*?>nav\s*\{[^}]*background-color:\s*var\(--background-color\)/s,
  );
});

test("timeline role suffix toggles its projects and collapse returns to the role", () => {
  assert.match(template, /class="timeline-tree__toggle"/);
  assert.match(template, /aria-expanded="false"/);
  assert.match(
    template,
    /class="timeline-tree__count">\{\{ job\.projects\.size \}\}<\/span>/,
  );
  assert.doesNotMatch(template, /<details class="timeline-tree">/);
  assert.doesNotMatch(
    template,
    /class="timeline-tree__toggle"[\s\S]{0,120}>Projects</,
  );
  assert.match(script, /function setJobProjectsOpen\(/);
  assert.match(script, /setJobProjectsOpen\(jobSection, open, true\)/);
  assert.match(script, /if \(snap\) scrollToJobSection\(jobSection\)/);
});

test("opening a role's projects snaps to that role title", () => {
  assert.match(script, /if \(snap\) scrollToJobSection\(jobSection\)/);
  assert.match(script, /setJobProjectsOpen\(jobSection, open, true\)/);
  assert.match(script, /snapJobProjects = true/);
  assert.match(script, /setJobProjectsOpen\(jobSection, details\.open, snap\)/);
});

test("role scrolls clear the sticky site header", () => {
  const offset = script.slice(script.indexOf("function getEmploymentStickyOffset"));
  const body = offset.slice(0, offset.indexOf("function getProjectNavOffset"));
  assert.match(body, /querySelector\("\.site-header"\)/);
  assert.match(body, /getBoundingClientRect\(\)\.bottom/);
});

test("desktop timeline nests projects under the role and drops the second bar", () => {
  const scss = readFileSync(new URL("../_sass/_experience.scss", import.meta.url), "utf8");
  assert.match(template, /class="timeline-tree"/);
  assert.match(
    template,
    /class="timeline-tree"[\s\S]*href="#experience-\{\{ slug \}\}-project-\{\{ project_slug \}\}"/,
  );
  const desktop = scss.slice(scss.indexOf("@media screen and (min-width: $broadsheet-desktop)"));
  assert.match(desktop, /\.timeline-tree\s*\{[^}]*display:\s*flex/s);
  assert.match(desktop, /\.projects-panel\s*>\s*nav\s*\{[^}]*display:\s*none/s);
});

test("experience heading sits above both the timeline and employment history", () => {
  const scss = readFileSync(new URL("../_sass/_experience.scss", import.meta.url), "utf8");
  assert.match(scss, />h2\s*\{\s*grid-column:\s*1\s*\/\s*-1;\s*grid-row:\s*1;\s*\}/);
  assert.match(scss, />nav\s*\{\s*grid-column:\s*1;\s*grid-row:\s*2;/);
  assert.match(scss, />section\s*\{\s*grid-column:\s*2;\s*grid-row:\s*2;/);
  assert.match(scss, /&\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
});
