/* ==========================================================================
   RentRide Home Page Script (js/home.js)
   Handles hero search validation & navigation, Featured Vehicles,
   Category Showcase filtering, and Reviews preview.
   ========================================================================== */

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const RR = window.RentRide;
    if (!RR) return;

    const searchForm = document.getElementById("homeSearchForm");
    const pickupCityEl = document.getElementById("homePickupCity");
    const pickupDateEl = document.getElementById("homePickupDate");
    const returnDateEl = document.getElementById("homeReturnDate");
    const searchErrorEl = document.getElementById("homeSearchError");

    const featuredGrid = document.getElementById("featuredVehiclesGrid");
    const categoryGrid = document.getElementById("categoryShowcaseGrid");
    const categoryPills = Array.from(document.querySelectorAll("[data-home-cat]"));
    const reviewsPreviewGrid = document.getElementById("homeReviewsPreview");

    let activeCategory = "all";

    function getOffsetISO(days) {
      const d = new Date();
      d.setDate(d.getDate() + days);
      const offset = d.getTimezoneOffset() * 60000;
      return new Date(d.getTime() - offset).toISOString().split("T")[0];
    }

    // Restore or seed default dates cleanly
    const savedSearch = RR.readJSON(RR.KEYS.SEARCH_STATE, {});
    if (pickupCityEl && savedSearch.pickupCity) pickupCityEl.value = savedSearch.pickupCity;
    if (pickupDateEl) pickupDateEl.value = savedSearch.pickupDate || getOffsetISO(1);
    if (returnDateEl) returnDateEl.value = savedSearch.returnDate || getOffsetISO(4);

    if (searchForm) {
      searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const city = pickupCityEl ? pickupCityEl.value.trim() : "";
        const pickup = pickupDateEl ? pickupDateEl.value : "";
        const ret = returnDateEl ? returnDateEl.value : "";

        let msg = "";
        if (!city) {
          msg = "Please select a pickup city before searching.";
        } else if (!pickup || !ret) {
          msg = "Please select both a pickup date and a return date.";
        } else if (new Date(`${ret}T00:00:00`) < new Date(`${pickup}T00:00:00`)) {
          msg = "Return date cannot be earlier than pickup date.";
        }

        if (msg) {
          if (searchErrorEl) {
            searchErrorEl.textContent = msg;
            searchErrorEl.hidden = false;
          }
          return;
        }

        if (searchErrorEl) searchErrorEl.hidden = true;
        RR.writeJSON(RR.KEYS.SEARCH_STATE, {
          pickupCity: city,
          pickupDate: pickup,
          returnDate: ret,
          preferredCategory: "all"
        });

        const params = new URLSearchParams({ city, pickup, return: ret });
        window.location.href = `pages/fleet.html?${params.toString()}`;
      });
    }

    function buildCardHtml(car) {
      const favs = RR.getFavCarIds();
      const liked = favs.includes(car.id);
      const isLimited = car.availability !== "Available";

      return `
        <article class="vehicle-card">
          <div class="vehicle-visual">
            <span class="vehicle-badge">${RR.escapeHtml(car.category)}</span>
            <span class="availability-pill ${isLimited ? "is-limited" : ""}">${RR.escapeHtml(car.availability)}</span>
            <button
              type="button"
              class="heart-btn ${liked ? "is-liked" : ""}"
              data-fav-id="${RR.escapeHtml(car.id)}"
              aria-label="${liked ? "Remove" : "Save"} ${RR.escapeHtml(car.name)} ${liked ? "from" : "to"} Favourites"
              aria-pressed="${liked}"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
              </svg>
            </button>
            <a href="pages/vehicle-details.html?car=${encodeURIComponent(car.id)}" aria-label="View details for ${RR.escapeHtml(car.name)}">
              <img src="${RR.resolveAssetPath(car.image)}" alt="${RR.escapeHtml(car.name)} (${RR.escapeHtml(car.category)})" class="vehicle-img">
            </a>
          </div>
          <div class="vehicle-body">
            <div class="vehicle-title-row">
              <h3 class="vehicle-name">
                <a href="pages/vehicle-details.html?car=${encodeURIComponent(car.id)}">${RR.escapeHtml(car.name)}</a>
              </h3>
              <span class="vehicle-price"><strong>$${car.rate}</strong>/day</span>
            </div>
            <div class="vehicle-specs-row">
              <span class="spec-chip">${car.seats} Seats</span>
              <span class="spec-chip">${RR.escapeHtml(car.transmission)}</span>
              <span class="spec-chip">${RR.escapeHtml(car.mileage)}</span>
            </div>
            <p class="vehicle-hubs">Available in ${RR.escapeHtml(car.cities.join(", "))}</p>
            <div class="vehicle-actions">
              <button type="button" class="btn btn-primary btn-sm" data-select-car="${RR.escapeHtml(car.id)}">View Details</button>
              <button type="button" class="btn btn-outline btn-sm" data-book-car="${RR.escapeHtml(car.id)}">Book Now</button>
            </div>
          </div>
        </article>
      `;
    }

    function renderFeatured() {
      if (!featuredGrid) return;
      const featuredIds = ["apex-sovereign-ls", "bmw-5-series", "range-rover"];
      const cars = featuredIds
        .map((id) => RR.CAR_CATALOG.find((c) => c.id === id))
        .filter(Boolean);
      featuredGrid.innerHTML = cars.map(buildCardHtml).join("");
    }

    function renderCategoryShowcase() {
      if (!categoryGrid) return;
      const list =
        activeCategory === "all"
          ? RR.CAR_CATALOG.slice(0, 6)
          : RR.CAR_CATALOG.filter((c) => c.category === activeCategory);
      categoryGrid.innerHTML = list.map(buildCardHtml).join("");
    }

    function renderReviewsPreview() {
      if (!reviewsPreviewGrid) return;
      const defaultPreview = [
        {
          name: "Ayesha Tariq (Sample)",
          rating: 5,
          title: "Smooth Islamabad Airport Pickup",
          message: "Sample review: Clear pricing breakdown and comfortable Executive Sedan for a 3-day motorway trip."
        },
        {
          name: "Hamza Siddiqui (Sample)",
          rating: 5,
          title: "Great Fuel & Trip Estimator",
          message: "Sample review: Planning stops from Islamabad to Naran ahead of time made budgeting simple."
        },
        {
          name: "Zainab Malik (Sample)",
          rating: 4,
          title: "Clean Fleet & Easy Comparison",
          message: "Sample review: Helpful filters by seats and transmission when choosing an SUV for family travel."
        }
      ];
      const stored = RR.readJSON(RR.KEYS.REVIEWS, null);
      const list = Array.isArray(stored) && stored.length > 0 ? stored.slice(0, 3) : defaultPreview;
      reviewsPreviewGrid.innerHTML = list
        .map((item) => {
          const stars = "★".repeat(item.rating) + "☆".repeat(Math.max(0, 5 - item.rating));
          return `
            <article class="card review-card">
              <div class="review-head">
                <strong>${RR.escapeHtml(item.name)}</strong>
                <span class="star-row" aria-label="${item.rating} out of 5 stars">${stars}</span>
              </div>
              ${item.title ? `<h3 style="margin:0;font-size:1rem;">${RR.escapeHtml(item.title)}</h3>` : ""}
              <p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">${RR.escapeHtml(item.message)}</p>
            </article>
          `;
        })
        .join("");
    }

    function handleCardInteractions(container) {
      if (!container) return;
      container.addEventListener("click", (event) => {
        const favBtn = event.target.closest("[data-fav-id]");
        if (favBtn) {
          RR.toggleFavCar(favBtn.dataset.favId);
          return;
        }
        const selectBtn = event.target.closest("[data-select-car]");
        if (selectBtn) {
          RR.navigateToDetails(selectBtn.dataset.selectCar);
          return;
        }
        const bookBtn = event.target.closest("[data-book-car]");
        if (bookBtn) {
          RR.navigateToBooking(bookBtn.dataset.bookCar);
        }
      });
    }

    categoryPills.forEach((pill) => {
      pill.addEventListener("click", () => {
        activeCategory = pill.dataset.homeCat || "all";
        categoryPills.forEach((p) => {
          const active = p === pill;
          p.classList.toggle("is-active", active);
          p.setAttribute("aria-pressed", String(active));
        });
        renderCategoryShowcase();
      });
    });

    handleCardInteractions(featuredGrid);
    handleCardInteractions(categoryGrid);

    document.addEventListener("rentride:favs-updated", () => {
      renderFeatured();
      renderCategoryShowcase();
    });

    renderFeatured();
    renderCategoryShowcase();
    renderReviewsPreview();
  });
})();
