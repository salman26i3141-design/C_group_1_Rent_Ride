(() => {
  "use strict";

  const search = document.getElementById("locationSearchInput");
  if (search) {
    const cards = Array.from(document.querySelectorAll("[data-location-card]"));
    const status = document.getElementById("locationSearchStatus");
    const nearbyButton = document.getElementById("nearbyLocationBtn");
    search.addEventListener("input", () => {
      const query = search.value.trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const matches = card.textContent.toLowerCase().includes(query);
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      if (status) status.textContent = `${visible} pickup area${visible === 1 ? "" : "s"} found.`;
    });

    if (nearbyButton) {
      nearbyButton.addEventListener("click", () => {
        if (!navigator.geolocation) {
          if (status) status.textContent = "Location access is unavailable. Search by city or pickup area instead.";
          return;
        }
        nearbyButton.disabled = true;
        if (status) status.textContent = "Checking your location permission…";
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const hubs = [
              { city: "Islamabad", lat: 33.6844, lon: 73.0479 },
              { city: "Lahore", lat: 31.5204, lon: 74.3587 },
              { city: "Karachi", lat: 24.8607, lon: 67.0011 }
            ];
            const { latitude, longitude } = position.coords;
            const nearest = hubs.reduce((best, hub) => {
              const distance = Math.hypot(latitude - hub.lat, (longitude - hub.lon) * Math.cos(latitude * Math.PI / 180));
              return distance < best.distance ? { ...hub, distance } : best;
            }, { ...hubs[0], distance: Infinity });
            search.value = nearest.city;
            search.dispatchEvent(new Event("input", { bubbles: true }));
            if (status) status.textContent = `Showing the nearest listed city, ${nearest.city}, based on an approximate location match. Confirm pickup availability with your booking.`;
            nearbyButton.disabled = false;
          },
          () => {
            if (status) status.textContent = "Location could not be accessed. Search by city or pickup area instead.";
            nearbyButton.disabled = false;
          },
          { timeout: 5000 }
        );
      });
    }
  }

  const form = document.getElementById("roadsideForm");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const status = document.getElementById("roadsideFormStatus");
      const fields = Array.from(form.querySelectorAll("[required]"));
      const missing = fields.find((field) => !field.value.trim());
      const phone = document.getElementById("supportPhone").value.trim();
      if (missing) {
        missing.focus();
        status.textContent = "Complete all fields before continuing.";
        return;
      }
      if (!/^\+?[0-9\s()-]{7,20}$/.test(phone) || phone.replace(/\D/g, "").length < 7) {
        status.textContent = "Enter a valid callback phone number.";
        return;
      }
      status.textContent = "Details are valid. They have not been sent; contact the rental provider using your agreement.";
    });
  }
})();
