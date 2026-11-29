/**
 * RentRide Safety & Policies Shared Navigation Controller
 * Handles mobile menu drawer and keyboard/mouse accessible "More" dropdown.
 */
(function () {
  "use strict";

  const mobileNavToggle = document.getElementById("mobile-nav-toggle");
  const primaryNavigation = document.getElementById("primary-navigation");
  const moreMenuButton = document.getElementById("more-menu-button");
  const moreMenuList = document.getElementById("more-menu-list");

  function initNavigation() {
    if (mobileNavToggle && primaryNavigation) {
      mobileNavToggle.addEventListener("click", function () {
        const isOpen = primaryNavigation.classList.toggle("is-open");
        mobileNavToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    if (moreMenuButton && moreMenuList) {
      const dropdownLinks = Array.from(
        moreMenuList.querySelectorAll(".dropdown-link")
      );
      const dropdownContainer = moreMenuButton.closest(".nav-dropdown");

      function setMoreMenuOpen(shouldOpen, focusTarget) {
        moreMenuList.classList.toggle("is-open", shouldOpen);
        moreMenuButton.setAttribute("aria-expanded", String(shouldOpen));

        if (shouldOpen && focusTarget === "first" && dropdownLinks.length > 0) {
          dropdownLinks[0].focus();
        } else if (shouldOpen && focusTarget === "last" && dropdownLinks.length > 0) {
          dropdownLinks[dropdownLinks.length - 1].focus();
        } else if (!shouldOpen && focusTarget === "trigger") {
          moreMenuButton.focus();
        }
      }

      moreMenuButton.addEventListener("click", function (event) {
        event.stopPropagation();
        const currentlyOpen = moreMenuList.classList.contains("is-open");
        const isKeyboardClick = event.detail === 0;
        setMoreMenuOpen(!currentlyOpen, !currentlyOpen && isKeyboardClick ? "first" : null);
      });

      moreMenuButton.addEventListener("keydown", function (event) {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          setMoreMenuOpen(true, "first");
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          setMoreMenuOpen(true, "last");
        } else if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          const currentlyOpen = moreMenuList.classList.contains("is-open");
          setMoreMenuOpen(!currentlyOpen, !currentlyOpen ? "first" : null);
        } else if (event.key === "Escape") {
          if (moreMenuList.classList.contains("is-open")) {
            event.preventDefault();
            setMoreMenuOpen(false, "trigger");
          }
        }
      });

      moreMenuList.addEventListener("keydown", function (event) {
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
            moreMenuList.classList.contains("is-open") &&
            event.relatedTarget &&
            !dropdownContainer.contains(event.relatedTarget)
          ) {
            setMoreMenuOpen(false, null);
          }
        });
      }

      document.addEventListener("click", function (event) {
        if (
          !moreMenuList.contains(event.target) &&
          !moreMenuButton.contains(event.target)
        ) {
          setMoreMenuOpen(false, null);
        }
      });

      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && moreMenuList.classList.contains("is-open")) {
          setMoreMenuOpen(false, "trigger");
        }
      });
    }
  }

  initNavigation();

  document.querySelectorAll("[data-safety-check]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const checks = Array.from(document.querySelectorAll("[data-safety-check]"));
      const complete = checks.filter((check) => check.checked).length;
      const progress = document.getElementById("safetyChecklistProgress");
      if (progress) progress.textContent = `${complete} of ${checks.length} checks complete.`;
    });
  });

  const eligibilityForm = document.getElementById("eligibilityForm");
  if (eligibilityForm) {
    eligibilityForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const age = Number(document.getElementById("driverAge").value);
      const licence = document.getElementById("validLicence").value;
      const coverage = document.getElementById("coverageChoice").value;
      const result = document.getElementById("eligibilityResult");
      if (!Number.isInteger(age) || age < 16 || age > 100 || !licence || !coverage) {
        result.textContent = "Enter a valid age and choose both licence and coverage answers.";
        return;
      }
      if (licence !== "yes") {
        result.textContent = "A valid driving licence is required. Confirm the accepted licence type with the provider.";
      } else if (age < 21) {
        result.textContent = "You may not meet common rental age requirements. Confirm eligibility directly with the provider.";
      } else if (coverage !== "yes") {
        result.textContent = "Review the provider's coverage options before booking.";
      } else {
        result.textContent = age < 25
          ? "You may be eligible, but age-related restrictions or fees can apply. Confirm with the provider."
          : "You appear to meet these preliminary checks. The provider must confirm final eligibility.";
      }
    });
  }
})();
