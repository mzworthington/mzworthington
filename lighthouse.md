---
layout: page
title: Lighthouse report
permalink: /lighthouse/
sitemap: false
---

<p class="lighthouse-lead">Latest homepage audit generated during build and deployment.</p>

<div class="lighthouse-summary" data-lighthouse-summary hidden>
  <div class="lighthouse-stat">
    <span class="lighthouse-stat__label">Performance</span>
    <strong class="lighthouse-stat__value" data-score="performance">—</strong>
  </div>
  <div class="lighthouse-stat">
    <span class="lighthouse-stat__label">Accessibility</span>
    <strong class="lighthouse-stat__value" data-score="accessibility">—</strong>
  </div>
  <div class="lighthouse-stat">
    <span class="lighthouse-stat__label">Best Practices</span>
    <strong class="lighthouse-stat__value" data-score="bestPractices">—</strong>
  </div>
  <div class="lighthouse-stat">
    <span class="lighthouse-stat__label">SEO</span>
    <strong class="lighthouse-stat__value" data-score="seo">—</strong>
  </div>
</div>

<p class="lighthouse-meta" data-lighthouse-meta hidden>
  <span data-lighthouse-time></span> · <a href="{{ '/lighthouse/report.html' | relative_url }}" target="_blank" rel="noopener noreferrer">Open raw report</a>
</p>

<p class="lighthouse-empty" data-lighthouse-empty>
  No local report generated yet. Run <code>./bin/lighthouse.sh</code> to generate one locally, or view the latest build in CI.
</p>

<iframe class="lighthouse-frame" data-lighthouse-frame title="Lighthouse report" hidden></iframe>
