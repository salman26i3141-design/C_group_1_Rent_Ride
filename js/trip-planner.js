/* ==========================================================================
   RentRide Trip & Road-Trip Planner Script (js/trip-planner.js)
   Manages multi-stop itinerary builder (add/edit/remove stops), vehicle choice,
   validation, localStorage Save/Load/Clear, distance & cost estimation,
   and schematic SVG route preview.
   ========================================================================== */

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const RR = window.RentRide;
    if (!RR) return;

    const form = document.getElementById("tripPlannerForm");
    const pickupInput = document.getElementById("tripPickup");
    const destInput = document.getElementById("tripDestination");
    const useLocationBtn = document.getElementById("tripUseLocationBtn");
    const locationStatus = document.getElementById("tripLocationStatus");
    const vehicleSelect = document.getElementById("tripVehicleSelect");
    const distanceInput = document.getElementById("tripDistanceKm");
    const durationInput = document.getElementById("tripDurationDays");

    const newStopNameEl = document.getElementById("newStopName");
    const newStopDistEl = document.getElementById("newStopDistance");
    const addStopBtn = document.getElementById("addStopBtn");
    const orderStopsBtn = document.getElementById("orderStopsBtn");
    const stopsListEl = document.getElementById("tripStopsList");

    const saveTripBtn = document.getElementById("saveTripBtn");
    const loadTripBtn = document.getElementById("loadTripBtn");
    const clearTripBtn = document.getElementById("clearTripBtn");
    const errorEl = document.getElementById("tripValidationMsg");
    const statusEl = document.getElementById("tripStatusMsg");

    const summaryRouteTitle = document.getElementById("summaryRouteTitle");
    const summaryVehicleMeta = document.getElementById("summaryVehicleMeta");
    const summaryVehicleImg = document.getElementById("summaryVehicleImg");
    const summaryDistanceEl = document.getElementById("summaryDistanceVal");
    const summaryDriveTimeEl = document.getElementById("summaryDriveTimeVal");
    const summaryStopsCountEl = document.getElementById("summaryStopsCountVal");
    const summaryEstCostEl = document.getElementById("summaryEstCostVal");
    const summaryStopsTimeline = document.getElementById("summaryStopsTimeline");
    const routeSvgEl = document.getElementById("schematicRouteSvg");
    const routeZoomFrame = document.querySelector(".schematic-map-box");
    const routeZoomLevel = document.getElementById("routeZoomLevel");
    const routeZoomIn = document.getElementById("routeZoomIn");
    const routeZoomOut = document.getElementById("routeZoomOut");
    const routeZoomReset = document.getElementById("routeZoomReset");
    let routeZoom = 1;
    const passToCalcBtn = document.getElementById("tripToCalculatorBtn");

    let stops = [
      { id: "stop-1", name: "Abbottabad Pine Overlook", legKm: 115 },
      { id: "stop-2", name: "Balakot Riverside Stop", legKm: 75 }
    ];

    // Populate Vehicle dropdown from shared catalog
    if (vehicleSelect) {
      vehicleSelect.innerHTML = RR.CAR_CATALOG.map(
        (car) => `<option value="${RR.escapeHtml(car.id)}">${RR.escapeHtml(car.name)} (${RR.escapeHtml(car.category)} • $${car.rate}/day • ${car.mileageNum} km/l)</option>`
      ).join("");

      const selectedCar = RR.readJSON(RR.KEYS.SELECTED_CAR, null);
      if (selectedCar && RR.CAR_CATALOG.some((c) => c.id === selectedCar.id)) {
        vehicleSelect.value = selectedCar.id;
      }
    }

    function showStatus(msg, isError) {
      if (isError) {
        if (errorEl) {
          errorEl.textContent = msg;
          errorEl.hidden = false;
        }
        if (statusEl) statusEl.hidden = true;
      } else {
        if (errorEl) errorEl.hidden = true;
        if (statusEl) {
          statusEl.textContent = msg;
          statusEl.hidden = false;
        }
      }
    }

    function getSelectedCar() {
      const id = vehicleSelect ? vehicleSelect.value : RR.CAR_CATALOG[0].id;
      return RR.CAR_CATALOG.find((c) => c.id === id) || RR.CAR_CATALOG[0];
    }

    function getTotalDistance() {
      const baseKm = Math.max(0, Number(distanceInput ? distanceInput.value : 0) || 0);
      const stopsKm = stops.reduce((sum, s) => sum + (Number(s.legKm) || 0), 0);
      return baseKm > 0 ? baseKm : stopsKm;
    }

    function renderStopsList() {
      if (!stopsListEl) return;
      if (stops.length === 0) {
        stopsListEl.innerHTML = `<p style="margin:0;color:var(--text-muted);font-size:0.88rem;">No intermediate stops added yet. Use the inputs above to add stops.</p>`;
        return;
      }

      stopsListEl.innerHTML = stops
        .map(
          (stop, idx) => `
          <div class="stop-row" data-stop-id="${RR.escapeHtml(stop.id)}">
            <input
              type="text"
              class="form-control"
              data-edit-stop-name="${RR.escapeHtml(stop.id)}"
              value="${RR.escapeHtml(stop.name)}"
              aria-label="Stop ${idx + 1} name"
            >
            <input
              type="number"
              class="form-control"
              min="1"
              step="1"
              data-edit-stop-km="${RR.escapeHtml(stop.id)}"
              value="${stop.legKm}"
              aria-label="Stop ${idx + 1} leg distance in km"
            >
            <button type="button" class="btn btn-secondary btn-sm" data-remove-stop="${RR.escapeHtml(stop.id)}">Remove</button>
          </div>
        `
        )
        .join("");
    }

    function renderSchematicRoute(pickup, destination, totalKm) {
      if (!routeSvgEl) return;
      const nodes = [pickup || "Pickup", ...stops.map((s) => s.name), destination || "Destination"];
      const width = 520;
      const paddingX = 48;
      const span = width - paddingX * 2;
      const y = 78;

      const points = nodes.map((label, idx) => {
        const x = nodes.length === 1 ? width / 2 : paddingX + (span * idx) / (nodes.length - 1);
        return { x, y: idx % 2 === 0 ? y : y - 16, label };
      });

      const pathD = points.map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`).join(" ");

      const circles = points
        .map((pt, idx) => {
          const isEnd = idx === 0 || idx === points.length - 1;
          const shortLabel = pt.label.length > 14 ? `${pt.label.slice(0, 12)}…` : pt.label;
          return `
            <g>
              <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${isEnd ? 8 : 6}" fill="${isEnd ? "#119B8E" : "#F5A623"}" stroke="#FFFFFF" stroke-width="2" />
              <text x="${pt.x.toFixed(1)}" y="${(pt.y + 24).toFixed(1)}" text-anchor="middle" fill="#E2E8F0" font-size="11" font-family="Inter, sans-serif">${RR.escapeHtml(shortLabel)}</text>
            </g>
          `;
        })
        .join("");

      routeSvgEl.innerHTML = `
        <rect x="0" y="0" width="${width}" height="135" rx="10" fill="#0F2034" />
        <path d="${pathD}" fill="none" stroke="#119B8E" stroke-width="3.5" stroke-dasharray="7 5" />
        ${circles}
        <text x="16" y="22" fill="#94A3B8" font-size="11" font-family="Inter, sans-serif">Schematic Route Preview (Entered Distance: ${totalKm} km)</text>
      `;
    }

    function updateSummary() {
      const pickup = pickupInput ? pickupInput.value.trim() : "";
      const dest = destInput ? destInput.value.trim() : "";
      const car = getSelectedCar();
      const totalKm = getTotalDistance();
      const days = Math.max(1, Number(durationInput ? durationInput.value : 1) || 1);

      const estDriveHours = totalKm > 0 ? (totalKm / 65).toFixed(1) : "0.0";
      const fuelLitres = totalKm / (car.mileageNum || 15);
      const assumedFuelPrice = 1.05; // illustrative per-litre USD estimate
      const estTripCost = days * car.rate + fuelLitres * assumedFuelPrice;

      if (summaryRouteTitle) {
        summaryRouteTitle.textContent = `${pickup || "Pickup"} → ${dest || "Destination"}`;
      }
      if (summaryVehicleMeta) {
        summaryVehicleMeta.textContent = `${car.name} (${car.category}) • $${car.rate}/day • ${car.mileage}`;
      }
      if (summaryVehicleImg) {
        summaryVehicleImg.src = RR.resolveAssetPath(car.image);
        summaryVehicleImg.alt = car.name;
      }
      if (summaryDistanceEl) summaryDistanceEl.textContent = `${totalKm} km`;
      if (summaryDriveTimeEl) summaryDriveTimeEl.textContent = `~${estDriveHours} hrs (${days} day${days === 1 ? "" : "s"})`;
      if (summaryStopsCountEl) summaryStopsCountEl.textContent = String(stops.length);
      if (summaryEstCostEl) summaryEstCostEl.textContent = RR.formatCurrency(estTripCost);

      if (summaryStopsTimeline) {
        const items = [
          `<li><strong>Start:</strong> ${RR.escapeHtml(pickup || "Not set")}</li>`,
          ...stops.map((s, idx) => `<li><strong>Stop ${idx + 1}:</strong> ${RR.escapeHtml(s.name)} (${s.legKm} km leg)</li>`),
          `<li><strong>Destination:</strong> ${RR.escapeHtml(dest || "Not set")}</li>`
        ];
        summaryStopsTimeline.innerHTML = items.join("");
      }

      renderSchematicRoute(pickup, dest, totalKm);
    }

    function validateTripForm() {
      const pickup = pickupInput ? pickupInput.value.trim() : "";
      const dest = destInput ? destInput.value.trim() : "";
      const dist = Number(distanceInput ? distanceInput.value : 0);
      const days = Number(durationInput ? durationInput.value : 0);

      if (!pickup || !dest) {
        showStatus("Please enter both a Pickup Location and a Destination.", true);
        return false;
      }
      if (!Number.isFinite(dist) || dist <= 0) {
        showStatus("Travel Distance must be greater than 0 km.", true);
        return false;
      }
      if (!Number.isFinite(days) || days <= 0) {
        showStatus("Estimated Duration must be at least 1 day.", true);
        return false;
      }
      return true;
    }

    function saveTrip() {
      if (!validateTripForm()) return;
      const car = getSelectedCar();
      const payload = {
        pickup: pickupInput.value.trim(),
        destination: destInput.value.trim(),
        vehicleId: car.id,
        distanceKm: Number(distanceInput.value),
        durationDays: Number(durationInput.value),
        stops: stops.map((s) => ({ ...s })),
        savedAt: new Date().toISOString()
      };
      RR.writeJSON(RR.KEYS.TRIP_PLANNER, payload);

      // Also save summary into Favourite Rides drawer so shared wishlist reflects it
      const favRides = RR.getFavRides().filter((r) => r.id !== "planner-latest");
      favRides.unshift({
        id: "planner-latest",
        routeName: `${payload.pickup} → ${payload.destination}`,
        summary: `${payload.distanceKm} km • ${payload.durationDays}d • ${car.name}`
      });
      RR.writeJSON(RR.KEYS.FAV_RIDES, favRides.slice(0, 5));
      RR.syncHeaderBadges();
      showStatus("Trip itinerary saved to localStorage.", false);
    }

    function loadSavedTrip() {
      const saved = RR.readJSON(RR.KEYS.TRIP_PLANNER, null);
      if (!saved) {
        showStatus("No saved trip found in localStorage yet.", true);
        return;
      }
      if (pickupInput) pickupInput.value = saved.pickup || "";
      if (destInput) destInput.value = saved.destination || "";
      if (vehicleSelect && saved.vehicleId) vehicleSelect.value = saved.vehicleId;
      if (distanceInput) distanceInput.value = String(saved.distanceKm || 240);
      if (durationInput) durationInput.value = String(saved.durationDays || 3);
      stops = Array.isArray(saved.stops) ? saved.stops : [];
      renderStopsList();
      updateSummary();
      showStatus("Loaded your saved trip itinerary from localStorage.", false);
    }

    function clearTrip() {
      if (pickupInput) pickupInput.value = "";
      if (destInput) destInput.value = "";
      if (distanceInput) distanceInput.value = "120";
      if (durationInput) durationInput.value = "2";
      stops = [];
      try {
        localStorage.removeItem(RR.KEYS.TRIP_PLANNER);
      } catch {
        // Ignore
      }
      renderStopsList();
      updateSummary();
      showStatus("Trip form and saved trip cleared.", false);
    }

    if (addStopBtn) {
      addStopBtn.addEventListener("click", () => {
        const name = newStopNameEl ? newStopNameEl.value.trim() : "";
        const legKm = Number(newStopDistEl ? newStopDistEl.value : 0);
        if (!name) {
          showStatus("Please enter a stop name before adding.", true);
          return;
        }
        if (!Number.isFinite(legKm) || legKm <= 0) {
          showStatus("Please enter a valid positive stop distance (km).", true);
          return;
        }
        stops.push({ id: `stop-${Date.now()}`, name, legKm: Math.round(legKm) });
        if (newStopNameEl) newStopNameEl.value = "";
        if (newStopDistEl) newStopDistEl.value = "";
        renderStopsList();
        updateSummary();
        showStatus(`Added stop "${name}".`, false);
      });
    }

    if (orderStopsBtn) {
      orderStopsBtn.addEventListener("click", () => {
        stops.sort((a, b) => Number(a.legKm) - Number(b.legKm));
        renderStopsList();
        updateSummary();
        showStatus("Stops are ordered by the entered leg distances; this is an estimate, not live navigation.", false);
      });
    }

    if (useLocationBtn && pickupInput) {
      useLocationBtn.addEventListener("click", () => {
        if (!navigator.geolocation) {
          if (locationStatus) locationStatus.textContent = "Location access is unavailable in this browser.";
          return;
        }
        useLocationBtn.disabled = true;
        if (locationStatus) locationStatus.textContent = "Requesting location permission…";
        navigator.geolocation.getCurrentPosition(
          (position) => {
            pickupInput.value = `Current Location (${position.coords.latitude.toFixed(2)}, ${position.coords.longitude.toFixed(2)})`;
            updateSummary();
            if (locationStatus) locationStatus.textContent = "Pickup location filled from approximate GPS coordinates.";
            useLocationBtn.disabled = false;
          },
          () => {
            if (locationStatus) locationStatus.textContent = "Could not access location. Enter your pickup city manually.";
            useLocationBtn.disabled = false;
          },
          { timeout: 5000 }
        );
      });
    }

    function setRouteZoom(value) {
      routeZoom = Math.min(1.6, Math.max(0.8, value));
      if (routeZoomFrame) routeZoomFrame.style.setProperty("--route-zoom", String(routeZoom));
      if (routeZoomLevel) routeZoomLevel.textContent = `${Math.round(routeZoom * 100)}%`;
      if (routeZoomIn) routeZoomIn.disabled = routeZoom >= 1.6;
      if (routeZoomOut) routeZoomOut.disabled = routeZoom <= 0.8;
    }

    if (routeZoomIn) routeZoomIn.addEventListener("click", () => setRouteZoom(routeZoom + 0.2));
    if (routeZoomOut) routeZoomOut.addEventListener("click", () => setRouteZoom(routeZoom - 0.2));
    if (routeZoomReset) routeZoomReset.addEventListener("click", () => setRouteZoom(1));

    if (stopsListEl) {
      stopsListEl.addEventListener("click", (event) => {
        const rmBtn = event.target.closest("[data-remove-stop]");
        if (rmBtn) {
          stops = stops.filter((s) => s.id !== rmBtn.dataset.removeStop);
          renderStopsList();
          updateSummary();
        }
      });

      stopsListEl.addEventListener("input", (event) => {
        const nameInput = event.target.closest("[data-edit-stop-name]");
        if (nameInput) {
          const item = stops.find((s) => s.id === nameInput.dataset.editStopName);
          if (item) {
            item.name = nameInput.value;
            updateSummary();
          }
          return;
        }
        const kmInput = event.target.closest("[data-edit-stop-km]");
        if (kmInput) {
          const item = stops.find((s) => s.id === kmInput.dataset.editStopKm);
          if (item) {
            item.legKm = Math.max(0, Number(kmInput.value) || 0);
            updateSummary();
          }
        }
      });
    }

    [pickupInput, destInput, vehicleSelect, distanceInput, durationInput].forEach((el) => {
      if (el) {
        el.addEventListener("input", updateSummary);
        el.addEventListener("change", updateSummary);
      }
    });

    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();
        saveTrip();
      });
    }

    if (saveTripBtn) saveTripBtn.addEventListener("click", saveTrip);
    if (loadTripBtn) loadTripBtn.addEventListener("click", loadSavedTrip);
    if (clearTripBtn) clearTripBtn.addEventListener("click", clearTrip);

    if (passToCalcBtn) {
      passToCalcBtn.addEventListener("click", () => {
        const car = getSelectedCar();
        RR.writeJSON(RR.KEYS.ESTIMATOR_PREFILL, {
          vehicleId: car.id,
          vehicleName: car.name,
          rate: car.rate,
          mileageKmL: car.mileageNum,
          distanceKm: getTotalDistance(),
          days: Math.max(1, Number(durationInput ? durationInput.value : 1) || 1)
        });
        window.location.href = "calculator.html";
      });
    }

    // Hydrate saved trip automatically if present
    const existing = RR.readJSON(RR.KEYS.TRIP_PLANNER, null);
    if (existing) {
      loadSavedTrip();
    } else {
      renderStopsList();
      updateSummary();
    }
  });
})();
