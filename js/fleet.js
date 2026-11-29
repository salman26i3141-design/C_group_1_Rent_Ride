/* ==========================================================================
   RentRide Fleet Catalogue Script (js/fleet.js)
   Handles dynamic vehicle rendering, sidebar filters, search, sorting,
   Quick-View modal with image gallery switcher, favourites, and URL/localStorage state.
   ========================================================================== */

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const RR = window.RentRide;
    if (!RR) return;

    const searchForm = document.getElementById("fleetSearchForm");
    const searchInput = document.getElementById("fleetSearchInput");
    const sortSelect = document.getElementById("fleetSortSelect");
    const resultsCountEl = document.getElementById("fleetResultsCount");
    const activeSearchBanner = document.getElementById("fleetSearchBanner");
    const gridEl = document.getElementById("fleetVehicleGrid");
    const emptyStateEl = document.getElementById("fleetEmptyState");

    const filterCategoryEl = document.getElementById("filterCategory");
    const filterPriceEl = document.getElementById("filterMaxPrice");
    const filterPriceValEl = document.getElementById("filterMaxPriceValue");
    const filterTransEl = document.getElementById("filterTransmission");
    const filterSeatsEl = document.getElementById("filterSeats");
    const filterAvailEl = document.getElementById("filterAvailability");
    const filterCityEl = document.getElementById("filterCity");
    const applyFiltersBtn = document.getElementById("applyFiltersBtn");
    const resetFiltersBtn = document.getElementById("resetFiltersBtn");
    const emptyResetBtn = document.getElementById("emptyResetBtn");
    const ratePeriodButtons = Array.from(document.querySelectorAll("[data-rate-period]"));
    let ratePeriod = "daily";

    // Quick-View Modal elements
    const quickViewModal = document.getElementById("quickViewModal");
    const closeQuickViewBtn = document.getElementById("closeQuickView");
    const quickViewBody = document.getElementById("quickViewBody");
    const modalBackdrop = document.getElementById("modalBackdrop");

    const filters = {
      query: "",
      category: "all",
      maxPrice: 170,
      transmission: "all",
      seats: "all",
      availability: "all",
      city: "",
      sort: "featured"
    };

    // Hydrate from URL params or localStorage search state
    const urlParams = new URLSearchParams(window.location.search);
    const savedState = RR.readJSON(RR.KEYS.SEARCH_STATE, {});
    const initialCity = urlParams.get("city") || savedState.pickupCity || "";
    const initialCat = urlParams.get("category") || savedState.preferredCategory || "all";
    const pickupDate = urlParams.get("pickup") || savedState.pickupDate || "";
    const returnDate = urlParams.get("return") || savedState.returnDate || "";

    function updateSearchBanner() {
      if (!activeSearchBanner) return;
      const parts = [];
      if (filters.city) parts.push(`City: ${filters.city}`);
      if (pickupDate && returnDate) parts.push(`Dates: ${pickupDate} → ${returnDate}`);
      if (parts.length > 0) {
        activeSearchBanner.textContent = `Active Search — ${parts.join(" • ")}`;
        activeSearchBanner.hidden = false;
      } else {
        activeSearchBanner.hidden = true;
      }
    }

    if (initialCity && filterCityEl) {
      filterCityEl.value = initialCity;
      filters.city = initialCity;
    }
    if (initialCat && filterCategoryEl) {
      filterCategoryEl.value = initialCat;
      filters.category = initialCat;
    }
    updateSearchBanner();

    function readFormControls() {
      filters.query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      filters.category = filterCategoryEl ? filterCategoryEl.value : "all";
      filters.maxPrice = filterPriceEl ? Number(filterPriceEl.value) : 170;
      filters.transmission = filterTransEl ? filterTransEl.value : "all";
      filters.seats = filterSeatsEl ? filterSeatsEl.value : "all";
      filters.availability = filterAvailEl ? filterAvailEl.value : "all";
      filters.city = filterCityEl ? filterCityEl.value : "";
      filters.sort = sortSelect ? sortSelect.value : "featured";
    }

    function persistSearchState() {
      RR.writeJSON(RR.KEYS.SEARCH_STATE, {
        pickupCity: filters.city,
        pickupDate,
        returnDate,
        preferredCategory: filters.category
      });
      updateSearchBanner();
    }

    function getFilteredCars() {
      const list = RR.CAR_CATALOG.filter((car) => {
        if (filters.category !== "all" && car.category !== filters.category) return false;
        if (car.rate > filters.maxPrice) return false;
        if (filters.transmission !== "all") {
          const trans = car.transmission.toLowerCase();
          if (filters.transmission === "Hybrid" && !car.fuelType.toLowerCase().includes("hybrid") && !trans.includes("hybrid")) {
            return false;
          }
          if (filters.transmission === "Automatic" && !trans.includes("automatic")) {
            return false;
          }
        }
        if (filters.seats !== "all") {
          const minSeats = Number(filters.seats);
          if (car.seats < minSeats) return false;
        }
        if (filters.availability !== "all" && car.availability !== filters.availability) return false;
        if (filters.city && !car.cities.includes(filters.city)) return false;
        if (filters.query) {
          const haystack = `${car.name} ${car.category} ${car.transmission} ${car.cities.join(" ")}`.toLowerCase();
          if (!haystack.includes(filters.query)) return false;
        }
        return true;
      });

      if (filters.sort === "price-asc") {
        list.sort((a, b) => a.rate - b.rate);
      } else if (filters.sort === "price-desc") {
        list.sort((a, b) => b.rate - a.rate);
      }
      return list;
    }

    function renderFleet() {
      if (!gridEl) return;
      const cars = getFilteredCars();
      const favs = RR.getFavCarIds();

      if (resultsCountEl) {
        resultsCountEl.textContent = `${cars.length} vehicle${cars.length === 1 ? "" : "s"} found`;
      }

      if (cars.length === 0) {
        gridEl.innerHTML = "";
        if (emptyStateEl) emptyStateEl.hidden = false;
        return;
      }

      if (emptyStateEl) emptyStateEl.hidden = true;

      gridEl.innerHTML = cars
        .map((car) => {
          const liked = favs.includes(car.id);
          const isLimited = car.availability !== "Available";
          const rateLabel = ratePeriod === "weekly" ? "week" : ratePeriod === "weekend" ? "weekend" : "day";
          const rate = ratePeriod === "weekly" ? car.rate * 7 : ratePeriod === "weekend" ? car.rate * 2 : car.rate;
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
                <a href="vehicle-details.html?car=${encodeURIComponent(car.id)}">
                  <img src="${RR.resolveAssetPath(car.image)}" alt="${RR.escapeHtml(car.name)} ${RR.escapeHtml(car.category)}" class="vehicle-img">
                </a>
              </div>
              <div class="vehicle-body">
                <div class="vehicle-title-row">
                  <h3 class="vehicle-name">
                    <a href="vehicle-details.html?car=${encodeURIComponent(car.id)}">${RR.escapeHtml(car.name)}</a>
                  </h3>
                  <span class="vehicle-price"><strong>$${rate}</strong>/${rateLabel}</span>
                </div>
                <div class="vehicle-specs-row">
                  <span class="spec-chip">${car.seats} Seats</span>
                  <span class="spec-chip">${RR.escapeHtml(car.transmission)}</span>
                  <span class="spec-chip">${RR.escapeHtml(car.mileage)}</span>
                </div>
                <p class="vehicle-hubs">Locations: ${RR.escapeHtml(car.cities.join(", "))}</p>
                <div class="vehicle-quick-row">
                  <button type="button" class="text-link" data-quick-view="${RR.escapeHtml(car.id)}">Quick View Gallery</button>
                  <span style="font-size:0.8rem;color:var(--text-muted);">Rating: ${car.rating.toFixed(1)} ★</span>
                </div>
                <div class="vehicle-actions">
                  <button type="button" class="btn btn-primary btn-sm" data-select-car="${RR.escapeHtml(car.id)}">Select Car</button>
                  <button type="button" class="btn btn-outline btn-sm" data-book-car="${RR.escapeHtml(car.id)}">Book Now</button>
                </div>
              </div>
            </article>
          `;
        })
        .join("");
    }

    function openQuickView(carId) {
      if (!quickViewModal || !quickViewBody) return;
      const car = RR.CAR_CATALOG.find((c) => c.id === carId);
      if (!car) return;
      const gallery = car.gallery && car.gallery.length ? car.gallery : [car.image];

      quickViewBody.innerHTML = `
        <div class="quickview-grid">
          <div>
            <div class="gallery-main-frame">
              <img id="qvMainImg" src="${RR.resolveAssetPath(gallery[0])}" alt="${RR.escapeHtml(car.name)}" class="gallery-main-img">
            </div>
            <div class="gallery-thumbs" style="grid-template-columns:repeat(${Math.min(4, gallery.length)}, minmax(0, 1fr));">
              ${gallery
                .map(
                  (img, idx) => `
                  <button type="button" class="gallery-thumb-btn ${idx === 0 ? "is-active" : ""}" data-qv-img="${RR.resolveAssetPath(img)}" aria-label="View image ${idx + 1}">
                    <img src="${RR.resolveAssetPath(img)}" alt="${RR.escapeHtml(car.name)} photo ${idx + 1}">
                  </button>
                `
                )
                .join("")}
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            <span class="section-eyebrow" style="margin:0;">${RR.escapeHtml(car.category)} &bull; ${RR.escapeHtml(car.availability)}</span>
            <h3 style="margin:0;font-size:1.35rem;">${RR.escapeHtml(car.name)}</h3>
            <p style="margin:0;color:var(--text-secondary);font-size:0.92rem;">${RR.escapeHtml(car.description)}</p>
            <div class="price-highlight-box">
              <span>Daily Rate</span>
              <strong style="font-size:1.35rem;color:var(--teal-accent);">$${car.rate}/day</strong>
            </div>
            <div class="vehicle-specs-row">
              <span class="spec-chip">${car.seats} Seats</span>
              <span class="spec-chip">${RR.escapeHtml(car.transmission)}</span>
              <span class="spec-chip">${RR.escapeHtml(car.mileage)}</span>
              <span class="spec-chip">${RR.escapeHtml(car.luggage)}</span>
            </div>
            <p style="margin:0;font-size:0.84rem;color:var(--text-muted);">Available in: ${RR.escapeHtml(car.cities.join(", "))}</p>
            <div style="display:flex;gap:0.6rem;margin-top:auto;">
              <a href="vehicle-details.html?car=${encodeURIComponent(car.id)}" class="btn btn-primary" style="flex:1;">Full Details</a>
              <button type="button" class="btn btn-outline" data-qv-book="${RR.escapeHtml(car.id)}" style="flex:1;">Book Now</button>
            </div>
          </div>
        </div>
      `;

      if (window.RentRideCloseOverlays) window.RentRideCloseOverlays();
      quickViewModal.hidden = false;
      if (modalBackdrop) modalBackdrop.hidden = false;
    }

    if (quickViewBody) {
      quickViewBody.addEventListener("click", (event) => {
        const thumb = event.target.closest("[data-qv-img]");
        if (thumb) {
          const mainImg = document.getElementById("qvMainImg");
          if (mainImg) mainImg.src = thumb.dataset.qvImg;
          quickViewBody.querySelectorAll("[data-qv-img]").forEach((btn) => btn.classList.remove("is-active"));
          thumb.classList.add("is-active");
          return;
        }
        const bookBtn = event.target.closest("[data-qv-book]");
        if (bookBtn) {
          RR.navigateToBooking(bookBtn.dataset.qvBook);
        }
      });
    }

    if (closeQuickViewBtn) {
      closeQuickViewBtn.addEventListener("click", () => {
        if (window.RentRideCloseOverlays) window.RentRideCloseOverlays();
      });
    }

    function resetAllFilters() {
      if (searchInput) searchInput.value = "";
      if (filterCategoryEl) filterCategoryEl.value = "all";
      if (filterPriceEl) filterPriceEl.value = "170";
      if (filterPriceValEl) filterPriceValEl.textContent = "$170/day";
      if (filterTransEl) filterTransEl.value = "all";
      if (filterSeatsEl) filterSeatsEl.value = "all";
      if (filterAvailEl) filterAvailEl.value = "all";
      if (filterCityEl) filterCityEl.value = "";
      if (sortSelect) sortSelect.value = "featured";
      readFormControls();
      persistSearchState();
      renderFleet();
    }

    if (filterPriceEl && filterPriceValEl) {
      filterPriceEl.addEventListener("input", () => {
        filterPriceValEl.textContent = `$${filterPriceEl.value}/day`;
        readFormControls();
        renderFleet();
      });
      filterPriceEl.addEventListener("change", () => {
        readFormControls();
        persistSearchState();
        renderFleet();
      });
    }

    if (searchForm) {
      searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        readFormControls();
        renderFleet();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        readFormControls();
        renderFleet();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener("change", () => {
        readFormControls();
        renderFleet();
      });
    }

    if (applyFiltersBtn) {
      applyFiltersBtn.addEventListener("click", () => {
        readFormControls();
        persistSearchState();
        renderFleet();
      });
    }

    [filterCategoryEl, filterTransEl, filterSeatsEl, filterAvailEl, filterCityEl].forEach((el) => {
      if (el) {
        el.addEventListener("change", () => {
          readFormControls();
          persistSearchState();
          renderFleet();
        });
      }
    });

    if (resetFiltersBtn) resetFiltersBtn.addEventListener("click", resetAllFilters);
    if (emptyResetBtn) emptyResetBtn.addEventListener("click", resetAllFilters);
    ratePeriodButtons.forEach((button) => {
      button.addEventListener("click", () => {
        ratePeriod = button.dataset.ratePeriod;
        ratePeriodButtons.forEach((option) => option.setAttribute("aria-pressed", String(option === button)));
        renderFleet();
      });
    });

    if (gridEl) {
      gridEl.addEventListener("click", (event) => {
        const favBtn = event.target.closest("[data-fav-id]");
        if (favBtn) {
          RR.toggleFavCar(favBtn.dataset.favId);
          return;
        }
        const qvBtn = event.target.closest("[data-quick-view]");
        if (qvBtn) {
          openQuickView(qvBtn.dataset.quickView);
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

    document.addEventListener("rentride:favs-updated", renderFleet);

    readFormControls();
    renderFleet();
  });
})();
