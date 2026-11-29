/**
 * RentRide Support & Roadside Assistance Controller
 * Handles shared navigation, emergency roadside jump, localStorage topic
 * persistence, live form validation, character counting, and confirmation summary.
 */
(function () {
  "use strict";

  const TOPIC_STORAGE_KEY = "rentride_preferred_support_topic";
  const VALID_TOPICS = [
    "Breakdown",
    "Flat Tyre",
    "Battery Problem",
    "Accident",
    "General Support"
  ];

  const MIN_ISSUE_LENGTH = 20;
  const MAX_ISSUE_LENGTH = 500;
  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const BOOKING_ID_PATTERN = /^[A-Za-z]{2,4}-\d{3,8}(?:-\d{2,6})?$/;

  const elements = {
    mobileNavToggle: document.getElementById("mobile-nav-toggle"),
    primaryNavigation: document.getElementById("primary-navigation"),
    moreMenuButton: document.getElementById("more-menu-button"),
    moreMenuList: document.getElementById("more-menu-list"),
    emergencyHelpBtn: document.getElementById("emergency-help-btn"),
    topicButtons: Array.from(document.querySelectorAll(".topic-btn")),
    topicStatus: document.getElementById("topic-selection-status"),
    supportSection: document.getElementById("contact"),
    supportForm: document.getElementById("support-form"),
    fullNameInput: document.getElementById("full-name"),
    emailInput: document.getElementById("email-address"),
    bookingIdInput: document.getElementById("booking-id"),
    supportTopicSelect: document.getElementById("support-topic"),
    vehicleRegInput: document.getElementById("vehicle-reg"),
    currentLocationInput: document.getElementById("current-location"),
    issueInput: document.getElementById("issue-description"),
    issueCharCount: document.getElementById("issue-char-count"),
    confirmationCard: document.getElementById("support-confirmation"),
    confReferenceId: document.getElementById("conf-reference-id"),
    confTopic: document.getElementById("conf-topic"),
    confName: document.getElementById("conf-name"),
    confEmail: document.getElementById("conf-email"),
    confBooking: document.getElementById("conf-booking"),
    confVehicle: document.getElementById("conf-vehicle"),
    confLocation: document.getElementById("conf-location"),
    confIssue: document.getElementById("conf-issue"),
    resetFormBtn: document.getElementById("reset-support-form-btn")
  };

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
        setMoreMenuOpen(!currentlyOpen, !currentlyOpen && isKeyboardClick ? "first" : null);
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
        if (event.key === "Escape" && elements.moreMenuList.classList.contains("is-open")) {
          setMoreMenuOpen(false, "trigger");
        }
      });
    }
  }

  /**
   * Read saved support topic from localStorage safely.
   */
  function loadSavedTopic() {
    try {
      const saved = window.localStorage.getItem(TOPIC_STORAGE_KEY);
      if (saved && VALID_TOPICS.indexOf(saved) !== -1) {
        return saved;
      }
      return "";
    } catch (error) {
      return "";
    }
  }

  /**
   * Save selected support topic to localStorage safely.
   */
  function persistTopic(topic) {
    try {
      if (topic) {
        window.localStorage.setItem(TOPIC_STORAGE_KEY, topic);
      } else {
        window.localStorage.removeItem(TOPIC_STORAGE_KEY);
      }
    } catch (error) {
      // Ignore storage failures in restricted browser modes.
    }
  }

  /**
   * Sync topic buttons, form dropdown, status text, and localStorage.
   */
  function applySelectedTopic(topic, options) {
    const settings = options || {};
    const normalized = VALID_TOPICS.indexOf(topic) !== -1 ? topic : "";

    elements.topicButtons.forEach(function (button) {
      const isSelected = button.dataset.topic === normalized;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    if (elements.supportTopicSelect) {
      elements.supportTopicSelect.value = normalized;
    }

    if (elements.topicStatus) {
      elements.topicStatus.textContent = normalized
        ? "Selected topic: " + normalized + " (saved for your visit)"
        : "";
    }

    if (settings.save !== false) {
      persistTopic(normalized);
    }

    if (settings.validateField && elements.supportTopicSelect) {
      validateSingleField(elements.supportTopicSelect);
    }
  }

  /**
   * Show or clear accessible inline error state for a single form control.
   */
  function setFieldError(inputEl, message) {
    if (!inputEl) {
      return true;
    }
    const errorEl = document.getElementById(inputEl.id + "-error");
    const hasError = Boolean(message);

    inputEl.setAttribute("aria-invalid", hasError ? "true" : "false");
    if (errorEl) {
      errorEl.textContent = message || "";
    }
    return !hasError;
  }

  /**
   * Field validation rules mapped by input ID.
   */
  const FIELD_VALIDATORS = {
    "full-name": function (value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Full name is required.";
      }
      if (trimmed.length < 2) {
        return "Please enter at least 2 characters for your full name.";
      }
      return "";
    },
    "email-address": function (value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Email address is required.";
      }
      if (!EMAIL_PATTERN.test(trimmed)) {
        return "Please enter a valid email address (e.g. name@example.com).";
      }
      return "";
    },
    "booking-id": function (value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Booking ID is required.";
      }
      if (!BOOKING_ID_PATTERN.test(trimmed)) {
        return "Invalid Booking ID format. Use e.g. RR-1234 or RR-2026-4812.";
      }
      return "";
    },
    "support-topic": function (value) {
      if (!value || VALID_TOPICS.indexOf(value) === -1) {
        return "Please select a support topic.";
      }
      return "";
    },
    "vehicle-reg": function (value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Vehicle registration number is required.";
      }
      if (trimmed.length < 3 || !/[A-Za-z0-9]/.test(trimmed)) {
        return "Please enter a valid vehicle registration number.";
      }
      return "";
    },
    "current-location": function (value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Current location is required.";
      }
      if (trimmed.length < 3) {
        return "Please provide a clearer location or nearby landmark.";
      }
      return "";
    },
    "issue-description": function (value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return "Please describe your issue.";
      }
      if (trimmed.length < MIN_ISSUE_LENGTH) {
        return (
          "Please enter at least " +
          MIN_ISSUE_LENGTH +
          " characters (" +
          trimmed.length +
          "/" +
          MIN_ISSUE_LENGTH +
          " minimum)."
        );
      }
      return "";
    }
  };

  function validateSingleField(inputEl) {
    if (!inputEl || !FIELD_VALIDATORS[inputEl.id]) {
      return true;
    }
    const errorMessage = FIELD_VALIDATORS[inputEl.id](inputEl.value);
    return setFieldError(inputEl, errorMessage);
  }

  /**
   * Update live character counter below/above the issue description textarea.
   */
  function updateIssueCharCount() {
    if (!elements.issueInput || !elements.issueCharCount) {
      return;
    }
    const currentLen = elements.issueInput.value.length;
    const trimmedLen = elements.issueInput.value.trim().length;
    elements.issueCharCount.textContent =
      currentLen + " / " + MAX_ISSUE_LENGTH + " characters";
    elements.issueCharCount.classList.toggle("is-met", trimmedLen >= MIN_ISSUE_LENGTH);
  }

  /**
   * Generate a readable unique support reference ID.
   */
  function generateReferenceId() {
    const digits = String(Math.floor(100000 + Math.random() * 900000));
    return "RR-SUP-" + digits;
  }

  /**
   * Scroll smoothly to the support form, ensuring confirmation card is hidden
   * if the user clicks "Request Roadside Help" after a previous submission.
   */
  function handleEmergencyAssistClick() {
    if (elements.confirmationCard && !elements.confirmationCard.hidden) {
      resetSupportForm({ preserveTopic: false });
    }

    applySelectedTopic("Breakdown", { save: true, validateField: true });

    const scrollTarget = elements.supportSection || elements.supportForm;
    const prefersReducedMotion =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (scrollTarget) {
      scrollTarget.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start"
      });
    }

    if (elements.fullNameInput) {
      elements.fullNameInput.focus({ preventScroll: true });
    }
  }

  /**
   * Populate and reveal the accessible confirmation summary card.
   */
  function showConfirmationSummary() {
    elements.confReferenceId.textContent = generateReferenceId();
    elements.confTopic.textContent = elements.supportTopicSelect.value;
    elements.confName.textContent = elements.fullNameInput.value.trim();
    elements.confEmail.textContent = elements.emailInput.value.trim();
    elements.confBooking.textContent = elements.bookingIdInput.value.trim().toUpperCase();
    elements.confVehicle.textContent = elements.vehicleRegInput.value.trim().toUpperCase();
    elements.confLocation.textContent = elements.currentLocationInput.value.trim();
    elements.confIssue.textContent = elements.issueInput.value.trim();

    elements.supportForm.hidden = true;
    elements.confirmationCard.hidden = false;
    elements.confirmationCard.focus();
  }

  /**
   * Reset form inputs, validation errors, and restore preferred saved topic.
   */
  function resetSupportForm(options) {
    const settings = options || {};
    elements.supportForm.reset();

    const fields = [
      elements.fullNameInput,
      elements.emailInput,
      elements.bookingIdInput,
      elements.supportTopicSelect,
      elements.vehicleRegInput,
      elements.currentLocationInput,
      elements.issueInput
    ];

    fields.forEach(function (field) {
      setFieldError(field, "");
    });

    updateIssueCharCount();

    if (settings.preserveTopic !== false) {
      applySelectedTopic(loadSavedTopic(), { save: false, validateField: false });
    }

    elements.confirmationCard.hidden = true;
    elements.supportForm.hidden = false;

    if (settings.focusFirst && elements.fullNameInput) {
      elements.fullNameInput.focus();
    }
  }

  /**
   * Bind interactive topic buttons, form validation, emergency CTA, and reset.
   */
  function initSupportEvents() {
  // Safely bind all interactive events only if the elements exist
  if (elements.emergencyHelpBtn) {
    elements.emergencyHelpBtn.addEventListener('click', handleEmergencyAssistClick);
  }

  if (elements.topicButtons && elements.topicButtons.length) {
    elements.topicButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        applySelectedTopic(button.dataset.topic, {
          save: true,
          validateField: true
        });
      });
    });
  }

  if (elements.supportTopicSelect) {
    elements.supportTopicSelect.addEventListener('change', function () {
      applySelectedTopic(elements.supportTopicSelect.value, {
        save: true,
        validateField: true
      });
    });
    elements.supportTopicSelect.addEventListener('blur', function () {
      validateSingleField(elements.supportTopicSelect);
    });
  }

  const textFields = [
    elements.fullNameInput,
    elements.emailInput,
    elements.bookingIdInput,
    elements.vehicleRegInput,
    elements.currentLocationInput,
    elements.issueInput
  ];

  textFields.forEach(function (field) {
    if (!field) return;
    field.addEventListener('input', function () {
      if (field === elements.issueInput) {
        updateIssueCharCount();
      }
      validateSingleField(field);
    });
    field.addEventListener('blur', function () {
      validateSingleField(field);
    });
  });

  if (elements.supportForm) {
    elements.supportForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const orderedFields = [
        elements.fullNameInput,
        elements.emailInput,
        elements.bookingIdInput,
        elements.supportTopicSelect,
        elements.vehicleRegInput,
        elements.currentLocationInput,
        elements.issueInput
      ];

      let firstInvalidField = null;
      orderedFields.forEach(function (field) {
        const isValid = validateSingleField(field);
        if (!isValid && !firstInvalidField) {
          firstInvalidField = field;
        }
      });

      if (firstInvalidField) {
        firstInvalidField.focus();
        return;
      }

      showConfirmationSummary();
    });
  }

  if (elements.resetFormBtn) {
    elements.resetFormBtn.addEventListener('click', function () {
      resetSupportForm({ preserveTopic: true, focusFirst: true });
    });
  }
}

    if (elements.emergencyHelpBtn) {
      elements.emergencyHelpBtn.addEventListener("click", handleEmergencyAssistClick);
    }

    elements.topicButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        applySelectedTopic(button.dataset.topic, {
          save: true,
          validateField: true
        });
      });
    });

    if (elements.supportTopicSelect) {
      elements.supportTopicSelect.addEventListener("change", function () {
        applySelectedTopic(elements.supportTopicSelect.value, {
          save: true,
          validateField: true
        });
      });
      elements.supportTopicSelect.addEventListener("blur", function () {
        validateSingleField(elements.supportTopicSelect);
      });
    }

    const textFields = [
      elements.fullNameInput,
      elements.emailInput,
      elements.bookingIdInput,
      elements.vehicleRegInput,
      elements.currentLocationInput,
      elements.issueInput
    ];

    textFields.forEach(function (field) {
      if (!field) {
        return;
      }

      field.addEventListener("input", function () {
        if (field === elements.issueInput) {
          updateIssueCharCount();
        }
        validateSingleField(field);
      });

      field.addEventListener("blur", function () {
        validateSingleField(field);
      });
    });

    if (elements.supportForm) {
      elements.supportForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const orderedFields = [
          elements.fullNameInput,
          elements.emailInput,
          elements.bookingIdInput,
          elements.supportTopicSelect,
          elements.vehicleRegInput,
          elements.currentLocationInput,
          elements.issueInput
        ];

        let firstInvalidField = null;
        orderedFields.forEach(function (field) {
          const isValid = validateSingleField(field);
          if (!isValid && !firstInvalidField) {
            firstInvalidField = field;
          }
        });

        if (firstInvalidField) {
          firstInvalidField.focus();
          return;
        }

        showConfirmationSummary();
      });
    }

    if (elements.resetFormBtn) {
      elements.resetFormBtn.addEventListener("click", function () {
        resetSupportForm({ preserveTopic: true, focusFirst: true });
      });
    }
  }

  function init() {
    initNavigation();
    applySelectedTopic(loadSavedTopic(), { save: false, validateField: false });
    updateIssueCharCount();
    initSupportEvents();
  }

  init();
})();
