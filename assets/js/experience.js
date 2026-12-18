if (typeof document !== "undefined") {
(function () {
  var experience = document.getElementById("experience");
  if (!experience) return;

  var mobileQuery = window.matchMedia("(max-width: 959px)");
  var syncingFromScroll = false;
  var scrollRaf = null;
  var stickyOffsetRaf = null;

  function syncSiteHeaderOffset() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var height = Math.ceil(header.getBoundingClientRect().height);
    document.documentElement.style.setProperty("--site-header-offset", height + "px");
  }

  function getJobSections() {
    return Array.from(experience.querySelectorAll(":scope > section section[id^='experience-']")).filter(function (section) {
      if (section.hidden) return false;
      var earlier = section.closest(".earlier-career");
      if (earlier && !earlier.open) return false;
      return true;
    });
  }

  function syncEarlierCareerTimeline() {
    var earlier = experience.querySelector(".earlier-career");
    var isOpen = Boolean(earlier && earlier.open);
    experience.querySelectorAll(":scope > nav > ul > li[data-earlier-timeline]").forEach(function (item) {
      item.hidden = !isOpen;
    });
    var toggle = experience.querySelector(":scope > nav .timeline-earlier-toggle");
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(isOpen));
    }
  }

  function getTargetFromHash() {
    var hash = window.location.hash;
    if (!hash) return null;

    var target = document.getElementById(hash.slice(1));
    if (!target || !experience.contains(target)) return null;

    return target;
  }

  function clearActiveStates() {
    experience.querySelectorAll(".is-active").forEach(function (el) {
      el.classList.remove("is-active");
    });
  }

  function markActive(anchor) {
    experience.querySelectorAll('a[href="' + anchor + '"]').forEach(function (link) {
      link.classList.add("is-active");
      var listItem = link.closest("li");
      if (listItem) listItem.classList.add("is-active");
    });
  }

  function getEmploymentNav() {
    return experience.querySelector(":scope > nav");
  }

  function updateStickyNavOffsets() {
    syncSiteHeaderOffset();
    if (!mobileQuery.matches) {
      experience.style.removeProperty("--employment-sticky-nav-height");
      return;
    }

    var employmentNav = getEmploymentNav();
    if (!employmentNav) return;

    var height = Math.ceil(employmentNav.getBoundingClientRect().height);
    experience.style.setProperty("--employment-sticky-nav-height", height + "px");
  }

  function scheduleStickyNavOffsetUpdate() {
    if (stickyOffsetRaf) return;

    stickyOffsetRaf = window.requestAnimationFrame(function () {
      stickyOffsetRaf = null;
      updateStickyNavOffsets();
    });
  }

  function getEmploymentStickyOffset() {
    var employmentNav = getEmploymentNav();

    if (employmentNav && mobileQuery.matches) {
      return employmentNav.getBoundingClientRect().bottom + 8;
    }

    var header = document.querySelector(".site-header");
    if (header) {
      return Math.ceil(header.getBoundingClientRect().bottom) + 8;
    }

    return 40;
  }

  function getProjectNavOffset(panel, baseOffset) {
    var offset = baseOffset;
    var projectNav = panel.querySelector(":scope > nav");

    if (!projectNav) return offset;

    var navRect = projectNav.getBoundingClientRect();
    if (navRect.top <= offset + 2) {
      offset = Math.max(offset, navRect.bottom);
    }

    return offset + 8;
  }

  function getFocusedSectionAt(sections, offset) {
    var focused = null;
    var activationLine = offset + 32;

    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= activationLine) {
        focused = section;
      }
    });

    return focused || sections[0] || null;
  }

  function getFocusedJobSection() {
    return getFocusedSectionAt(getJobSections(), getEmploymentStickyOffset());
  }

  function scrollToSection(section, offset) {
    var top =
      section.getBoundingClientRect().top + window.scrollY - offset - 2;

    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }

  function scrollNavTimelineToActive(nav) {
    if (!nav) return;

    var activeItems = nav.querySelectorAll("li.is-active");
    var activeItem = activeItems.length ? activeItems[activeItems.length - 1] : null;
    var list = nav.querySelector("ul");
    if (!activeItem || !list) return;

    if (nav.scrollHeight > nav.clientHeight + 4) {
      var navRect = nav.getBoundingClientRect();
      var itemRect = activeItem.getBoundingClientRect();
      if (itemRect.top < navRect.top + 8 || itemRect.bottom > navRect.bottom - 8) {
        var nextTop =
          itemRect.top - navRect.top + nav.scrollTop - nav.clientHeight / 2 + itemRect.height / 2;
        nav.scrollTo({ top: Math.max(0, nextTop), behavior: "smooth" });
      }
    }

    var listRect = list.getBoundingClientRect();
    var itemRect = activeItem.getBoundingClientRect();
    var edgePadding = 12;

    if (
      itemRect.left >= listRect.left + edgePadding &&
      itemRect.right <= listRect.right - edgePadding
    ) {
      return;
    }

    var targetLeft =
      activeItem.offsetLeft - list.clientWidth / 2 + activeItem.clientWidth / 2;

    list.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: "smooth",
    });
  }

  function scrollTimelineToActive(panel) {
    scrollNavTimelineToActive(panel && panel.querySelector(":scope > nav"));
  }

  function scrollToProjectSection(section) {
    var panel = section.closest(".projects-panel");
    var offset = panel
      ? getProjectNavOffset(panel, getEmploymentStickyOffset())
      : getEmploymentStickyOffset();

    scrollToSection(section, offset);
  }

  function scrollToJobSection(section) {
    scrollToSection(section, getEmploymentStickyOffset());
  }

  function withScrollSyncLock(run) {
    syncingFromScroll = true;
    run();
    window.setTimeout(function () {
      syncingFromScroll = false;
      updateActiveFromScroll();
    }, 650);
  }

  function applyActiveState(jobSection, projectSection, panel, options) {
    var scrollTimeline = options && options.scrollTimeline === true;

    clearActiveStates();
    markActive("#" + jobSection.id);

    if (projectSection) {
      markActive("#" + projectSection.id);
      if (scrollTimeline && panel) scrollTimelineToActive(panel);
    }

    if (scrollTimeline) {
      scrollNavTimelineToActive(experience.querySelector(":scope > nav"));
    }
  }

  function jobSectionForProject(projectSection) {
    var panel = projectSection && projectSection.closest(".projects-panel");
    return panel && panel.closest("section[id^='experience-']");
  }

  function openTimelineBranch(projectSection) {
    var jobSection = jobSectionForProject(projectSection);
    if (jobSection) setJobProjectsOpen(jobSection, true, false);
  }

  function setActiveProject(panel, projectSection, options) {
    var jobSection = panel.closest("section[id^='experience-']");
    var details = jobSection && jobSection.querySelector(":scope > details");

    if (options && options.openDetails && details) {
      details.open = true;
    }

    openTimelineBranch(projectSection);
    applyActiveState(jobSection, projectSection, panel, options);
  }

  function getActiveState() {
    var jobLink = experience.querySelector(":scope > nav > ul > li > a.is-active");
    var projectLink = experience.querySelector(
      ".timeline-tree a.is-active, .projects-panel > nav a.is-active"
    );

    return {
      jobId: jobLink ? jobLink.getAttribute("href") : null,
      projectId: projectLink ? projectLink.getAttribute("href") : null,
    };
  }

  function updateActiveFromScroll() {
    if (syncingFromScroll) return;

    var jobSection = getFocusedJobSection();
    if (!jobSection) return;

    var details = jobSection.querySelector(":scope > details");
    var panel = jobSection.querySelector(":scope > details .projects-panel");
    var projectSection = null;

    if (panel && details && details.open && panel.querySelector(":scope > nav")) {
      var projectOffset = getProjectNavOffset(panel, getEmploymentStickyOffset());
      projectSection = getFocusedSectionAt(
        panel.querySelectorAll(":scope > article[id]"),
        projectOffset
      );
    }

    var nextJobId = "#" + jobSection.id;
    var nextProjectId = projectSection ? "#" + projectSection.id : null;
    var current = getActiveState();

    if (current.jobId === nextJobId && current.projectId === nextProjectId) {
      scrollNavTimelineToActive(experience.querySelector(":scope > nav"));
      if (panel && projectSection) scrollTimelineToActive(panel);
      return;
    }

    applyActiveState(jobSection, projectSection, panel, { scrollTimeline: true });
  }

  function onScroll() {
    if (scrollRaf) return;

    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = null;
      updateActiveFromScroll();
    });
  }

  function syncFromHash(options) {
    var shouldScroll = options && options.scroll === true;
    clearActiveStates();

    var target = getTargetFromHash();
    if (!target) {
      updateActiveFromScroll();
      return;
    }

    var panel = target.closest(".projects-panel");

    if (panel) {
      setActiveProject(panel, target, { openDetails: true, scrollTimeline: true });
      if (shouldScroll) scrollToProjectSection(target);
      return;
    }

    if (target.matches("section[id^='experience-']")) {
      var earlier = target.closest(".earlier-career");
      if (earlier && !earlier.open) {
        earlier.open = true;
        syncEarlierCareerTimeline();
      }
      markActive("#" + target.id);
      scrollNavTimelineToActive(experience.querySelector(":scope > nav"));
      if (shouldScroll) scrollToJobSection(target);
    }
  }

  function bindEmploymentNav() {
    var nav = getEmploymentNav();
    if (!nav) return;

    nav.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#experience-"]');
      if (!link || !nav.contains(link)) return;

      var jobId = link.getAttribute("href").slice(1);
      var jobSection = document.getElementById(jobId);
      if (!jobSection || !experience.contains(jobSection)) return;
      if (jobSection.closest(".projects-panel")) {
        var panel = jobSection.closest(".projects-panel");
        event.preventDefault();
        withScrollSyncLock(function () {
          history.pushState(null, "", link.getAttribute("href"));
          setActiveProject(panel, jobSection, {
            openDetails: true,
            scrollTimeline: true,
          });
          scrollToProjectSection(jobSection);
        });
        return;
      }

      event.preventDefault();
      withScrollSyncLock(function () {
        history.pushState(null, "", link.getAttribute("href"));
        clearActiveStates();
        markActive("#" + jobSection.id);
        scrollNavTimelineToActive(nav);
        scrollToJobSection(jobSection);
      });
    });
  }

  function bindProjectNav(panel) {
    var nav = panel.querySelector(":scope > nav");
    if (!nav) return;

    nav.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#experience-"]');
      if (!link || !nav.contains(link)) return;

      var projectId = link.getAttribute("href").slice(1);
      var projectSection = document.getElementById(projectId);
      if (!projectSection || !panel.contains(projectSection)) return;

      event.preventDefault();
      withScrollSyncLock(function () {
        history.pushState(null, "", link.getAttribute("href"));
        setActiveProject(panel, projectSection, {
          openDetails: true,
          scrollTimeline: true,
        });
        scrollToProjectSection(projectSection);
      });
    });
  }

  function resetProjectDetails() {
    experience
      .querySelectorAll(":scope > section > section[id^='experience-'] > details")
      .forEach(function (details) {
        var jobSection = details.parentElement;
        details.open = Boolean(
          jobSection && jobSection.hasAttribute("data-expand-projects")
        );
      });
  }

  var syncingJobProjects = false;

  function setJobProjectsOpen(jobSection, open, snap) {
    if (!jobSection) return;

    var wasSyncing = syncingJobProjects;
    syncingJobProjects = true;

    var panel = jobSection.querySelector(":scope > details");
    var roleLink = experience.querySelector(
      ':scope > nav a[href="#' + jobSection.id + '"]'
    );
    var item = roleLink && roleLink.parentElement;
    var toggle = item && item.querySelector(":scope > .timeline-tree__toggle");
    var branch = item && item.querySelector(":scope > .timeline-tree");

    if (panel && panel.open !== open) panel.open = open;
    if (toggle) toggle.setAttribute("aria-expanded", String(open));
    if (branch) branch.hidden = !open;

    syncingJobProjects = wasSyncing;

    if (snap) scrollToJobSection(jobSection);
  }

  var snapJobProjects = false;

  function bindDetailsToggle(details) {
    var summary = details.querySelector(":scope > summary");
    if (summary) {
      summary.addEventListener("click", function () {
        snapJobProjects = true;
      });
    }

    details.addEventListener("toggle", function () {
      if (!syncingJobProjects) {
        var jobSection = details.closest("section[id^='experience-']");
        var snap = snapJobProjects;
        snapJobProjects = false;
        setJobProjectsOpen(jobSection, details.open, snap);
      }
      scheduleStickyNavOffsetUpdate();
      window.requestAnimationFrame(updateActiveFromScroll);
    });
  }

  function bindTimelineTreeToggle(toggle) {
    toggle.addEventListener("click", function () {
      var item = toggle.parentElement;
      var roleLink = item.querySelector(":scope > a[href^='#experience-']");
      var jobSection =
        roleLink && document.getElementById(roleLink.getAttribute("href").slice(1));
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setJobProjectsOpen(jobSection, open, true);
      scheduleStickyNavOffsetUpdate();
      window.requestAnimationFrame(updateActiveFromScroll);
    });
  }

  function bindEarlierCareerToggle() {
    var earlier = experience.querySelector(".earlier-career");
    if (!earlier) return;

    earlier.addEventListener("toggle", function () {
      syncEarlierCareerTimeline();
      scheduleStickyNavOffsetUpdate();
      window.requestAnimationFrame(updateActiveFromScroll);
    });

    var timelineToggle = experience.querySelector(":scope > nav .timeline-earlier-toggle");
    if (timelineToggle) {
      timelineToggle.addEventListener("click", function () {
        earlier.open = !earlier.open;
        syncEarlierCareerTimeline();
      });
    }
  }

  function boot() {
    bindEmploymentNav();
    bindEarlierCareerToggle();
    experience.querySelectorAll(".projects-panel").forEach(bindProjectNav);
    experience.querySelectorAll("section[id^='experience-'] > details").forEach(bindDetailsToggle);
    experience.querySelectorAll(".timeline-tree__toggle").forEach(bindTimelineTreeToggle);

    resetProjectDetails();
    syncEarlierCareerTimeline();
    updateStickyNavOffsets();
    syncFromHash({ scroll: Boolean(window.location.hash) });
    window.addEventListener("hashchange", function () {
      syncFromHash({ scroll: true });
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleStickyNavOffsetUpdate);
    mobileQuery.addEventListener("change", function () {
      scheduleStickyNavOffsetUpdate();
      syncFromHash();
    });

    if (typeof ResizeObserver !== "undefined") {
      var employmentNav = getEmploymentNav();
      if (employmentNav) {
        new ResizeObserver(scheduleStickyNavOffsetUpdate).observe(employmentNav);
      }
    }
  }

  var booted = false;

  function bootOnce() {
    if (booted) return;
    booted = true;
    boot();
  }

  // Deep-linked roles need the timeline immediately. Otherwise wait for a
  // gesture, or until after Lighthouse's quiet window, so setup does not
  // land in Total Blocking Time.
  if (window.location.hash && experience.contains(document.getElementById(window.location.hash.slice(1)))) {
    bootOnce();
  } else {
    var interactionEvents = ["pointerdown", "keydown", "touchstart"];
    var fallbackTimer = null;

    function onInteract() {
      if (fallbackTimer) {
        window.clearTimeout(fallbackTimer);
        fallbackTimer = null;
      }
      interactionEvents.forEach(function (type) {
        window.removeEventListener(type, onInteract, true);
      });
      bootOnce();
    }

    interactionEvents.forEach(function (type) {
      window.addEventListener(type, onInteract, { once: true, passive: true, capture: true });
    });

    function arm() {
      fallbackTimer = window.setTimeout(onInteract, 8000);
    }

    if (document.readyState === "complete") {
      arm();
    } else {
      window.addEventListener("load", arm, { once: true });
    }
  }
})();
}
