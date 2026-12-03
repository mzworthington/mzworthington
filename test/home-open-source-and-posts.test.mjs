import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const home = readFileSync(new URL("../_layouts/home.html", import.meta.url), "utf8");
const sideProjects = readFileSync(new URL("../_includes/side_projects.html", import.meta.url), "utf8");
const latestPosts = readFileSync(new URL("../_includes/latest_posts.html", import.meta.url), "utf8");
const editorial = readFileSync(new URL("../_sass/_editorial.scss", import.meta.url), "utf8");

test("open source wraps both grids in a single closed-by-default accordion", () => {
  const accordionMatches = sideProjects.match(/<details class="open-source__accordion[^"]*"/g) || [];
  assert.equal(accordionMatches.length, 1);
  assert.doesNotMatch(sideProjects, /<details class="open-source__accordion[^"]*"[^>]*\bopen\b/);

  const accordionStart = sideProjects.indexOf('<details class="open-source__accordion');
  const accordionEnd = sideProjects.lastIndexOf("</details>");
  const accordionBody = sideProjects.slice(accordionStart, accordionEnd);

  assert.match(accordionBody, /<summary class="open-source__toggle">/);
  assert.match(accordionBody, /class="work-cards no-print"/);
  assert.match(accordionBody, /class="work-cards work-cards--projects no-print"/);
  assert.match(editorial, /\.open-source__accordion[\s\S]*&:not\(\[open\]\)\s*>\s*\.open-source__panel,[\s\S]*&:not\(\[open\]\)\s*>\s*\.home-posts__panel\s*\{\s*display:\s*none;/);
  assert.match(editorial, /\.work-cards\s*\+\s*\.work-cards\s*\{\s*margin-top:\s*1rem;/);
  assert.match(editorial, /\.work-card\s*\{[^}]*border-radius:\s*0\.5rem;[^}]*background:\s*#fff;/s);
});

test("homepage shows a Writing header with all posts in a closed-by-default accordion", () => {
  assert.match(home, /{%\s*-?\s*include latest_posts\.html\s*-?\s*%}/);
  assert.match(latestPosts, /<h2 id="blog-posts-heading">Writing<\/h2>/);
  const accordionMatches = latestPosts.match(/<details class="home-posts__accordion[^"]*"/g) || [];
  assert.equal(accordionMatches.length, 1);
  assert.doesNotMatch(latestPosts, /<details class="home-posts__accordion[^"]*"[^>]*\bopen\b/);
  assert.match(latestPosts, /<summary class="home-posts__toggle">/);
  assert.match(latestPosts, /{{ site\.posts\.size }}/);
  assert.match(latestPosts, /<ul class="post-grid">/);
  assert.match(latestPosts, /site\.posts\s*\|\s*sort:\s*"date"\s*\|\s*reverse/);
  assert.match(latestPosts, /for post in latest_posts\s*-?%}/);
  assert.doesNotMatch(latestPosts, /limit:\s*3/);
  assert.match(latestPosts, /{%\s*-?\s*include post_card\.html post=post\s*-?\s*%}/);
  assert.ok(
    latestPosts.indexOf('class="home-posts__footer"') > latestPosts.indexOf("</ul>"),
    "All posts link sits below the post grid",
  );
  assert.match(editorial, /\.home-posts__footer\s*\{[^}]*justify-content:\s*flex-end;/s);
  assert.match(editorial, /\.home-posts__accordion[\s\S]*&:not\(\[open\]\)\s*>\s*\.home-posts__panel\s*\{\s*display:\s*none;/);
});

test("experience heading shares the editorial section heading style with open source", () => {
  assert.match(
    editorial,
    /\.how-i-work,\s*\.open-source,\s*\.home-posts,\s*\.experience-block,\s*\.career\s*\{[\s\S]*?>\s*h2\s*\{[\s\S]*?font-size:\s*clamp\(1\.8rem,\s*3vw,\s*2\.4rem\)/,
  );
});

test("blog intro is defined once in _config.yml and reused on both blog and homepage", () => {
  const config = readFileSync(new URL("../_config.yml", import.meta.url), "utf8");
  const blogLayout = readFileSync(new URL("../_layouts/blog.html", import.meta.url), "utf8");

  assert.match(
    config,
    /blog:\s*\n\s+intro:[\s\S]*Notes on engineering leadership, software architecture and the tools I build[\s\S]*physical hardware\./,
  );
  assert.match(blogLayout, /site\.blog\.intro/);
  assert.match(latestPosts, /site\.blog\.intro/);
});

test("standalone open-source page exists and blog routes use /blog/[category]", () => {
  const openSourcePage = readFileSync(new URL("../open-source.markdown", import.meta.url), "utf8");
  const openSourceLayout = readFileSync(new URL("../_layouts/open_source.html", import.meta.url), "utf8");
  const config = readFileSync(new URL("../_config.yml", import.meta.url), "utf8");
  const header = readFileSync(new URL("../_includes/header.html", import.meta.url), "utf8");

  assert.match(openSourcePage, /permalink:\s*\/open-source\//);
  assert.match(openSourcePage, /layout:\s*open_source/);
  assert.match(openSourceLayout, /{%\s*-?\s*include side_projects\.html standalone=true\s*-?\s*%}/);
  assert.match(sideProjects, /unless include\.standalone/);
  assert.match(config, /^permalink:\s*\/blog\/:categories\/:title\s*$/m);
  assert.match(header, /"\/open-source\/"\s*\|\s*relative_url/);

  for (const cat of ["bootstrapping-software-delivery", "guides", "open-source", "workshops"]) {
    const catFile = readFileSync(new URL(`../_category/${cat}.md`, import.meta.url), "utf8");
    assert.match(catFile, new RegExp(`permalink:\\s*"/blog/${cat}/"`));
  }

  const folio = readFileSync(new URL("../_sass/_folio-layout.scss", import.meta.url), "utf8");
  assert.match(folio, /article a:has\(>img:not\(\.work-card__logo\)\)/);
  assert.match(folio, /article img:not\(\.work-card__logo\)/);

  const listPosts = readFileSync(new URL("../_includes/list_posts.html", import.meta.url), "utf8");
  assert.match(listPosts, /href="\{\{\s*"\/blog\/"\s*\|\s*relative_url\s*\}\}">\.\.\//);
});
