/**
 * RentRide Safety & Pre-Trip Inspection Controller
 * Handles shared navigation, structured checklist rendering, topic filters,
 * live keyword search, progress tracking, and localStorage persistence.
 */
(function () {
  "use strict";

  const STORAGE_KEY = "rentride_safety_checklist";

  const SAFETY_CHECKLIST = [
    {
      id: "check-tyres-pressure",
      topic: "Brakes & Tyres",
      priority: "Critical",
      title: "Tyres & Tyre Pressure",
      description:
        "Inspect all four tyres for even tread depth, sidewall bulges or punctures, and confirm tyre pressure matches the driver-door placard."
    },
    {
      id: "check-brakes-handbrake",
      topic: "Brakes & Tyres",
      priority: "Critical",
      title: "Brakes & Handbrake",
      description:
        "Verify firm brake pedal response without sponginess or grinding, and confirm the parking handbrake holds the vehicle securely on an incline."
    },
    {
      id: "check-steering-wheels",
      topic: "Brakes & Tyres",
      priority: "Critical",
      title: "Steering & Wheel Security",
      description:
        "Check that steering turns smoothly without excessive play, unusual noises, or loose wheel lug covers before departing."
    },
    {
      id: "check-headlights-indicators",
      topic: "Exterior & Lights",
      priority: "Essential",
      title: "Headlights & Indicators",
      description:
        "Test low beams, high beams, brake lights, reverse lights, hazard flashers, and left/right turn indicators around the vehicle."
    },
    {
      id: "check-mirrors-wipers",
      topic: "Exterior & Lights",
      priority: "Essential",
      title: "Mirrors & Windscreen Wipers",
      description:
        "Adjust interior and side mirrors for clear blind-spot visibility and test wiper blades and washer spray for streak-free clearing."
    },
    {
      id: "check-fuel-fluids",
      topic: "Exterior & Lights",
      priority: "Essential",
      title: "Fuel & Fluid Levels",
      description:
        "Confirm fuel gauge level matches your rental agreement, cap is sealed, and check under the vehicle for any oil or coolant leaks."
    },
    {
      id: "check-seatbelts-airbags",
      topic: "Interior & Cabin",
      priority: "Critical",
      title: "Seat Belts & Airbags",
      description:
        "Pull and latch every seat belt to verify smooth retraction and locking, and ensure no SRS airbag warning indicator stays lit."
    },
    {
      id: "check-horn-dashboard",
      topic: "Interior & Cabin",
      priority: "Essential",
      title: "Horn & Dashboard Warning Lights",
      description:
        "Test the horn briefly and confirm check-engine, ABS, battery, and oil pressure lights turn off after starting the ignition."
    },
    {
      id: "check-defroster-cabin",
      topic: "Interior & Cabin",
      priority: "Standard",
      title: "Defroster & Cabin Visibility",
      description:
        "Verify front/rear windshield defrosters operate properly and ensure floor mats are secured clear of the accelerator and brake pedals."
    },
    {
      id: "check-spare-tyre-jack",
      topic: "Emergency Kit",
      priority: "Essential",
      title: "Spare Tyre & Jack",
      description:
        "Open the boot compartment to confirm an inflated spare tyre (or inflator kit), working scissor jack, and lug wrench are present."
    },
    {
      id: "check-firstaid-triangle",
      topic: "Emergency Kit",
      priority: "Essential",
      title: "First-Aid Kit & Warning Triangle",
      description:
        "Confirm a stocked first-aid kit, reflective safety vest, and fold-out reflective warning triangle are stored inside the vehicle."
    },
    {
      id: "check-registration-insurance",
      topic: "Emergency Kit",
      priority: "Essential",
      title: "Registration & Insurance Documents",
      description:
        "Check the glovebox for valid vehicle registration, RentRide rental agreement copy, insurance certificate, and emergency hotline card."
    }
  ];

  const state = {
    activeTopic: "All Checks",
    searchQuery: "",
    checkedIds: loadSavedChecklist()
  };

  const elements = {
    mobileNavToggle: document.getElementById("mobile-nav-toggle"),
    primaryNavigation: document.getElementById("primary-navigation"),
    moreMenuButton: document.getElementById("more-menu-button"),
    moreMenuList: document.getElementById("more-menu-list"),
    progressPercent: document.getElementById("progress-percent"),
    progressCount: document.getElementById("progress-count"),
    progressStatusBadge: document.getElementById("progress-status-badge"),
    progressTrack: document.getElementById("progress-track"),
    progressBarFill: document.getElementById("progress-bar-fill"),
    saveProgressBtn: document.getElementById("save-progress-btn"),
    resetChecklistBtn: document.getElementById("reset-checklist-btn"),
    safetyToast: document.getElementById("safety-toast"),
    searchInput: document.getElementById("safety-search"),
    searchClearBtn: document.getElementById("safety-search-clear"),
    filterButtons: Array.from(document.querySelectorAll(".filter-btn")),
    resultsStatus: document.getElementById("safety-results-status"),
    checklistContainer: document.getElementById("safety-checklist"),
    emptyState: document.getElementById("safety-empty-state"),
    resetFiltersBtn: document.getElementById("safety-reset-filters"),
    eligibilityForm: document.getElementById("eligibility-form"),
    eligibilityAge: document.getElementById("eligibility-age"),
    eligibilityLicence: document.getElementById("eligibility-licence"),
    eligibilityCoverage: document.getElementById("eligibility-coverage"),
    eligibilityResult: document.getElementById("eligibility-result")
  };

  let toastTimerId = null;

  /**
   * Read saved checklist item IDs from localStorage safely.
   */
  function loadSavedChecklist() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return new Set();
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return new Set();
      }
      const validIds = new Set(
        SAFETY_CHECKLIST.map(function (item) {
          return item.id;
        })
      );
      return new Set(
        parsed.filter(function (id) {
          return validIds.has(id);
        })
      );
    } catch (error) {
      return new Set();
    }
  }

  /**
   * Persist current checked item IDs to localStorage safely.
   */
  function persistChecklist() {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(Array.from(state.checkedIds))
      );
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Show confirmation banner/toast message with automatic cleanup.
   */
  function showToast(message, isReset) {
    if (!elements.safetyToast) {
      return;
    }
    elements.safetyToast.textContent = message;
    elements.safetyToast.className =
      "safety-toast" + (isReset ? " is-reset" : "");
    elements.safetyToast.hidden = false;

    if (toastTimerId !== null) {
      window.clearTimeout(toastTimerId);
    }
    toastTimerId = window.setTimeout(function () {
      elements.safetyToast.hidden = true;
    }, 4500);
  }

  /**
   * Update live progress percentage, count, bar width, and completion badge.
   */
  function updateProgressUI() {
    const total = SAFETY_CHECKLIST.length;
    const completed = state.checkedIds.size;
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

    elements.progressPercent.textContent = percent + "%";
    elements.progressCount.textContent =
      completed + " of " + total + " checks completed";
    elements.progressBarFill.style.width = percent + "%";
    elements.progressTrack.setAttribute("aria-valuenow", String(percent));

    if (completed === 0) {
      elements.progressStatusBadge.className = "status-badge is-idle";
      elements.progressStatusBadge.textContent = "Inspection Pending";
    } else if (completed < total) {
      elements.progressStatusBadge.className = "status-badge is-in-progress";
      elements.progressStatusBadge.textContent = "In Progress";
    } else {
      elements.progressStatusBadge.className = "status-badge is-complete";
      elements.progressStatusBadge.textContent = "All Checks Complete — Ready to Drive";
    }
  }

  /**
   * Filter checklist items using active topic button and search query.
   */
  function getFilteredItems() {
    const normalizedQuery = state.searchQuery.trim().toLowerCase();

    return SAFETY_CHECKLIST.filter(function (item) {
      const matchesTopic =
        state.activeTopic === "All Checks" || item.topic === state.activeTopic;
      if (!matchesTopic) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      const searchable = [item.title, item.description, item.topic, item.priority]
        .join(" ")
        .toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }

  /**
   * Build a keyboard and mouse accessible checklist card element.
   */
  function createChecklistCard(item) {
    const isChecked = state.checkedIds.has(item.id);

    const article = document.createElement("article");
    article.className = "checklist-card" + (isChecked ? " is-checked" : "");
    article.dataset.checkId = item.id;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "checklist-item-btn";
    button.setAttribute("role", "checkbox");
    button.setAttribute("aria-checked", String(isChecked));
    button.setAttribute(
      "aria-label",
      item.title + " (" + item.topic + ", " + item.priority + " check)"
    );

    const visualBox = document.createElement("span");
    visualBox.className = "checkbox-visual";
    visualBox.setAttribute("aria-hidden", "true");
    visualBox.innerHTML =
      '<svg viewBox="0 0 16 16" fill="none">' +
      '<path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>";

    const body = document.createElement("span");
    body.className = "checklist-body";

    const metaRow = document.createElement("span");
    metaRow.className = "checklist-meta-row";

    const topicTag = document.createElement("span");
    topicTag.className = "topic-tag";
    topicTag.textContent = item.topic;

    const priorityTag = document.createElement("span");
    priorityTag.className =
      "priority-tag " +
      (item.priority === "Critical" ? "is-critical" : "is-standard");
    priorityTag.textContent = item.priority;

    metaRow.appendChild(topicTag);
    metaRow.appendChild(priorityTag);

    const title = document.createElement("span");
    title.className = "checklist-title";
    title.textContent = item.title;

    const desc = document.createElement("span");
    desc.className = "checklist-desc";
    desc.textContent = item.description;

    body.appendChild(metaRow);
    body.appendChild(title);
    body.appendChild(desc);

    button.appendChild(visualBox);
    button.appendChild(body);

    button.addEventListener("click", function () {
      toggleChecklistItem(item.id);
    });

    article.appendChild(button);
    return article;
  }

  /**
   * Toggle an inspection item, persist state, and update UI without losing focus.
   */
  function toggleChecklistItem(itemId) {
    const shouldCheck = !state.checkedIds.has(itemId);
    if (shouldCheck) {
      state.checkedIds.add(itemId);
    } else {
      state.checkedIds.delete(itemId);
    }

    persistChecklist();
    updateProgressUI();

    const card = elements.checklistContainer.querySelector(
      '[data-check-id="' + itemId + '"]'
    );
    if (!card) {
      return;
    }

    const button = card.querySelector(".checklist-item-btn");
    card.classList.toggle("is-checked", shouldCheck);
    button.setAttribute("aria-checked", String(shouldCheck));
  }

  /**
   * Render filtered checklist cards and update results count / empty state.
   */
  function renderChecklist() {
    const filtered = getFilteredItems();
    elements.checklistContainer.innerHTML = "";

    if (filtered.length === 0) {
      elements.emptyState.hidden = false;
      elements.resultsStatus.textContent =
        "Showing 0 checks" +
        (state.activeTopic !== "All Checks"
          ? " in " + state.activeTopic
          : "") +
        ".";
      return;
    }

    elements.emptyState.hidden = true;
    const fragment = document.createDocumentFragment();
    filtered.forEach(function (item) {
      fragment.appendChild(createChecklistCard(item));
    });
    elements.checklistContainer.appendChild(fragment);

    const noun = filtered.length === 1 ? "check" : "checks";
    elements.resultsStatus.textContent =
      "Showing " +
      filtered.length +
      " " +
      noun +
      (state.activeTopic !== "All Checks" ? " in " + state.activeTopic : "") +
      (state.searchQuery.trim()
        ? ' matching "' + state.searchQuery.trim() + '"'
        : "") +
      ".";
  }

  /**
   * Set active topic filter button and re-render checklist.
   */
  function setTopicFilter(topic) {
    state.activeTopic = topic;
    elements.filterButtons.forEach(function (btn) {
      const isSelected = btn.dataset.topic === topic;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    });
    renderChecklist();
  }

  /**
   * Setup shared mobile menu drawer and keyboard/mouse accessible "More" dropdown.
   */
  function initNavigation() {
    if (elements.mobileNavToggle && elements.primaryNavigation) {
      elements.mobileNavToggle.addEventListener("click", function () {
        const isOpen = elements.primaryNavigation.classList.toggle("is-open");
        elements.mobileNavToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    if (elements.moreMenuButton && elements.moreMenuList) {
      const dropdownLinks = Array.from(
        elements.moreMenuList.querySelectorAll(".dropdown-link")
      );
      const dropdownContainer = elements.moreMenuButton.closest(".nav-dropdown");

      function setMoreMenuOpen(shouldOpen, focusTarget) {
        elements.moreMenuList.classList.toggle("is-open", shouldOpen);
        elements.moreMenuButton.setAttribute("aria-expanded", String(shouldOpen));

        if (shouldOpen && focusTarget === "first" && dropdownLinks.length > 0) {
          dropdownLinks[0].focus();
        } else if (shouldOpen && focusTarget === "last" && dropdownLinks.length > 0) {
          dropdownLinks[dropdownLinks.length - 1].focus();
        } else if (!shouldOpen && focusTarget === "trigger") {
          elements.moreMenuButton.focus();
        }
      }

      elements.moreMenuButton.addEventListener("click", function (event) {
        event.stopPropagation();
        const currentlyOpen = elements.moreMenuList.classList.contains("is-open");
        const isKeyboardClick = event.detail === 0;
        setMoreMenuOpen(
          !currentlyOpen,
          !currentlyOpen && isKeyboardClick ? "first" : null
        );
      });

      elements.moreMenuButton.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setMoreMenuOpen(true, "first");
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          setMoreMenuOpen(true, "last");
        } else if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          const currentlyOpen = elements.moreMenuList.classList.contains("is-open");
          setMoreMenuOpen(!currentlyOpen, !currentlyOpen ? "first" : null);
        } else if (event.key === "Escape") {
          if (elements.moreMenuList.classList.contains("is-open")) {
            event.preventDefault();
            setMoreMenuOpen(false, "trigger");
          }
        }
      });

      elements.moreMenuList.addEventListener("keydown", function (event) {
        const currentIndex = dropdownLinks.indexOf(document.activeElement);
        if (currentIndex === -1) {
          return;
        }

        if (event.key === "ArrowDown") {
          event.preventDefault();
          dropdownLinks[(currentIndex + 1) % dropdownLinks.length].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          dropdownLinks[
            (currentIndex - 1 + dropdownLinks.length) % dropdownLinks.length
          ].focus();
        } else if (event.key === "Home") {
          event.preventDefault();
          dropdownLinks[0].focus();
        } else if (event.key === "End") {
          event.preventDefault();
          dropdownLinks[dropdownLinks.length - 1].focus();
        } else if (event.key === "Escape") {
          event.preventDefault();
          setMoreMenuOpen(false, "trigger");
        } else if (event.key === " ") {
          event.preventDefault();
          dropdownLinks[currentIndex].click();
        }
      });

      if (dropdownContainer) {
        dropdownContainer.addEventListener("focusout", function (event) {
          if (
            elements.moreMenuList.classList.contains("is-open") &&
            event.relatedTarget &&
            !dropdownContainer.contains(event.relatedTarget)
          ) {
            setMoreMenuOpen(false, null);
          }
        });
      }

      document.addEventListener("click", function (event) {
        if (
          !elements.moreMenuList.contains(event.target) &&
          !elements.moreMenuButton.contains(event.target)
        ) {
          setMoreMenuOpen(false, null);
        }
      });

      document.addEventListener("keydown", function (event) {
        if (
          event.key === "Escape" &&
          elements.moreMenuList.classList.contains("is-open")
        ) {
          setMoreMenuOpen(false, "trigger");
        }
      });
    }
  }

  /**
   * Bind search, topic filters, save, and reset events.
   */
  function initEvents() {
    // Safely attach event listeners only if elements exist
    if (elements.searchInput) {
      elements.searchInput.addEventListener("input", function (event) {
        state.searchQuery = event.target.value;
        if (elements.searchClearBtn) {
          elements.searchClearBtn.hidden = state.searchQuery.length === 0;
        }
        renderChecklist();
      });
    }
    if (elements.searchClearBtn && elements.searchInput) {
      elements.searchClearBtn.addEventListener("click", function () {
        state.searchQuery = "";
        elements.searchInput.value = "";
        elements.searchClearBtn.hidden = true;
        renderChecklist();
        elements.searchInput.focus();
      });
    }
    if (elements.filterButtons && elements.filterButtons.length) {
      elements.filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          setTopicFilter(button.dataset.topic);
        });
      });
    }
    if (elements.resetFiltersBtn) {
      elements.resetFiltersBtn.addEventListener("click", function () {
        state.searchQuery = "";
        if (elements.searchInput) elements.searchInput.value = "";
        if (elements.searchClearBtn) elements.searchClearBtn.hidden = true;
        setTopicFilter("All Checks");
        if (elements.searchInput) elements.searchInput.focus();
      });
    }
    if (elements.saveProgressBtn) {
      elements.saveProgressBtn.addEventListener("click", function () {
        const saved = persistChecklist();
        const total = SAFETY_CHECKLIST.length;
        const count = state.checkedIds.size;
        if (saved) {
          showToast(
            "Progress saved: " +
              count +
              " of " +
              total +
              " safety checks stored on this device.",
            false
          );
        } else {
          showToast(
            "Inspection status updated (" +
              count +
              " of " +
              total +
              " checks). Browser storage is restricted in this session.",
            true
          );
        }
      });
    }
    if (elements.resetChecklistBtn) {
      elements.resetChecklistBtn.addEventListener("click", function () {
        state.checkedIds.clear();
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
          // Ignore storage errors in restricted contexts.
        }
        updateProgressUI();
        renderChecklist();
        showToast(
          "Checklist reset. All 12 pre-trip safety checks are now unchecked.",
          true
        );
      });
    }
    if (elements.eligibilityForm) {
      elements.eligibilityForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const age = Number(elements.eligibilityAge.value);
        const hasValidAge = Number.isInteger(age) && age >= 18 && age <= 100;
        const hasLicence = elements.eligibilityLicence.value === "yes";
        const reviewedCoverage = elements.eligibilityCoverage.value === "yes";

        if (!hasValidAge || !elements.eligibilityLicence.value || !elements.eligibilityCoverage.value) {
          elements.eligibilityResult.className = "eligibility-result is-warning";
          elements.eligibilityResult.textContent =
            "Enter an age from 18 to 100 and answer both questions to see this general pre-screen.";
          return;
        }

        if (!hasLicence) {
          elements.eligibilityResult.className = "eligibility-result is-warning";
          elements.eligibilityResult.textContent =
            "A valid driving licence is required. Confirm the provider's licence requirements before booking.";
          return;
        }

        if (!reviewedCoverage) {
          elements.eligibilityResult.className = "eligibility-result is-warning";
          elements.eligibilityResult.textContent =
            "Review the available coverage and its terms before booking. This check does not select or confirm coverage.";
          return;
        }

        elements.eligibilityResult.className = "eligibility-result is-success";
        elements.eligibilityResult.textContent =
          "Your answers pass this basic pre-screen. The provider may require a higher minimum age and must confirm your licence and coverage eligibility.";
      });
    }
  }

  function init() {
    initNavigation();
    initEvents();
    updateProgressUI();
    renderChecklist();
  }

  init();
})();
