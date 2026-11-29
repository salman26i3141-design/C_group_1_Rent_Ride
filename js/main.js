/* ==========================================================================
   RentRide Shared Core Script (js/main.js)
   Provides shared vehicle catalog, localStorage helpers, header navigation,
   More dropdown, Favourites drawer, Account modal, and footer year sync.
   ========================================================================== */

(() => {
  "use strict";

  const KEYS = {
    SELECTED_CAR: "rentride_selected_car",
    SEARCH_STATE: "rentride_search_state",
    FAV_CARS: "rentride_fav_cars",
    FAV_RIDES: "rentride_fav_rides",
    USER_PROFILE: "rentride_user_profile",
    TRIP_PLANNER: "rentride_trip_planner",
    ESTIMATOR_PREFILL: "rentride_estimator_prefill",
    REVIEWS: "rentride_customer_reviews"
  };

  const CAR_CATALOG = [
    {
      id: "apex-sovereign-ls",
      name: "Apex Sovereign LS",
      category: "Luxury",
      image: "assets/images/car-audi-a6.jpg",
      gallery: [
        "assets/images/car-audi-a6.jpg",
        "assets/images/hero-bmw-luxury-sedan.jpg",
        "assets/images/car-luxury-gt.jpg",
        "assets/images/car-mercedes-c-class.jpg"
      ],
      rate: 125,
      seats: 5,
      transmission: "Automatic",
      mileage: "14 km/l",
      mileageNum: 14,
      fuelType: "Petrol Hybrid",
      luggage: "3 Large Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Karachi"],
      rating: 4.9,
      description:
        "Flagship executive luxury sedan offering whisper-quiet cabin insulation, adaptive air suspension, and refined motorway composure for business and VIP travel.",
      features: ["Adaptive Cruise Control", "Ventilated Leather Seats", "360° Parking Camera", "Wireless Apple CarPlay", "Dual-Zone Climate"]
    },
    {
      id: "monarch-gt-coupe",
      name: "Monarch GT Executive",
      category: "Luxury",
      image: "assets/images/car-luxury-gt.jpg",
      gallery: [
        "assets/images/car-luxury-gt.jpg",
        "assets/images/car-audi-a6.jpg",
        "assets/images/hero-bmw-luxury-sedan.jpg",
        "assets/images/car-sedan-silver.jpg"
      ],
      rate: 145,
      seats: 4,
      transmission: "Sport Automatic",
      mileage: "12 km/l",
      mileageNum: 12,
      fuelType: "Petrol",
      luggage: "2 Large Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Karachi"],
      rating: 4.9,
      description:
        "Grand-touring luxury coupe engineered for effortless inter-city cruising with sport-tuned handling, premium acoustic glass, and bespoke cockpit ergonomics.",
      features: ["Panoramic Sunroof", "Paddle Shifters", "Premium Surround Audio", "Lane Keep Assist", "Keyless Entry"]
    },
    {
      id: "bmw-5-series",
      name: "BMW 5 Series",
      category: "Luxury",
      image: "assets/images/hero-bmw-luxury-sedan.jpg",
      gallery: [
        "assets/images/hero-bmw-luxury-sedan.jpg",
        "assets/images/car-audi-a6.jpg",
        "assets/images/car-mercedes-c-class.jpg",
        "assets/images/car-luxury-gt.jpg"
      ],
      rate: 135,
      seats: 5,
      transmission: "Automatic",
      mileage: "15 km/l",
      mileageNum: 15,
      fuelType: "Petrol Mild-Hybrid",
      luggage: "3 Large Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Karachi"],
      rating: 4.8,
      description:
        "Balanced executive performance sedan combining sharp chassis dynamics, digital cockpit instrumentation, and generous rear legroom for long motorway trips.",
      features: ["Digital Driver Display", "LED Matrix Headlights", "Parking Assistant", "Heated Front Seats", "Blind-Spot Monitoring"]
    },
    {
      id: "mercedes-c-class",
      name: "Mercedes C-Class",
      category: "Luxury",
      image: "assets/images/car-mercedes-c-class.jpg",
      gallery: [
        "assets/images/car-mercedes-c-class.jpg",
        "assets/images/hero-bmw-luxury-sedan.jpg",
        "assets/images/car-sedan-silver.jpg",
        "assets/images/car-luxury-gt.jpg"
      ],
      rate: 118,
      seats: 5,
      transmission: "Automatic",
      mileage: "16 km/l",
      mileageNum: 16,
      fuelType: "Petrol Hybrid",
      luggage: "3 Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Karachi"],
      rating: 4.8,
      description:
        "Refined compact luxury sedan featuring ambient interior lighting, smooth 9-speed automatic shifts, and confident highway cruising comfort.",
      features: ["Ambient Cabin Lighting", "Voice Assistant", "Rear View Camera", "Rain-Sensing Wipers", "ISOFIX Anchors"]
    },
    {
      id: "range-rover",
      name: "Range Rover",
      category: "SUV",
      image: "assets/images/car-suv-black.jpg",
      gallery: [
        "assets/images/car-suv-black.jpg",
        "assets/images/car-trailblaze-suv.jpg",
        "assets/images/trip-planner-scenic.jpg",
        "assets/images/car-van.jpg"
      ],
      rate: 155,
      seats: 5,
      transmission: "AWD Automatic",
      mileage: "11 km/l",
      mileageNum: 11,
      fuelType: "Petrol Hybrid",
      luggage: "4 Large Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Peshawar"],
      rating: 4.9,
      description:
        "Commanding all-wheel-drive luxury SUV built for northern highland routes and executive transfers alike, pairing terrain capability with plush cabin serenity.",
      features: ["All-Wheel Drive", "Terrain Response Modes", "Air Suspension", "Meridian Audio", "Panoramic Glass Roof"]
    },
    {
      id: "trailblaze-awd-suv",
      name: "TrailBlaze AWD SUV",
      category: "SUV",
      image: "assets/images/car-trailblaze-suv.jpg",
      gallery: [
        "assets/images/car-trailblaze-suv.jpg",
        "assets/images/car-suv-black.jpg",
        "assets/images/trip-planner-scenic.jpg",
        "assets/images/car-van.jpg"
      ],
      rate: 88,
      seats: 7,
      transmission: "AWD Automatic",
      mileage: "13 km/l",
      mileageNum: 13,
      fuelType: "Petrol",
      luggage: "4 Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Karachi", "Peshawar"],
      rating: 4.7,
      description:
        "Spacious 7-seat family SUV ready for Murree, Naran, and long motorway journeys with generous luggage volume and dependable all-weather traction.",
      features: ["7-Passenger Seating", "Hill Descent Control", "Rear A/C Vents", "Roof Rails", "USB-C Fast Charging"]
    },
    {
      id: "audi-a6",
      name: "Audi A6",
      category: "Luxury",
      image: "assets/images/car-audi-a6.jpg",
      gallery: [
        "assets/images/car-audi-a6.jpg",
        "assets/images/car-mercedes-c-class.jpg",
        "assets/images/hero-bmw-luxury-sedan.jpg",
        "assets/images/car-luxury-gt.jpg"
      ],
      rate: 130,
      seats: 5,
      transmission: "Automatic",
      mileage: "15 km/l",
      mileageNum: 15,
      fuelType: "Petrol Hybrid",
      luggage: "3 Large Suitcases",
      availability: "Limited",
      cities: ["Islamabad", "Lahore"],
      rating: 4.7,
      description:
        "Sleek executive saloon with dual-touchscreen cockpit controls, progressive steering, and composed ride quality across urban boulevards and motorways.",
      features: ["Dual MMI Displays", "Quattro Stability Control", "4-Zone Climate", "Power Tailgate", "Cruise Control"]
    },
    {
      id: "toyota-corolla",
      name: "Toyota Corolla",
      category: "Sedan",
      image: "assets/images/car-sedan-silver.jpg",
      gallery: [
        "assets/images/car-sedan-silver.jpg",
        "assets/images/car-mercedes-c-class.jpg",
        "assets/images/car-hatchback-white.jpg",
        "assets/images/car-hatchback-teal.jpg"
      ],
      rate: 58,
      seats: 5,
      transmission: "Automatic",
      mileage: "20 km/l",
      mileageNum: 20,
      fuelType: "Petrol Hybrid",
      luggage: "3 Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Karachi", "Rawalpindi"],
      rating: 4.8,
      description:
        "Reliable everyday sedan celebrated for low fuel consumption, smooth CVT drivability, and practical comfort for daily commutes or inter-city drives.",
      features: ["Eco Driving Mode", "Reverse Camera", "Bluetooth Hands-Free", "Cruise Control", "ABS + Dual Airbags"]
    },
    {
      id: "honda-civic",
      name: "Honda Civic",
      category: "Sedan",
      image: "assets/images/car-hatchback-teal.jpg",
      gallery: [
        "assets/images/car-hatchback-teal.jpg",
        "assets/images/car-sedan-silver.jpg",
        "assets/images/hero-bmw-luxury-sedan.jpg",
        "assets/images/car-hatchback-white.jpg"
      ],
      rate: 64,
      seats: 5,
      transmission: "CVT Hybrid",
      mileage: "21 km/l",
      mileageNum: 21,
      fuelType: "Petrol Hybrid",
      luggage: "3 Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Rawalpindi", "Karachi"],
      rating: 4.8,
      description:
        "Sporty, aerodynamic sedan delivering agile city handling, supportive seating, and impressive highway fuel economy for weekend and business trips.",
      features: ["Honda Sensing Suite", "Apple CarPlay & Android Auto", "Digital Cluster", "Push-Button Start", "Dual Climate Control"]
    },
    {
      id: "swift-aero-hatch",
      name: "Swift Aero Sport Hatch",
      category: "Hatchback",
      image: "assets/images/car-hatchback-white.jpg",
      gallery: [
        "assets/images/car-hatchback-white.jpg",
        "assets/images/car-hatchback-teal.jpg",
        "assets/images/car-sedan-silver.jpg"
      ],
      rate: 46,
      seats: 5,
      transmission: "Automatic",
      mileage: "24 km/l",
      mileageNum: 24,
      fuelType: "Petrol Hybrid",
      luggage: "2 Suitcases",
      availability: "Available",
      cities: ["Islamabad", "Lahore", "Karachi", "Rawalpindi"],
      rating: 4.6,
      description:
        "Nimble city hatchback built for tight urban parking, budget-friendly daily rates, and maximum fuel efficiency across metropolitan routes.",
      features: ["Compact Turning Radius", "Touchscreen Infotainment", "Rear Parking Sensors", "Eco Idle-Stop", "Keyless Entry"]
    },
    {
      id: "grand-voyager-van",
      name: "Grand Voyager Touring Van",
      category: "Van",
      image: "assets/images/car-van.jpg",
      gallery: [
        "assets/images/car-van.jpg",
        "assets/images/car-trailblaze-suv.jpg",
        "assets/images/car-suv-black.jpg",
        "assets/images/trip-planner-scenic.jpg"
      ],
      rate: 110,
      seats: 8,
      transmission: "Automatic",
      mileage: "12 km/l",
      mileageNum: 12,
      fuelType: "Diesel / Petrol",
      luggage: "6 Large Suitcases",
      availability: "Limited",
      cities: ["Islamabad", "Lahore", "Peshawar"],
      rating: 4.7,
      description:
        "Eight-passenger touring van tailored for group retreats, family airport pickups, and extended northern road trips with maximum cargo flexibility.",
      features: ["8-Seat Sliding Cabin", "Dual Sliding Doors", "Rear Cabin Climate", "Fold-Flat Cargo Bay", "USB Ports All Rows"]
    }
  ];

  function isInPagesDir() {
    return /\/pages\/[^/]*$/i.test(window.location.pathname.replace(/\\/g, "/"));
  }

  function resolveAssetPath(rootRelativePath) {
    if (!rootRelativePath) return isInPagesDir() ? "../assets/images/hero-bmw-luxury-sedan.jpg" : "assets/images/hero-bmw-luxury-sedan.jpg";
    if (/^(https?:|data:|\/)/i.test(rootRelativePath)) return rootRelativePath;
    if (isInPagesDir()) {
      return `../${rootRelativePath}`;
    }
    return rootRelativePath;
  }

  function resolvePagePath(pageFromRoot) {
    const clean = pageFromRoot.replace(/^\/+/, "");
    if (isInPagesDir()) {
      if (clean.startsWith("pages/")) {
        return clean.slice("pages/".length);
      }
      return `../${clean}`;
    }
    return clean;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage failures cleanly.
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatCurrency(value) {
    const num = Number(value);
    if (!Number.isFinite(num)) return "$0.00";
    return `$${num.toFixed(2)}`;
  }

  function getFavCarIds() {
    const arr = readJSON(KEYS.FAV_CARS, []);
    return Array.isArray(arr) ? arr : [];
  }

  function getFavRides() {
    const arr = readJSON(KEYS.FAV_RIDES, []);
    return Array.isArray(arr) ? arr : [];
  }

  function toggleFavCar(carId) {
    const favs = getFavCarIds();
    const idx = favs.indexOf(carId);
    if (idx >= 0) {
      favs.splice(idx, 1);
    } else {
      favs.push(carId);
    }
    writeJSON(KEYS.FAV_CARS, favs);
    syncHeaderBadges();
    renderFavDrawer();
    document.dispatchEvent(new CustomEvent("rentride:favs-updated", { detail: { favs } }));
    return favs.includes(carId);
  }

  function selectCar(carId) {
    const car = CAR_CATALOG.find((item) => item.id === carId);
    if (!car) return null;
    writeJSON(KEYS.SELECTED_CAR, car);
    return car;
  }

  function navigateToDetails(carId) {
    selectCar(carId);
    window.location.href = `${resolvePagePath("pages/vehicle-details.html")}?car=${encodeURIComponent(carId)}`;
  }

  function navigateToBooking(carId, extraDays) {
    const car = selectCar(carId);
    const params = new URLSearchParams();
    if (car) {
      params.set("car", car.id);
      params.set("vehicle", car.name);
      params.set("rate", String(car.rate));
    }
    if (extraDays) {
      params.set("days", String(extraDays));
    }
    const qs = params.toString();
    window.location.href = resolvePagePath("pages/booking.html") + (qs ? `?${qs}` : "");
  }

  function syncHeaderBadges() {
    const favCountBadge = document.getElementById("favCountBadge");
    if (favCountBadge) {
      favCountBadge.textContent = String(getFavCarIds().length + getFavRides().length);
    }
    const accountStatusDot = document.getElementById("accountStatusDot");
    const profile = readJSON(KEYS.USER_PROFILE, null);
    if (accountStatusDot) {
      accountStatusDot.hidden = !(profile && profile.name && profile.email);
    }
  }

  function renderFavDrawer() {
    const favCarsList = document.getElementById("favCarsList");
    const favRidesList = document.getElementById("favRidesList");
    if (!favCarsList || !favRidesList) return;

    const favIds = getFavCarIds();
    const favCars = CAR_CATALOG.filter((car) => favIds.includes(car.id));
    const favRides = getFavRides();

    favCarsList.innerHTML =
      favCars.length > 0
        ? favCars
            .map(
              (car) => `
              <div class="fav-item">
                <div class="fav-item-info">
                  <p class="fav-item-title"><a href="${resolvePagePath("pages/vehicle-details.html")}?car=${encodeURIComponent(car.id)}">${escapeHtml(car.name)}</a></p>
                  <p class="fav-item-sub">${escapeHtml(car.category)} &bull; $${car.rate}/day</p>
                </div>
                <button type="button" class="fav-remove-btn" data-remove-fav-car="${escapeHtml(car.id)}">Remove</button>
              </div>
            `
            )
            .join("")
        : '<p class="fav-empty">No favourite cars saved yet. Tap the heart icon on any vehicle.</p>';

    favRidesList.innerHTML =
      favRides.length > 0
        ? favRides
            .map(
              (ride) => `
              <div class="fav-item">
                <div class="fav-item-info">
                  <p class="fav-item-title">${escapeHtml(ride.carName || ride.routeName || "Saved Ride")}</p>
                  <p class="fav-item-sub">${escapeHtml(ride.summary || `${ride.startTime || ""} → ${ride.endTime || ""}`)}</p>
                </div>
                <button type="button" class="fav-remove-btn" data-remove-fav-ride="${escapeHtml(ride.id)}">Remove</button>
              </div>
            `
            )
            .join("")
        : '<p class="fav-empty">No saved rides yet. Save a trip in the Trip Planner or select a vehicle.</p>';
  }

  function renderAccountModal() {
    const accountModalBody = document.getElementById("accountModalBody");
    if (!accountModalBody) return;
    const profile = readJSON(KEYS.USER_PROFILE, null);
    const accountUrl = resolvePagePath("pages/account.html");
    const savedTripsUrl = resolvePagePath("pages/saved-trips.html");

    if (profile && profile.name && profile.email) {
      accountModalBody.innerHTML = `
        <div class="profile-box">
          <p><strong>Status:</strong> Active Profile</p>
          <p><strong>Name:</strong> ${escapeHtml(profile.name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(profile.email)}</p>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <a href="${accountUrl}" class="btn btn-primary" style="flex:1;">Open Member Account</a>
          <a href="${savedTripsUrl}" class="btn btn-secondary" style="flex:1;">Saved Trips</a>
        </div>
      `;
    } else {
      accountModalBody.innerHTML = `
        <div class="profile-box">
          <p><strong>Status:</strong> Guest Visitor</p>
          <p>Sign in or create a RentRide member profile to manage bookings, saved trips, and student perks.</p>
        </div>
        <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
          <a href="${accountUrl}" class="btn btn-primary" style="flex:1;">Go to Member Account</a>
          <a href="${resolvePagePath("pages/booking.html")}" class="btn btn-secondary" style="flex:1;">Book a Vehicle</a>
        </div>
      `;
    }
  }

  function initSharedChrome() {
    const currentYearEl = document.getElementById("currentYear");
    if (currentYearEl) {
      currentYearEl.textContent = String(new Date().getFullYear());
    }

    const navToggle = document.getElementById("navToggle");
    const primaryNav = document.getElementById("primaryNav");
    const moreNavBtn = document.getElementById("moreNavBtn");
    const moreNavMenu = document.getElementById("moreNavMenu");

    const favDrawerBtn = document.getElementById("favDrawerBtn");
    const favDrawer = document.getElementById("favDrawer");
    const closeFavDrawer = document.getElementById("closeFavDrawer");
    const clearFavCarsBtn = document.getElementById("clearFavCarsBtn");
    const clearFavRidesBtn = document.getElementById("clearFavRidesBtn");

    const accountModalBtn = document.getElementById("accountModalBtn");
    const accountModal = document.getElementById("accountModal");
    const closeAccountModal = document.getElementById("closeAccountModal");
    const modalBackdrop = document.getElementById("modalBackdrop");

    function closeMoreMenu() {
      if (moreNavMenu) moreNavMenu.hidden = true;
      if (moreNavBtn) moreNavBtn.setAttribute("aria-expanded", "false");
    }

    function closeAllOverlays() {
      if (favDrawer) favDrawer.hidden = true;
      if (accountModal) accountModal.hidden = true;
      const quickViewModal = document.getElementById("quickViewModal");
      if (quickViewModal) quickViewModal.hidden = true;
      if (modalBackdrop) modalBackdrop.hidden = true;
      if (favDrawerBtn) favDrawerBtn.setAttribute("aria-expanded", "false");
      if (accountModalBtn) accountModalBtn.setAttribute("aria-expanded", "false");
      closeMoreMenu();
    }

    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", () => {
        const isOpen = primaryNav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }

    if (moreNavBtn && moreNavMenu) {
      moreNavBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const willOpen = moreNavMenu.hidden;
        moreNavMenu.hidden = !willOpen;
        moreNavBtn.setAttribute("aria-expanded", String(willOpen));
      });
    }

    if (favDrawerBtn) {
      favDrawerBtn.addEventListener("click", () => {
        closeAllOverlays();
        renderFavDrawer();
        if (favDrawer) favDrawer.hidden = false;
        if (modalBackdrop) modalBackdrop.hidden = false;
        favDrawerBtn.setAttribute("aria-expanded", "true");
      });
    }

    if (accountModalBtn) {
      accountModalBtn.addEventListener("click", () => {
        closeAllOverlays();
        renderAccountModal();
        if (accountModal) accountModal.hidden = false;
        if (modalBackdrop) modalBackdrop.hidden = false;
        accountModalBtn.setAttribute("aria-expanded", "true");
      });
    }

    if (closeFavDrawer) closeFavDrawer.addEventListener("click", closeAllOverlays);
    if (closeAccountModal) closeAccountModal.addEventListener("click", closeAllOverlays);
    if (modalBackdrop) modalBackdrop.addEventListener("click", closeAllOverlays);

    if (favDrawer) {
      favDrawer.addEventListener("click", (event) => {
        const rmCar = event.target.closest("[data-remove-fav-car]");
        if (rmCar) {
          toggleFavCar(rmCar.dataset.removeFavCar);
          return;
        }
        const rmRide = event.target.closest("[data-remove-fav-ride]");
        if (rmRide) {
          const updated = getFavRides().filter((r) => r.id !== rmRide.dataset.removeFavRide);
          writeJSON(KEYS.FAV_RIDES, updated);
          syncHeaderBadges();
          renderFavDrawer();
        }
      });
    }

    if (clearFavCarsBtn) {
      clearFavCarsBtn.addEventListener("click", () => {
        writeJSON(KEYS.FAV_CARS, []);
        syncHeaderBadges();
        renderFavDrawer();
        document.dispatchEvent(new CustomEvent("rentride:favs-updated", { detail: { favs: [] } }));
      });
    }

    if (clearFavRidesBtn) {
      clearFavRidesBtn.addEventListener("click", () => {
        writeJSON(KEYS.FAV_RIDES, []);
        syncHeaderBadges();
        renderFavDrawer();
      });
    }

    document.addEventListener("click", (event) => {
      if (moreNavMenu && !moreNavMenu.hidden && !event.target.closest(".nav-more-item")) {
        closeMoreMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeAllOverlays();
      }
    });

    syncHeaderBadges();
    window.RentRideCloseOverlays = closeAllOverlays;
  }

  window.RentRide = {
    KEYS,
    CAR_CATALOG,
    isInPagesDir,
    resolveAssetPath,
    resolvePagePath,
    readJSON,
    writeJSON,
    escapeHtml,
    formatCurrency,
    getFavCarIds,
    getFavRides,
    toggleFavCar,
    selectCar,
    navigateToDetails,
    navigateToBooking,
    syncHeaderBadges,
    renderFavDrawer
  };

  document.addEventListener("DOMContentLoaded", initSharedChrome);
})();
