/* ==========================================================================
   RentRide Vehicle Details Script (js/vehicle-details.js)
   Loads selected car via URL parameter or localStorage, manages gallery switching,
   rental duration price calculation, favourites, booking redirect, and similar cars.
   ========================================================================== */

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const RR = window.RentRide;
    if (!RR) return;

    const params = new URLSearchParams(window.location.search);
    const paramId = params.get("car");
    const storedCar = RR.readJSON(RR.KEYS.SELECTED_CAR, null);

    let car =
      RR.CAR_CATALOG.find((c) => c.id === paramId) ||
      (storedCar && RR.CAR_CATALOG.find((c) => c.id === storedCar.id)) ||
      RR.CAR_CATALOG[0];

    RR.writeJSON(RR.KEYS.SELECTED_CAR, car);

    const gallery = car.gallery && car.gallery.length ? car.gallery : [car.image];
    let currentImgIndex = 0;

    // DOM elements
    const mainImg = document.getElementById("detailsMainImg");
    const thumbsWrap = document.getElementById("detailsThumbs");
    const prevBtn = document.getElementById("galleryPrevBtn");
    const nextBtn = document.getElementById("galleryNextBtn");

    const titleEl = document.getElementById("detailsTitle");
    const categoryEl = document.getElementById("detailsCategory");
    const ratingEl = document.getElementById("detailsRating");
    const rateEl = document.getElementById("detailsDailyRate");
    const durationSelect = document.getElementById("detailsDurationSelect");
    const totalPriceEl = document.getElementById("detailsTotalPrice");
    const favBtn = document.getElementById("detailsFavBtn");
    const bookNowBtn = document.getElementById("detailsBookNowBtn");
    const estimateCostBtn = document.getElementById("detailsEstimateBtn");

    const descEl = document.getElementById("detailsDescription");
    const specsGrid = document.getElementById("detailsSpecsGrid");
    const featuresList = document.getElementById("detailsFeaturesList");
    const optionsGrid = document.getElementById("detailsRentalOptions");
    const availabilityEl = document.getElementById("detailsAvailabilityBox");
    const similarGrid = document.getElementById("similarVehiclesGrid");

    function updateGallery(index) {
      currentImgIndex = (index + gallery.length) % gallery.length;
      if (mainImg) {
        mainImg.src = RR.resolveAssetPath(gallery[currentImgIndex]);
        mainImg.alt = `${car.name} view ${currentImgIndex + 1}`;
      }
      if (thumbsWrap) {
        thumbsWrap.querySelectorAll("[data-thumb-index]").forEach((btn) => {
          btn.classList.toggle("is-active", Number(btn.dataset.thumbIndex) === currentImgIndex);
        });
      }
    }

    function updateDurationPrice() {
      const days = durationSelect ? Math.max(1, Number(durationSelect.value) || 1) : 3;
      // Apply gentle weekly discount preview when >= 7 days
      const discountFactor = days >= 7 ? 0.9 : 1;
      const estimated = Math.round(car.rate * days * discountFactor);
      if (totalPriceEl) {
        totalPriceEl.innerHTML = `<strong>$${estimated}</strong> for ${days} day${days === 1 ? "" : "s"}${days >= 7 ? " (10% weekly rate preview)" : ""}`;
      }
    }

    function syncFavState() {
      if (!favBtn) return;
      const liked = RR.getFavCarIds().includes(car.id);
      favBtn.classList.toggle("is-liked", liked);
      favBtn.setAttribute("aria-pressed", String(liked));
      favBtn.textContent = liked ? "♥ Saved in Favourites" : "♡ Save to Favourites";
    }

    function renderVehicle() {
      document.title = `${car.name} | Vehicle Details | RentRide`;
      if (titleEl) titleEl.textContent = car.name;
      if (categoryEl) categoryEl.textContent = car.category;
      if (ratingEl) ratingEl.textContent = `${car.rating.toFixed(1)} ★ (Illustrative Rating)`;
      if (rateEl) rateEl.textContent = `$${car.rate}/day`;
      if (descEl) descEl.textContent = car.description;

      if (thumbsWrap) {
        thumbsWrap.innerHTML = gallery
          .map(
            (img, idx) => `
            <button type="button" class="gallery-thumb-btn ${idx === 0 ? "is-active" : ""}" data-thumb-index="${idx}" aria-label="Show photo ${idx + 1}">
              <img src="${RR.resolveAssetPath(img)}" alt="${RR.escapeHtml(car.name)} thumbnail ${idx + 1}">
            </button>
          `
          )
          .join("");
      }
      updateGallery(0);
      updateDurationPrice();
      syncFavState();

      if (specsGrid) {
        const specs = [
          { label: "Category", value: car.category },
          { label: "Seating Capacity", value: `${car.seats} Passengers` },
          { label: "Transmission", value: car.transmission },
          { label: "Fuel Efficiency", value: car.mileage },
          { label: "Powertrain", value: car.fuelType },
          { label: "Luggage Space", value: car.luggage }
        ];
        specsGrid.innerHTML = specs
          .map(
            (s) => `
            <div class="spec-box">
              <span class="spec-box-label">${RR.escapeHtml(s.label)}</span>
              <span class="spec-box-value">${RR.escapeHtml(s.value)}</span>
            </div>
          `
          )
          .join("");
      }

      if (featuresList) {
        featuresList.innerHTML = car.features
          .map((feat) => `<li class="feature-tag">${RR.escapeHtml(feat)}</li>`)
          .join("");
      }

      if (optionsGrid) {
        const weekendTotal = Math.round(car.rate * 2 * 0.95);
        const weeklyTotal = Math.round(car.rate * 7 * 0.9);
        optionsGrid.innerHTML = `
          <div class="spec-box">
            <span class="spec-box-label">Daily Standard</span>
            <span class="spec-box-value">$${car.rate}/day</span>
          </div>
          <div class="spec-box">
            <span class="spec-box-label">Weekend Package (2 Days)</span>
            <span class="spec-box-value">$${weekendTotal} total</span>
          </div>
          <div class="spec-box">
            <span class="spec-box-label">Weekly Package (7 Days)</span>
            <span class="spec-box-value">$${weeklyTotal} total</span>
          </div>
        `;
      }

      if (availabilityEl) {
        availabilityEl.innerHTML = `
          <p style="margin:0 0 0.5rem;"><strong>Status:</strong> ${RR.escapeHtml(car.availability)}</p>
          <p style="margin:0;color:var(--text-secondary);">Available Pickup Hubs: ${RR.escapeHtml(car.cities.join(", "))}</p>
        `;
      }

      if (similarGrid) {
        const similar = RR.CAR_CATALOG.filter((c) => c.id !== car.id && c.category === car.category)
          .concat(RR.CAR_CATALOG.filter((c) => c.id !== car.id && c.category !== car.category))
          .slice(0, 3);

        similarGrid.innerHTML = similar
          .map(
            (sim) => `
            <article class="vehicle-card">
              <div class="vehicle-visual">
                <span class="vehicle-badge">${RR.escapeHtml(sim.category)}</span>
                <a href="vehicle-details.html?car=${encodeURIComponent(sim.id)}">
                  <img src="${RR.resolveAssetPath(sim.image)}" alt="${RR.escapeHtml(sim.name)}" class="vehicle-img">
                </a>
              </div>
              <div class="vehicle-body">
                <div class="vehicle-title-row">
                  <h3 class="vehicle-name">${RR.escapeHtml(sim.name)}</h3>
                  <span class="vehicle-price"><strong>$${sim.rate}</strong>/day</span>
                </div>
                <p class="vehicle-hubs">${sim.seats} Seats &bull; ${RR.escapeHtml(sim.transmission)} &bull; ${RR.escapeHtml(sim.mileage)}</p>
                <div class="vehicle-actions" style="grid-template-columns:1fr;">
                  <a href="vehicle-details.html?car=${encodeURIComponent(sim.id)}" class="btn btn-primary btn-sm">View Vehicle</a>
                </div>
              </div>
            </article>
          `
          )
          .join("");
      }
    }

    if (prevBtn) prevBtn.addEventListener("click", () => updateGallery(currentImgIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => updateGallery(currentImgIndex + 1));

    if (thumbsWrap) {
      thumbsWrap.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-thumb-index]");
        if (btn) updateGallery(Number(btn.dataset.thumbIndex));
      });
    }

    if (durationSelect) durationSelect.addEventListener("change", updateDurationPrice);

    if (favBtn) {
      favBtn.addEventListener("click", () => {
        RR.toggleFavCar(car.id);
        syncFavState();
      });
    }

    if (bookNowBtn) {
      bookNowBtn.addEventListener("click", () => {
        const days = durationSelect ? Number(durationSelect.value) || 3 : 3;
        RR.navigateToBooking(car.id, days);
      });
    }

    if (estimateCostBtn) {
      estimateCostBtn.addEventListener("click", () => {
        const days = durationSelect ? Number(durationSelect.value) || 3 : 3;
        RR.writeJSON(RR.KEYS.ESTIMATOR_PREFILL, {
          vehicleId: car.id,
          vehicleName: car.name,
          rate: car.rate,
          mileageKmL: car.mileageNum,
          days
        });
        window.location.href = "calculator.html";
      });
    }

    document.addEventListener("rentride:favs-updated", syncFavState);
    renderVehicle();
  });
})();
