/* ==========================================================================
   RentRide Fare & Fuel Calculator Script (js/calculator.js)
   Formulas:
     Fuel Required = Distance / Mileage
     Fuel Cost = Fuel Required * Fuel Price
     Rental Cost = Rental Days * Daily Rental Rate
     Estimated Total = Fuel Cost + Rental Cost
   ========================================================================== */

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const RR = window.RentRide;
    if (!RR) return;

    const form = document.getElementById("calculatorForm");
    const presetButtons = Array.from(document.querySelectorAll("[data-calc-preset]"));
    const distanceInput = document.getElementById("calcDistance");
    const mileageInput = document.getElementById("calcMileage");
    const fuelPriceInput = document.getElementById("calcFuelPrice");
    const durationInput = document.getElementById("calcDays");
    const dailyRateInput = document.getElementById("calcDailyRate");
    const startDateInput = document.getElementById("calcStartDate");
    const endDateInput = document.getElementById("calcEndDate");
    const resetBtn = document.getElementById("calcResetBtn");

    const errDistance = document.getElementById("errDistance");
    const errMileage = document.getElementById("errMileage");
    const errFuelPrice = document.getElementById("errFuelPrice");
    const errDays = document.getElementById("errDays");
    const errDailyRate = document.getElementById("errDailyRate");
    const errDateRange = document.getElementById("errDateRange");

    const resFuelLitres = document.getElementById("resFuelLitres");
    const resFuelCost = document.getElementById("resFuelCost");
    const resRentalCost = document.getElementById("resRentalCost");
    const resTotalCost = document.getElementById("resTotalCost");
    const resSummaryNote = document.getElementById("resSummaryNote");
    const calcPreviewImg = document.getElementById("calcPreviewImg");
    const calcPreviewTitle = document.getElementById("calcPreviewTitle");
    const calcPreviewMeta = document.getElementById("calcPreviewMeta");

    const PRESET_MEDIA = {
      Sedan: {
        img: "../assets/images/car-sedan-silver.jpg",
        title: "Sedan Class Preview",
        meta: "Toyota Corolla / Executive Sedan • 18 km/l • $58/day"
      },
      SUV: {
        img: "../assets/images/car-trailblaze-suv.jpg",
        title: "SUV Class Preview",
        meta: "TrailBlaze AWD SUV • 13 km/l • $88/day"
      },
      Van: {
        img: "../assets/images/car-van.jpg",
        title: "Touring Van Preview",
        meta: "Grand Voyager Touring Van • 12 km/l • $110/day"
      },
      Luxury: {
        img: "../assets/images/hero-bmw-luxury-sedan.jpg",
        title: "Luxury Class Preview",
        meta: "BMW 5 Series Executive • 14 km/l • $135/day"
      }
    };

    function setError(input, errEl, message) {
      if (errEl) {
        errEl.textContent = message;
        errEl.hidden = !message;
      }
      if (input) {
        if (message) {
          input.setAttribute("aria-invalid", "true");
        } else {
          input.removeAttribute("aria-invalid");
        }
      }
    }

    function validateAll() {
      let ok = true;

      const dist = Number(distanceInput ? distanceInput.value : 0);
      if (!Number.isFinite(dist) || dist <= 0) {
        setError(distanceInput, errDistance, "Distance must be greater than 0 km.");
        ok = false;
      } else {
        setError(distanceInput, errDistance, "");
      }

      const mileage = Number(mileageInput ? mileageInput.value : 0);
      if (!Number.isFinite(mileage) || mileage <= 0) {
        setError(mileageInput, errMileage, "Vehicle mileage must be greater than 0 km/l (cannot divide by zero).");
        ok = false;
      } else {
        setError(mileageInput, errMileage, "");
      }

      const fuelPrice = Number(fuelPriceInput ? fuelPriceInput.value : -1);
      if (!Number.isFinite(fuelPrice) || fuelPrice <= 0) {
        setError(fuelPriceInput, errFuelPrice, "Fuel price must be greater than $0.00.");
        ok = false;
      } else {
        setError(fuelPriceInput, errFuelPrice, "");
      }

      const startDate = startDateInput ? startDateInput.value : "";
      const endDate = endDateInput ? endDateInput.value : "";
      if (startDate || endDate) {
        if (!startDate || !endDate) {
          setError(endDateInput, errDateRange, "Choose both trip dates or leave both blank.");
          ok = false;
        } else {
          const start = new Date(`${startDate}T00:00:00`);
          const end = new Date(`${endDate}T00:00:00`);
          if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
            setError(endDateInput, errDateRange, "End date must be the same as or later than the start date.");
            ok = false;
          } else {
            setError(endDateInput, errDateRange, "");
            if (durationInput) {
              const dateDays = Math.max(1, Math.round((end - start) / 86400000));
              durationInput.value = String(dateDays);
            }
          }
        }
      } else {
        setError(endDateInput, errDateRange, "");
      }

      const days = Number(durationInput ? durationInput.value : 0);
      if (!Number.isFinite(days) || days <= 0) {
        setError(durationInput, errDays, "Rental duration must be at least 1 day.");
        ok = false;
      } else {
        setError(durationInput, errDays, "");
      }

      const rate = Number(dailyRateInput ? dailyRateInput.value : -1);
      if (!Number.isFinite(rate) || rate < 0 || dailyRateInput.value.trim() === "") {
        setError(dailyRateInput, errDailyRate, "Daily rental rate cannot be negative or empty.");
        ok = false;
      } else {
        setError(dailyRateInput, errDailyRate, "");
      }

      return ok;
    }

    function computeAndRender() {
      if (!validateAll()) {
        if (resSummaryNote) {
          resSummaryNote.textContent = "Please correct the highlighted fields to update your estimate.";
        }
        return;
      }

      const distance = Number(distanceInput.value);
      const mileage = Number(mileageInput.value);
      const fuelPrice = Number(fuelPriceInput.value);
      const days = Number(durationInput.value);
      const dailyRate = Number(dailyRateInput.value);

      const fuelRequired = distance / mileage;
      const fuelCost = fuelRequired * fuelPrice;
      const rentalCost = days * dailyRate;
      const totalEstimated = fuelCost + rentalCost;

      if (resFuelLitres) resFuelLitres.textContent = `${fuelRequired.toFixed(2)} L`;
      if (resFuelCost) resFuelCost.textContent = RR.formatCurrency(fuelCost);
      if (resRentalCost) resRentalCost.textContent = RR.formatCurrency(rentalCost);
      if (resTotalCost) resTotalCost.textContent = RR.formatCurrency(totalEstimated);
      if (resSummaryNote) {
        resSummaryNote.textContent = `Estimate for ${distance} km at ${mileage} km/l and ${days} day${days === 1 ? "" : "s"} ($${dailyRate.toFixed(2)}/day).`;
      }
    }

    function syncPresetHighlight() {
      const currentMileage = mileageInput ? mileageInput.value.trim() : "";
      const currentRate = dailyRateInput ? dailyRateInput.value.trim() : "";
      let matchedPreset = null;
      presetButtons.forEach((b) => {
        const matches = b.dataset.mileage === currentMileage && b.dataset.rate === currentRate;
        b.classList.toggle("is-active", matches);
        b.setAttribute("aria-pressed", String(matches));
        if (matches) matchedPreset = b.dataset.calcPreset || null;
      });
      if (calcPreviewImg && calcPreviewTitle && calcPreviewMeta) {
        const media = matchedPreset ? PRESET_MEDIA[matchedPreset] : null;
        if (media) {
          calcPreviewImg.src = media.img;
          calcPreviewImg.alt = media.title;
          calcPreviewTitle.textContent = media.title;
          calcPreviewMeta.textContent = media.meta;
        } else {
          calcPreviewImg.src = "../assets/images/hero-bmw-luxury-sedan.jpg";
          calcPreviewImg.alt = "Custom RentRide luxury vehicle cost estimate preview";
          calcPreviewTitle.textContent = "Custom Trip Estimate";
          calcPreviewMeta.textContent = `${currentMileage || "—"} km/l • $${currentRate || "0"}/day`;
        }
      }
    }

    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (mileageInput && btn.dataset.mileage) mileageInput.value = btn.dataset.mileage;
        if (dailyRateInput && btn.dataset.rate) dailyRateInput.value = btn.dataset.rate;
        syncPresetHighlight();
        computeAndRender();
      });
    });

    [distanceInput, mileageInput, fuelPriceInput, durationInput, dailyRateInput, startDateInput, endDateInput].forEach((el) => {
      if (el) {
        el.addEventListener("input", () => {
          syncPresetHighlight();
          computeAndRender();
        });
      }
    });

    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        computeAndRender();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (distanceInput) distanceInput.value = "240";
        if (mileageInput) mileageInput.value = "18";
        if (fuelPriceInput) fuelPriceInput.value = "1.05";
        if (durationInput) durationInput.value = "3";
        if (dailyRateInput) dailyRateInput.value = "58";
        if (startDateInput) startDateInput.value = "";
        if (endDateInput) endDateInput.value = "";
        try {
          localStorage.removeItem(RR.KEYS.ESTIMATOR_PREFILL);
        } catch {
          // Ignore storage errors cleanly.
        }
        syncPresetHighlight();
        computeAndRender();
      });
    }

    // Apply prefill from Trip Planner or Vehicle Details if present
    const prefill = RR.readJSON(RR.KEYS.ESTIMATOR_PREFILL, null);
    if (prefill) {
      if (distanceInput && prefill.distanceKm) distanceInput.value = String(prefill.distanceKm);
      if (mileageInput && prefill.mileageKmL) mileageInput.value = String(prefill.mileageKmL);
      if (durationInput && prefill.days) durationInput.value = String(prefill.days);
      if (dailyRateInput && prefill.rate) dailyRateInput.value = String(prefill.rate);
    }

    syncPresetHighlight();
    computeAndRender();
  });
})();
