/**
 * ============================================================================
 * VELOCITY CREW - MAIN APPLICATION CONTROLLER
 * ============================================================================
 * Renders all dynamic sections (Rides, Calendar, History, 3-photo Gallery
 * carousels, 3-photo Merch carousels, Sponsors, Hand Signals) and wires
 * Admin Auth, Google Sheets sync, WhatsApp Group sharing, and Forms.
 */

// Track active slide index for each gallery & merch carousel
const carouselIndices = {};
let activeLightboxAlbum = null;
let activeLightboxIndex = 0;

// --- TOAST HELPER ---
function showToast(message) {
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");
  if (!toast || !toastMessage) return;

  toastMessage.innerText = message;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3500);
}

// --- ADMIN SESSION HELPERS ---
function isAdminLoggedIn() {
  try {
    return sessionStorage.getItem("vc_admin_logged") === "true";
  } catch (e) {
    return false;
  }
}

function setAdminLoggedIn(status) {
  try {
    if (status) sessionStorage.setItem("vc_admin_logged", "true");
    else sessionStorage.removeItem("vc_admin_logged");
  } catch (e) {}
}

function updateAdminHeaderStatus() {
  const lockIcon = document.getElementById("adminLockIcon");
  const mobileLockIcon = document.getElementById("mobileAdminLockIcon");

  if (isAdminLoggedIn()) {
    if (lockIcon) lockIcon.className = "fa-solid fa-lock-open text-emerald-400";
    if (mobileLockIcon)
      mobileLockIcon.className = "fa-solid fa-lock-open text-emerald-400";
  } else {
    if (lockIcon) lockIcon.className = "fa-solid fa-lock text-flame-400";
    if (mobileLockIcon)
      mobileLockIcon.className = "fa-solid fa-lock text-flame-400";
  }
}

// --- CAROUSEL SLIDE CONTROLLER (3+ PICS PER CARD) ---
window.stepCarousel = function (cardId, dir, imagesArray, event) {
  if (event) event.stopPropagation();
  const total = imagesArray.length;
  const current = carouselIndices[cardId] || 0;
  const next = (current + dir + total) % total;
  carouselIndices[cardId] = next;

  const imgEl = document.getElementById(`img-${cardId}`);
  const counterEl = document.getElementById(`cnt-${cardId}`);
  if (imgEl) imgEl.src = imagesArray[next];
  if (counterEl) counterEl.innerText = `${next + 1} / ${total}`;

  // Update dots
  for (let i = 0; i < total; i++) {
    const dot = document.getElementById(`dot-${cardId}-${i}`);
    if (dot) {
      dot.className =
        i === next
          ? "w-2 h-2 rounded-full bg-flame-500 transition"
          : "w-1.5 h-1.5 rounded-full bg-gray-500/70 transition";
    }
  }
};

// --- RENDER UPCOMING RIDES (WEBSITE-ONLY ATTENDANCE CONFIRMATION) ---
function renderUpcomingRides(filter = "all") {
  const container = document.getElementById("upcomingRidesGrid");
  if (!container) return;

  const rides = CrewAPI.getLocalRides();
  const filtered =
    filter === "all" ? rides : rides.filter((r) => r.category === filter);

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-3 text-center py-12 text-gray-400 bg-asphalt-900 rounded-2xl border border-asphalt-800">
        <i class="fa-solid fa-flag-checkered text-3xl text-flame-400 mb-2"></i>
        <p>No rides scheduled in this category yet. Check back soon.</p>
      </div>`;
    return;
  }

  container.innerHTML = filtered
    .map((ride) => {
      const confirmed = CrewAPI.hasConfirmedRide(ride.id);
      const count = ride.confirmedCount || 0;
      return `
      <div class="bg-asphalt-900 rounded-2xl border border-asphalt-700/80 hover:border-flame-500/60 p-6 flex flex-col justify-between shadow-xl transition transform hover:-translate-y-1 group">
        <div>
          <div class="flex items-center justify-between gap-2 mb-3">
            <span class="px-2.5 py-0.5 rounded text-[11px] font-bold bg-flame-500/20 text-flame-400 border border-flame-500/30">
              ${ride.category}
            </span>
            <span class="text-xs text-emerald-400 font-semibold flex items-center gap-1.5" id="ride-count-badge-${ride.id}">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              ${count} Riders Coming
            </span>
          </div>

          <h3 class="font-heading text-2xl sm:text-3xl text-white tracking-wide group-hover:text-flame-400 transition">
            ${ride.title}
          </h3>

          <div class="mt-4 space-y-2 text-xs text-gray-300">
            <div class="flex items-center gap-2">
              <i class="fa-regular fa-clock text-flame-400 w-4"></i>
              <span class="font-semibold text-white">${ride.date}</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="fa-solid fa-road text-flame-400 w-4"></i>
              <span>${ride.distance} (${ride.speed || "Controlled Cruising"})</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="fa-solid fa-location-dot text-flame-400 w-4"></i>
              <span class="truncate">${ride.staging}</span>
            </div>
            <div class="flex items-center gap-2">
              <i class="fa-solid fa-user-shield text-flame-400 w-4"></i>
              <span>Lead: ${ride.captain}</span>
            </div>
          </div>

          <div class="mt-3 p-2.5 rounded-lg bg-asphalt-950 text-[11px] text-gray-400 border border-asphalt-800">
            <strong class="text-gray-300">Route:</strong> ${ride.route}
          </div>
        </div>

        <div class="mt-6 pt-4 border-t border-asphalt-800/80 flex items-center justify-between gap-2">
       <button onclick="confirmAttendance('${ride.id}')"
            class="flex-1 py-2.5 rounded-lg ${confirmed ? "bg-emerald-700/50 text-emerald-300 border border-emerald-500/40 cursor-pointer hover:bg-racing-red/20 hover:text-racing-red hover:border-racing-red/40" : "bg-flame-500 hover:bg-flame-600 text-white"} font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition">
            <i class="fa-solid ${confirmed ? "fa-circle-check" : "fa-motorcycle"}"></i>
            <span>${confirmed ? "Confirmed (Click to Cancel)" : "Confirm I'm Coming"}</span>
          </button>
          <button onclick="viewCalendarBrief('${ride.id}')" class="px-3 py-2.5 rounded-lg bg-asphalt-800 hover:bg-asphalt-700 text-gray-300 text-xs font-semibold" title="View in Calendar">
            <i class="fa-solid fa-calendar-day"></i>
          </button>
        </div>
      </div>
    `;
    })
    .join("");
}

// --- WEBSITE-ONLY ATTENDANCE CONFIRMATION (NO WHATSAPP) ---
window.confirmAttendance = async function (rideId) {
  const res = await CrewAPI.confirmRideOnSite(rideId);
  renderUpcomingRides(
    document.querySelector(".ride-filter-btn.active")?.dataset.filter || "all",
  );
  if (window.currentCalendarDateISO) {
    selectCalendarDate(window.currentCalendarDateISO);
  }

  const count = res.updatedRide ? res.updatedRide.confirmedCount : 0;
  if (res.isNowConfirmed) {
    showToast(`Attendance confirmed! (${count} riders coming)`);
  } else {
    showToast(`Attendance cancelled. (${count} riders coming)`);
  }
};

// --- RENDER PAST RIDES HISTORY ---
function renderHistory(tab = "sunday") {
  const container = document.getElementById("historyGrid");
  if (!container) return;

  const items = RIDE_HISTORY[tab] || RIDE_HISTORY.sunday;
  container.innerHTML = items
    .map(
      (ride) => `
    <div class="bg-asphalt-900 rounded-2xl p-6 border border-asphalt-800 hover:border-flame-500/40 transition shadow-lg flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between text-xs text-gray-400 mb-2">
          <span class="font-mono text-flame-400 font-bold">${ride.date}</span>
          <span class="px-2 py-0.5 rounded bg-asphalt-950 border border-asphalt-800 text-[11px] text-gray-300">
            <i class="fa-solid fa-users text-flame-500 mr-1"></i> ${ride.riders} Riders
          </span>
        </div>
        <h3 class="font-heading text-2xl text-white tracking-wide">${ride.title}</h3>
        <p class="text-xs text-gray-300 mt-2 leading-relaxed">&ldquo;${ride.highlight}&rdquo;</p>
      </div>
      <div class="mt-4 pt-3 border-t border-asphalt-800/80 flex items-center justify-between text-xs font-mono text-gray-400">
        <span>Logged: <strong class="text-white">${ride.dist}</strong></span>
        <span class="text-emerald-400 font-semibold"><i class="fa-solid fa-check-double mr-1"></i> Completed 100% Safe</span>
      </div>
    </div>
  `,
    )
    .join("");
}

// --- RENDER HAND SIGNALS ---
function renderHandSignals() {
  const grid = document.getElementById("handSignalsGrid");
  if (!grid) return;

  grid.innerHTML = HAND_SIGNALS.map(
    (s, index) => `
    <button onclick="selectHandSignal('${s.id}')" class="p-3 rounded-xl bg-asphalt-950 border border-asphalt-800 hover:border-flame-500 text-center transition group ${index === 0 ? "border-flame-500" : ""}">
      <i class="fa-solid ${s.icon} text-xl text-flame-400 group-hover:scale-110 transition mb-1 block"></i>
      <span class="text-xs font-semibold text-white block">${s.name}</span>
    </button>
  `,
  ).join("");
}

window.selectHandSignal = function (id) {
  const item = HAND_SIGNALS.find((s) => s.id === id);
  if (!item) return;
  document.getElementById("signalDetailTitle").innerText = item.name;
  document.getElementById("signalDetailDesc").innerText = item.desc;
};

// --- RENDER GALLERY (6 CARDS, 3 PHOTOS PER SLIDE) ---
function renderGallery(cat = "all") {
  const grid = document.getElementById("galleryGrid");
  if (!grid) return;

  const albums =
    cat === "all"
      ? GALLERY_ALBUMS
      : GALLERY_ALBUMS.filter((g) => g.cat === cat);

  grid.innerHTML = albums
    .map((album) => {
      const imgsJson = JSON.stringify(album.images).replace(/"/g, "&quot;");
      const idx = carouselIndices[album.id] || 0;
      return `
      <div class="group relative rounded-2xl overflow-hidden bg-asphalt-950 border border-asphalt-800 shadow-xl h-72 flex flex-col">
        <div class="relative flex-1 overflow-hidden cursor-pointer" onclick="openAlbumLightbox('${album.id}')">
          <img id="img-${album.id}" src="${album.images[idx]}" alt="${album.title}" class="carousel-img w-full h-full object-cover group-hover:scale-105">
          <div class="absolute inset-0 bg-gradient-to-t from-asphalt-950 via-asphalt-950/20 to-transparent"></div>

          <!-- Top Counter & Expand -->
          <span id="cnt-${album.id}" class="absolute top-3 left-3 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono font-bold border border-white/10">
            ${idx + 1} / ${album.images.length}
          </span>
          <span class="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/65 text-white flex items-center justify-center text-xs">
            <i class="fa-solid fa-expand"></i>
          </span>

          <!-- Prev / Next Arrows -->
          <button onclick="stepCarousel('${album.id}', -1, ${imgsJson}, event)" aria-label="Previous photo"
            class="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-flame-500 text-white flex items-center justify-center text-xs transition">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          <button onclick="stepCarousel('${album.id}', 1, ${imgsJson}, event)" aria-label="Next photo"
            class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/70 hover:bg-flame-500 text-white flex items-center justify-center text-xs transition">
            <i class="fa-solid fa-chevron-right"></i>
          </button>

          <!-- Caption & Dots -->
          <div class="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
            <div class="min-w-0">
              <span class="text-[10px] font-mono text-flame-400 uppercase font-bold tracking-wider">${album.cat}</span>
              <h4 class="font-heading text-xl text-white tracking-wide leading-tight truncate">${album.title}</h4>
              <p class="text-[11px] text-gray-300 truncate">${album.desc}</p>
            </div>
            <div class="flex items-center gap-1 pb-1 flex-shrink-0">
              ${album.images.map((_, i) => `<span id="dot-${album.id}-${i}" class="${i === idx ? "w-2 h-2 rounded-full bg-flame-500" : "w-1.5 h-1.5 rounded-full bg-gray-500/70"}"></span>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
    })
    .join("");
}

window.openAlbumLightbox = function (albumId) {
  const album = GALLERY_ALBUMS.find((a) => a.id === albumId);
  if (!album) return;
  activeLightboxAlbum = album;
  activeLightboxIndex = carouselIndices[albumId] || 0;
  updateLightboxView();
  document.getElementById("lightboxModal").classList.remove("hidden");
};

function updateLightboxView() {
  if (!activeLightboxAlbum) return;
  const img = document.getElementById("lightboxImage");
  const cap = document.getElementById("lightboxCaption");
  const total = activeLightboxAlbum.images.length;
  img.src = activeLightboxAlbum.images[activeLightboxIndex];
  cap.innerText = `${activeLightboxAlbum.title} — Photo ${activeLightboxIndex + 1} of ${total} (${activeLightboxAlbum.desc})`;
}

window.stepLightbox = function (dir) {
  if (!activeLightboxAlbum) return;
  const total = activeLightboxAlbum.images.length;
  activeLightboxIndex = (activeLightboxIndex + dir + total) % total;
  updateLightboxView();
};

// --- RENDER EMBEDDED INSTAGRAM REELS (WATCHABLE RIGHT ON WEBSITE) ---
function extractInstagramCode(url) {
  if (!url || typeof url !== "string") return null;
  const match = url.match(
    /instagram\.com\/(?:[^/?#]+\/)?(?:reel|reels|p|tv)\/([A-Za-z0-9_-]+)/i,
  );
  if (!match || !match[1]) return null;
  if (match[1].toUpperCase().startsWith("REPLACE_WITH")) return null;
  return match[1];
}

// --- AUTO-PAUSE INSTAGRAM REELS ON SCROLL / TAB SWITCH / OTHER REEL CLICK ---
let reelScrollObserver = null;
let activeReelIframe = null;
let reelAutoPauseBound = false;

function stopReelIframe(iframe) {
  if (!iframe || !iframe.dataset.reelSrc) return;
  iframe.src = iframe.dataset.reelSrc;
  iframe.dataset.wasPlayed = "false";
  if (activeReelIframe === iframe) activeReelIframe = null;
}

function setupInstagramReelAutoPause() {
  const cards = document.querySelectorAll(".instagram-reel-card");
  if (!cards.length) return;

  if (!reelAutoPauseBound) {
    reelAutoPauseBound = true;

    // Detect when a user clicks inside any cross-origin Instagram Reel iframe
    window.addEventListener("blur", () => {
      setTimeout(() => {
        const el = document.activeElement;
        if (
          el &&
          el.classList &&
          el.classList.contains("instagram-reel-iframe")
        ) {
          if (activeReelIframe && activeReelIframe !== el) {
            stopReelIframe(activeReelIframe);
          }
          el.dataset.wasPlayed = "true";
          activeReelIframe = el;
        }
      }, 0);
    });

    // Stop active Reel if user switches to another browser tab
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && activeReelIframe) {
        stopReelIframe(activeReelIframe);
      }
    });
  }

  if (reelScrollObserver) reelScrollObserver.disconnect();

  // Auto-stop any playing Reel when scrolled mostly out of view (up or down)
  reelScrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          const iframe = entry.target.querySelector(".instagram-reel-iframe");
          if (
            iframe &&
            (iframe.dataset.wasPlayed === "true" ||
              document.activeElement === iframe)
          ) {
            stopReelIframe(iframe);
            // Return focus to page so scrolling & future clicks stay smooth
            if (document.activeElement === iframe) {
              window.focus();
            }
          }
        }
      });
    },
    { threshold: 0.2 },
  );

  cards.forEach((card) => reelScrollObserver.observe(card));
}

function renderInstagramReels() {
  const igUrl = CLUB_CONFIG.instagramUrl || "https://www.instagram.com/";
  const igHandle = CLUB_CONFIG.instagramHandle || "@velocity_crew_lko";
  const galleryBtn = document.getElementById("galleryInstagramBtn");
  const footerLink = document.getElementById("footerInstagramLink");
  if (galleryBtn) galleryBtn.href = igUrl;
  if (footerLink) footerLink.href = igUrl;

  const grid = document.getElementById("instagramReelsGrid");
  if (!grid) return;

  const reels = Array.isArray(CLUB_CONFIG.instagramReels)
    ? CLUB_CONFIG.instagramReels
    : [];

  if (reels.length === 0) {
    grid.innerHTML = "";
    return;
  }

  // Center sleek phone-style vertical Reel frames with balanced spacing
  grid.className =
    "max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 justify-items-center";

  grid.innerHTML = reels
    .map((reel, idx) => {
      const url = typeof reel === "string" ? reel : reel.url;
      const title =
        (typeof reel === "object" && reel.title) ||
        `Velocity Crew Reel #${idx + 1}`;
      const code = extractInstagramCode(url);

      if (code) {
        const embedUrl = `https://www.instagram.com/reel/${code}/embed/`;
        return `
        <div class="instagram-reel-card w-full max-w-[328px] bg-asphalt-900 rounded-[26px] overflow-hidden border border-asphalt-700/80 hover:border-pink-500/60 shadow-2xl hover:shadow-[0_14px_40px_rgba(220,39,67,0.22)] flex flex-col transition-all duration-300 transform hover:-translate-y-1.5 group">
          <!-- Custom Dark Instagram Header (Replaces Instagram's White Embed Bar) -->
          <div class="px-4 py-3 bg-asphalt-950 border-b border-asphalt-800/90 flex items-center justify-between gap-2.5">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="p-[2px] rounded-full flex-shrink-0"
                style="background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);">
                <img src="assets/images/logo.webp" alt="${igHandle}"
                  class="w-7 h-7 rounded-full object-contain bg-asphalt-950 p-0.5">
              </div>
              <div class="min-w-0">
                <p class="text-xs font-bold text-white truncate leading-tight">${igHandle}</p>
                <p class="text-[10px] text-gray-400 truncate leading-tight mt-0.5">${title}</p>
              </div>
            </div>
            <a href="${url}" target="_blank" rel="noopener noreferrer"
              style="background: linear-gradient(45deg, #f09433 0%, #dc2743 55%, #bc1888 100%);"
              class="px-2.5 py-1 rounded-lg text-[10px] font-bold text-white uppercase tracking-wider flex-shrink-0 hover:opacity-90 transition">
              Reels <i class="fa-solid fa-arrow-up-right-from-square ml-0.5 text-[9px]"></i>
            </a>
          </div>

          <!-- Cropped 9:16 Video Viewport (Hides Instagram's White Top Header & Side Bars) -->
          <div class="relative w-full h-[485px] overflow-hidden bg-black">
            <iframe
              src="${embedUrl}"
              data-reel-src="${embedUrl}"
              data-was-played="false"
              style="margin-top: -54px; height: 610px; width: 100%; border: 0;"
              class="instagram-reel-iframe block bg-black"
              loading="lazy"
              allowtransparency="true"
              allowfullscreen
              scrolling="no"
              title="${title}">
            </iframe>
          </div>

          <!-- Sleek Dark Footer Bar -->
          <div class="px-4 py-3 bg-asphalt-950 border-t border-asphalt-800/90 flex items-center justify-between gap-2">
            <span class="text-[11px] text-gray-400 flex items-center gap-1.5 truncate">
              <i class="fa-brands fa-instagram text-pink-500"></i>
              <span class="truncate">${title}</span>
            </span>
            <a href="${url}" target="_blank" rel="noopener noreferrer"
              class="text-[11px] font-bold text-flame-400 hover:text-pink-400 whitespace-nowrap transition">
              Open <i class="fa-solid fa-chevron-right text-[9px] ml-0.5"></i>
            </a>
          </div>
        </div>`;
      }

      // Polished placeholder card until real Reel URL is pasted into js/config.js
      return `
      <div class="w-full max-w-[328px] bg-asphalt-900 rounded-[26px] overflow-hidden border border-dashed border-asphalt-700 hover:border-pink-500/50 shadow-xl flex flex-col justify-between p-6 min-h-[340px] text-center transition">
        <div class="flex items-center justify-center">
          <span class="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider text-white"
            style="background: linear-gradient(45deg, #f09433 0%, #dc2743 50%, #bc1888 100%);">
            <i class="fa-brands fa-instagram mr-1"></i> Reel Slot #${idx + 1}
          </span>
        </div>
        <div class="my-6 space-y-2">
          <div class="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg"
            style="background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%);">
            <i class="fa-solid fa-play"></i>
          </div>
          <h4 class="font-heading text-2xl text-white tracking-wide">${title}</h4>
          <p class="text-xs text-gray-400 max-w-xs mx-auto leading-relaxed">
            Paste your Instagram Reel link in <code class="text-flame-400">js/config.js</code> inside <code class="text-flame-400">instagramReels</code> to play this video right here.
          </p>
        </div>
        <a href="${igUrl}" target="_blank" rel="noopener noreferrer"
          class="w-full py-2.5 rounded-xl bg-asphalt-800 hover:bg-asphalt-700 text-white text-xs font-bold uppercase tracking-wider transition">
          Watch on Instagram
        </a>
      </div>`;
    })
    .join("");

  setupInstagramReelAutoPause();
}

// --- RENDER MERCHANDISE (3 AI PICS EACH + COMING SOON) ---
function renderMerchandise() {
  const grid = document.getElementById("merchGrid");
  if (!grid) return;

  grid.innerHTML = MERCH_ITEMS.map((item) => {
    const imgsJson = JSON.stringify(item.images).replace(/"/g, "&quot;");
    const idx = carouselIndices[item.id] || 0;
    return `
      <div class="bg-asphalt-900 rounded-2xl p-4 border border-asphalt-800 hover:border-flame-500/50 transition shadow-xl flex flex-col justify-between group">
        <div>
          <div class="relative w-full h-48 rounded-xl overflow-hidden bg-asphalt-950 border border-asphalt-800 mb-4">
            <img id="img-${item.id}" src="${item.images[idx]}" alt="${item.title}" class="carousel-img w-full h-full object-cover group-hover:scale-105">
            <span class="absolute top-2 left-2 px-2 py-0.5 rounded bg-amber-500 text-black font-bold text-[10px] uppercase tracking-wider shadow">
              ${item.status}
            </span>
            <span id="cnt-${item.id}" class="absolute top-2 right-2 px-2 py-0.5 rounded bg-black/75 text-white text-[10px] font-mono">
              ${idx + 1} / ${item.images.length}
            </span>
            <button onclick="stepCarousel('${item.id}', -1, ${imgsJson}, event)" aria-label="Previous product view"
              class="absolute left-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/70 hover:bg-flame-500 text-white flex items-center justify-center text-xs transition">
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button onclick="stepCarousel('${item.id}', 1, ${imgsJson}, event)" aria-label="Next product view"
              class="absolute right-1.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/70 hover:bg-flame-500 text-white flex items-center justify-center text-xs transition">
              <i class="fa-solid fa-chevron-right"></i>
            </button>
            <div class="absolute bottom-2 inset-x-0 flex justify-center gap-1.5">
              ${item.images.map((_, i) => `<span id="dot-${item.id}-${i}" class="${i === idx ? "w-2 h-2 rounded-full bg-flame-500" : "w-1.5 h-1.5 rounded-full bg-gray-500/70"}"></span>`).join("")}
            </div>
          </div>

          <span class="text-[10px] font-mono text-flame-400 uppercase font-bold tracking-wider">${item.tag}</span>
          <h4 class="font-heading text-xl text-white tracking-wide mt-1">${item.title}</h4>
          <p class="text-[11px] text-gray-400 mt-1">${item.desc}</p>
        </div>

        <button disabled class="mt-4 w-full py-2.5 rounded-xl bg-asphalt-800/80 text-amber-300 border border-amber-500/30 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-not-allowed">
          <i class="fa-solid fa-hourglass-half"></i> Launching Soon
        </button>
      </div>
    `;
  }).join("");
}

// --- RENDER SPONSORS (COMING SOON + COLLABORATION EMAIL, NO BRAND NAMES) ---
function renderSponsors() {
  const grid = document.getElementById("sponsorsGrid");
  if (!grid) return;

  grid.innerHTML = SPONSOR_SLOTS.map(
    (slot) => `
    <div class="bg-asphalt-950 p-5 rounded-xl border border-dashed border-asphalt-700 hover:border-flame-500/40 text-center transition flex flex-col items-center justify-center min-h-[120px]">
      <span class="px-2.5 py-0.5 rounded-full bg-flame-500/15 text-flame-400 border border-flame-500/30 text-[10px] font-mono font-bold uppercase tracking-wider mb-2">
        ${slot.status}
      </span>
      <div class="font-heading text-xl tracking-wider text-gray-200">${slot.title}</div>
      <p class="text-[11px] text-gray-400 mt-1">${slot.category}</p>
    </div>
  `,
  ).join("");

  // Populate collaboration email links
  const emailEl = document.getElementById("sponsorCollabEmail");
  if (emailEl) {
    emailEl.innerText = CLUB_CONFIG.sponsorEmail;
    emailEl.href = `mailto:${CLUB_CONFIG.sponsorEmail}?subject=Sponsorship%20Collaboration%20with%20Velocity%20Crew`;
  }
}

// --- DATE & TIME FORMATTING HELPERS ---
function formatTime12h(time24) {
  if (!time24 || !time24.includes(":")) return time24 || "06:00 AM";
  const [hStr, mStr] = time24.split(":");
  let h = parseInt(hStr, 10);
  const ampm = h >= 12 ? "PM" : "AM";
  h = h % 12 || 12;
  return `${h}:${mStr} ${ampm}`;
}

function formatDateReadable(isoDate) {
  if (!isoDate || !isoDate.includes("-")) return isoDate || "";
  const [y, m, d] = isoDate.split("-").map(Number);
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${d} ${months[m - 1]}`;
}

function getRideDateISO(ride) {
  if (ride.rideDateISO) return ride.rideDateISO;
  if (ride.id === "ride-1") return "2026-12-06";
  if (ride.id === "ride-2") return "2026-12-13";
  if (ride.id === "ride-3") return "2026-12-26";
  // Fallback: try parsing date strings like "28 November"
  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];
  const lower = (ride.date || "").toLowerCase();
  for (let i = 0; i < months.length; i++) {
    if (lower.includes(months[i]) || lower.includes(months[i].slice(0, 3))) {
      const dayMatch = lower.match(/\b(\d{1,2})\b/);
      if (dayMatch) {
        const mm = String(i + 1).padStart(2, "0");
        const dd = String(dayMatch[1]).padStart(2, "0");
        return `2026-${mm}-${dd}`;
      }
    }
  }
  return "";
}

// Active Calendar Month State (Defaults to current month)
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth(); // 0-indexed (10 = Nov, 11 = Dec)
window.currentCalendarDateISO = null;

// --- INTERACTIVE RIDE CALENDAR (DYNAMIC FOR ANY MONTH & ADMIN RIDES) ---
function initRideCalendar() {
  renderCalendarMonth(calYear, calMonth);
  const rides = CrewAPI.getLocalRides();
  const monthPrefix = `${calYear}-${String(calMonth + 1).padStart(2, "0")}`;
  const firstRideThisMonth = rides.find((r) =>
    getRideDateISO(r).startsWith(monthPrefix),
  );
  if (firstRideThisMonth) {
    selectCalendarDate(getRideDateISO(firstRideThisMonth));
  } else {
    const todayISO = `${calYear}-${String(calMonth + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`;
    selectCalendarDate(todayISO);
  }
}

function renderCalendarMonth(year, month) {
  const grid = document.getElementById("calendarDaysGrid");
  const titleEl = document.getElementById("calendarMonthTitle");
  if (!grid) return;

  const monthNames = [
    "JANUARY",
    "FEBRUARY",
    "MARCH",
    "APRIL",
    "MAY",
    "JUNE",
    "JULY",
    "AUGUST",
    "SEPTEMBER",
    "OCTOBER",
    "NOVEMBER",
    "DECEMBER",
  ];
  if (titleEl) titleEl.innerText = `${monthNames[month]} ${year}`;

  const firstDayOfWeek = new Date(year, month, 1).getDay(); // 0=Sun
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const rides = CrewAPI.getLocalRides();

  let html = "";
  // Empty offset cells before day 1
  for (let empty = 0; empty < firstDayOfWeek; empty++) {
    html += `<div class="p-2 min-h-[56px] rounded-lg bg-asphalt-950/30 border border-asphalt-900/40"></div>`;
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const dateISO = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    const dayOfWeek = new Date(year, month, day).getDay();
    const isSunday = dayOfWeek === 0;
    const dayRides = rides.filter((r) => getRideDateISO(r) === dateISO);
    const hasRide = dayRides.length > 0;
    const isSelected = window.currentCalendarDateISO === dateISO;

    let badgeColor = "bg-flame-500";
    if (hasRide) {
      if (dayRides[0].category === "Breakfast Run")
        badgeColor = "bg-amber-400 text-black";
      else if (dayRides[0].category === "Expedition")
        badgeColor = "bg-cyan-500";
    }

    html += `
      <button onclick="selectCalendarDate('${dateISO}')" class="p-2 min-h-[56px] rounded-lg border ${isSelected ? "ring-2 ring-flame-400 border-flame-400 bg-flame-950/30" : hasRide ? "border-flame-500 bg-flame-950/20" : "border-asphalt-800/80 bg-asphalt-900"} hover:border-flame-400 text-left transition flex flex-col justify-between">
        <span class="text-xs font-bold ${isSunday ? "text-flame-400" : "text-gray-300"}">${day}</span>
        ${hasRide ? `<span class="text-[9px] font-mono font-bold px-1 rounded text-white ${badgeColor} truncate">${dayRides[0].title}</span>` : ""}
      </button>
    `;
  }
  grid.innerHTML = html;
}

window.selectCalendarDate = function (dateISO) {
  window.currentCalendarDateISO = dateISO;
  renderCalendarMonth(calYear, calMonth);

  const content = document.getElementById("selectedRideContent");
  const badge = document.getElementById("selectedRideBadge");
  if (!content || !badge) return;

  const rides = CrewAPI.getLocalRides();
  const matchedRides = rides.filter((r) => getRideDateISO(r) === dateISO);

  if (matchedRides.length > 0) {
    const matchedRide = matchedRides[0];
    const confirmed = CrewAPI.hasConfirmedRide(matchedRide.id);
    const count = matchedRide.confirmedCount || 0;
    badge.innerText = `${matchedRide.category} • ${count} Coming`;
    badge.className =
      "px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";

    content.innerHTML = `
      <h4 class="font-heading text-2xl text-white">${matchedRide.title}</h4>
      <div class="space-y-2 text-xs text-gray-300">
        <p><strong class="text-flame-400">Date:</strong> ${matchedRide.date}</p>
        ${matchedRide.meetupTime ? `<p><strong class="text-flame-400">Meetup Time:</strong> ${matchedRide.meetupTime} &bull; <strong class="text-flame-400">Flag-Off:</strong> ${matchedRide.flagOffTime || matchedRide.meetupTime}</p>` : ""}
        <p><strong class="text-flame-400">Meetup Point:</strong> ${matchedRide.staging}</p>
        <p><strong class="text-flame-400">Total Distance:</strong> ${matchedRide.distance}</p>
        <p><strong class="text-flame-400">Lead Captain:</strong> ${matchedRide.captain}</p>
        <p><strong class="text-flame-400">Route:</strong> ${matchedRide.route}</p>
      </div>
      <div class="p-3.5 rounded-xl bg-asphalt-900 border border-emerald-500/30 flex items-center justify-between">
        <div>
          <span class="text-[10px] font-mono text-gray-400 uppercase block">Confirmed Riders on Website</span>
          <strong class="text-lg font-heading text-emerald-400 tracking-wide">${count} Riders Attending</strong>
        </div>
        <i class="fa-solid fa-users text-2xl text-emerald-400/70"></i>
      </div>
      <button onclick="confirmAttendance('${matchedRide.id}')"
        class="w-full py-3 ${confirmed ? "bg-emerald-700/50 text-emerald-300 border border-emerald-500/40 cursor-pointer hover:bg-racing-red/20 hover:text-racing-red hover:border-racing-red/40" : "bg-flame-500 hover:bg-flame-600 text-white shadow-glow-orange"} font-bold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 transition">
        <i class="fa-solid ${confirmed ? "fa-circle-check" : "fa-check"}"></i>
        <span>${confirmed ? "Confirmed (Click to Cancel)" : "Confirm I'm Coming (Update Count)"}</span>
      </button>
    `;
  } else {
    badge.innerText = "No Scheduled Group Ride";
    badge.className =
      "px-2 py-0.5 rounded text-[11px] font-bold bg-asphalt-800 text-gray-400";
    const niceDate = formatDateReadable(dateISO) || dateISO;
    content.innerHTML = `
      <p class="text-sm text-gray-300">No official club ride scheduled on <strong>${niceDate}</strong>.</p>
      <p class="text-xs text-gray-400 mt-2">Select any highlighted date on the calendar to inspect its itinerary and confirm your attendance.</p>
    `;
  }
};

window.viewCalendarBrief = function (rideId) {
  const rides = CrewAPI.getLocalRides();
  const ride = rides.find((r) => r.id === rideId);
  if (ride) {
    const iso = getRideDateISO(ride);
    if (iso && iso.includes("-")) {
      const [y, m] = iso.split("-").map(Number);
      calYear = y;
      calMonth = m - 1;
      selectCalendarDate(iso);
    }
  }
  document.getElementById("calendar").scrollIntoView({ behavior: "smooth" });
};

// --- SCREENING FORM PAYMENT VISIBILITY CONTROLLER ---
function applyPaymentModeUI() {
  const mode = CrewAPI.getPaymentMode(); // "optional" | "required" | "disabled"
  const showQr = Boolean(CLUB_CONFIG.showQrCode);
  const tierSelector = document.getElementById("membershipTierBlock");
  const qrBox = document.getElementById("qrPaymentContainer");
  const offlineNote = document.getElementById("premiumOfflineNote");

  if (mode === "disabled") {
    if (tierSelector) tierSelector.classList.add("hidden");
    if (qrBox) qrBox.classList.add("hidden");
    if (offlineNote) offlineNote.classList.add("hidden");
    return;
  }

  if (mode === "required") {
    if (tierSelector) tierSelector.classList.add("hidden");
    if (showQr) {
      if (qrBox) qrBox.classList.remove("hidden");
      if (offlineNote) offlineNote.classList.add("hidden");
    } else {
      if (qrBox) qrBox.classList.add("hidden");
      if (offlineNote) offlineNote.classList.remove("hidden");
    }
    return;
  }

  // "optional" mode
  if (tierSelector) tierSelector.classList.remove("hidden");
  const selectedTier =
    document.querySelector('input[name="scTier"]:checked')?.value || "standard";

  if (selectedTier === "premium") {
    if (showQr) {
      if (qrBox) qrBox.classList.remove("hidden");
      if (offlineNote) offlineNote.classList.add("hidden");
    } else {
      if (qrBox) qrBox.classList.add("hidden");
      if (offlineNote) offlineNote.classList.remove("hidden");
    }
  } else {
    if (qrBox) qrBox.classList.add("hidden");
    if (offlineNote) offlineNote.classList.add("hidden");
  }
}

// --- WHATSAPP GROUP POST FORMATTER FOR NEW RIDES ---
function shareRideToWhatsAppGroup(ride) {
  const bikeEmoji = "\u{1F3CD}\uFE0F";
  const fireEmoji = "\u{1F525}";
  const flagEmoji = "\u{1F3C1}";
  const pinEmoji = "\u{1F4CD}";
  const calEmoji = "\u{1F4C5}";
  const rulerEmoji = "\u{1F4CF}";
  const pushpinEmoji = "\u{1F4CC}";
  const clockEmoji = "\u{1F555}";
  const roadEmoji = "\u{1F6E3}\uFE0F";
  const boltEmoji = "\u26A1";
  const globeEmoji = "\u{1F310}";
  const line =
    "\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501\u2501";

  const meetupT = ride.meetupTime || "06:15 AM";
  const flagT = ride.flagOffTime || "06:30 AM";

  const text = `${bikeEmoji} *NEW RIDE ANNOUNCEMENT | VELOCITY CREW* ${bikeEmoji}

Get ready for another exciting ride with ${CLUB_CONFIG.clubName}! ${fireEmoji}

Let's ride together, explore new roads and make unforgettable memories!

${line}
${flagEmoji} *RIDE DETAILS*
${line}

${pinEmoji} *Ride:* ${ride.title}
${calEmoji} *Date:* ${ride.date}
${rulerEmoji} *Distance:* ${ride.distance}
${pushpinEmoji} *Meetup Point:* ${ride.staging}
${clockEmoji} *Meetup Time:* ${meetupT}
${flagEmoji} *Flag-Off Time:* ${flagT}
${bikeEmoji} *Lead Captain:* ${ride.captain}

${roadEmoji} *ROUTE:*
${ride.route}

${line}

${boltEmoji} *READY TO RIDE?*

Confirm your participation and check the complete ride itinerary on our official website:

${globeEmoji} ${CLUB_CONFIG.websiteUrl}

Ride Together. Stay United. Ride with Pride. ${bikeEmoji}${fireEmoji}

*VELOCITY CREW – MORE THAN A RIDE, IT'S A COMMUNITY!*`;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {});
  }
  window.open(
    `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`,
    "_blank",
  );
}

// --- ADMIN PORTAL CONTROLS ---
function handleAdminClick() {
  if (isAdminLoggedIn()) openAdminDataModal();
  else openAdminLoginModal();
}

function openAdminLoginModal() {
  document.getElementById("loginErrorMsg").classList.add("hidden");
  document.getElementById("adminLoginForm").reset();
  document.getElementById("adminLoginModal").classList.remove("hidden");
}

function openAdminDataModal() {
  const modeSelect = document.getElementById("adminPaymentModeSelect");
  if (modeSelect) modeSelect.value = CrewAPI.getPaymentMode();
  populateAdminRidesList();
  document.getElementById("adminDataModal").classList.remove("hidden");
}

function populateAdminRidesList() {
  const list = document.getElementById("adminRidesList");
  if (!list) return;
  const rides = CrewAPI.getLocalRides();
  list.innerHTML = rides
    .map(
      (r, i) => `
    <div class="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg bg-asphalt-950 border border-asphalt-800">
      <div class="min-w-0">
        <p class="font-bold text-white truncate">${r.title}</p>
        <p class="text-[10px] text-gray-400">${r.date} &bull; ${r.confirmedCount || 0} Coming</p>
      </div>
      <div class="flex items-center gap-2">
        <button onclick='shareAdminRideByIndex(${i})' class="px-2 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white text-[11px] font-semibold transition">
          <i class="fa-brands fa-whatsapp"></i> Post to Group
        </button>
        <button onclick="deleteAdminRide(${i})" class="text-racing-red hover:underline text-[11px] px-1.5 py-1">Delete</button>
      </div>
    </div>
  `,
    )
    .join("");
}

window.shareAdminRideByIndex = function (index) {
  const rides = CrewAPI.getLocalRides();
  if (rides[index]) shareRideToWhatsAppGroup(rides[index]);
};

window.deleteAdminRide = async function (index) {
  if (!isAdminLoggedIn()) return;
  await CrewAPI.deleteRide(index);
  populateAdminRidesList();
  renderUpcomingRides();
  showToast("Ride removed from roster.");
};

// --- QUICK MESSAGE MODAL ---
window.openQuickMsgModal = function () {
  document.getElementById("quickMsgModal").classList.remove("hidden");
};

window.openQuickMsgModalFor = function (recipient) {
  const select = document.getElementById("qmAdmin");
  if (select) select.value = recipient;
  openQuickMsgModal();
};

// --- SCREENING SUBMISSION (GOOGLE SHEETS ONLY — SECURE, NO WHATSAPP REDIRECT) ---
async function submitScreeningForm() {
  const name = document.getElementById("scFullName")?.value.trim();
  const city = document.getElementById("scCity")?.value.trim();
  const profession = document.getElementById("scProfession")?.value.trim();
  const bike = document.getElementById("scBike")?.value.trim();
  const mobile = document.getElementById("scMobile")?.value.trim();
  const instagram =
    document.getElementById("scInstagram")?.value.trim() || "Not Provided";
  const source = document.getElementById("scSource")?.value || "Social Media";
  const license =
    document.querySelector('input[name="scLicense"]:checked')?.value || "Yes";
  const interest =
    document.querySelector('input[name="scInterest"]:checked')?.value ||
    "Active Crew Rider";

  if (!name || !city || !profession || !bike || !mobile) {
    showToast("Please fill all required screening fields (*)");
    return;
  }

  const mode = CrewAPI.getPaymentMode();
  const showQr = Boolean(CLUB_CONFIG.showQrCode);
  let tierLabel = "Standard Membership (Free - No Kit Fee)";

  const wantsPremium =
    mode === "required" ||
    (mode === "optional" &&
      (document.querySelector('input[name="scTier"]:checked')?.value ||
        "standard") === "premium");

  if (wantsPremium) {
    tierLabel = showQr
      ? `Premium Welcome Kit (₹${CLUB_CONFIG.kitFeeAmount} via UPI: ${CLUB_CONFIG.upiId})`
      : `Ready to Pay ₹${CLUB_CONFIG.kitFeeAmount} - Premium Welcome Kit & Badge (Collect Internally)`;
  }

  const submitBtn = document.getElementById("submitScreeningBtn");
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.classList.add("opacity-70", "cursor-wait");
  }

  // Save directly to Google Sheets ("Joiners" tab) + LocalStorage
  await CrewAPI.saveJoinerSubmission({
    name,
    city,
    profession,
    bike,
    license,
    mobile,
    instagram,
    source,
    interest,
    membershipTier: tierLabel,
    joinedAt: new Date().toISOString(),
  });

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.classList.remove("opacity-70", "cursor-wait");
  }

  document.getElementById("screeningForm")?.reset();
  applyPaymentModeUI();
  document.getElementById("screeningSuccessBanner")?.classList.remove("hidden");
  showToast(
    "Application submitted! Our Captains will reach out with the joining link.",
  );
}

// --- INITIALIZATION ON DOM READY ---
document.addEventListener("DOMContentLoaded", async function () {
  // 1. Initial renders
  renderUpcomingRides();
  renderHistory("sunday");
  renderHandSignals();
  renderGallery("all");
  renderInstagramReels();
  renderMerchandise();
  renderSponsors();
  initRideCalendar();
  document.getElementById("prevMonthBtn")?.addEventListener("click", () => {
    calMonth--;
    if (calMonth < 0) {
      calMonth = 11;
      calYear--;
    }
    renderCalendarMonth(calYear, calMonth);
  });
  document.getElementById("nextMonthBtn")?.addEventListener("click", () => {
    calMonth++;
    if (calMonth > 11) {
      calMonth = 0;
      calYear++;
    }
    renderCalendarMonth(calYear, calMonth);
  });
  updateAdminHeaderStatus();
  applyPaymentModeUI();

  // Optional cloud sync if Google Script URL is configured
  if (CrewAPI.isCloudEnabled()) {
    await CrewAPI.syncRidesFromCloud();
    renderUpcomingRides();
  }

  // 2. Mobile Menu Drawer
  const mobileBtn = document.getElementById("mobileMenuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  mobileBtn?.addEventListener("click", () =>
    mobileMenu?.classList.toggle("hidden"),
  );
  document.querySelectorAll(".mobile-nav-link").forEach((link) => {
    link.addEventListener("click", () => mobileMenu?.classList.add("hidden"));
  });

  // 3. Engine Sound Buttons & 3-Profile Selector
  document
    .getElementById("engineRevBtn")
    ?.addEventListener("click", playEngineRevSound);
  document
    .getElementById("engineRevBtnMobile")
    ?.addEventListener("click", playEngineRevSound);
  document
    .getElementById("tachometerRevBtn")
    ?.addEventListener("click", playEngineRevSound);

  document.querySelectorAll(".sound-tab-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".sound-tab-btn").forEach((b) => {
        b.classList.remove("active", "bg-flame-500", "text-white");
        b.classList.add("bg-asphalt-800", "text-gray-300");
      });
      this.classList.add("active", "bg-flame-500", "text-white");
      this.classList.remove("bg-asphalt-800", "text-gray-300");

      currentSoundProfile = this.dataset.sound;
      const nameDisplay = document.getElementById("soundProfileName");
      if (currentSoundProfile === "inline4" && nameDisplay)
        nameDisplay.innerText = "Kawasaki ZX-10R 14,000 RPM Note";
      else if (currentSoundProfile === "vtwin" && nameDisplay)
        nameDisplay.innerText = "Ducati / Harley V-Twin 6,800 RPM Rumble";
      else if (currentSoundProfile === "thumper" && nameDisplay)
        nameDisplay.innerText = "KTM 390 / Himalayan 9,200 RPM Thumper";
    });
  });

  // 4. Direct Admin Message / Official Inquiry Modal (Google Sheets Only)
  [
    "topQuickMsgBtn",
    "navQuickMsgBtn",
    "heroQuickMsgBtn",
    "mobileQuickMsgBtn",
    "floatingInquiryBtn",
    "floatingWhatsappBtn",
  ].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openQuickMsgModal);
  });
  document
    .getElementById("closeQuickMsgModalBtn")
    ?.addEventListener("click", () => {
      document.getElementById("quickMsgModal").classList.add("hidden");
    });

  document
    .getElementById("quickMsgForm")
    ?.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = document.getElementById("qmName").value.trim();
      const bike = document.getElementById("qmBike").value.trim();
      const phone = document.getElementById("qmPhone").value.trim();
      const msg = document.getElementById("qmMessage").value.trim();
      const target = document.getElementById("qmAdmin").value;
      const recipientName =
        target === "bharat" ? "Bharat Mandhiyani" : "Syed Anas";

      await CrewAPI.saveInquiry({
        type: "Direct Admin Message",
        recipient: recipientName,
        name,
        phone,
        subjectOrBike: bike,
        message: msg,
        submittedAt: new Date().toISOString(),
      });

      this.reset();
      document.getElementById("quickMsgModal").classList.add("hidden");
      showToast(
        `Message sent to ${recipientName}! We'll get back to you soon.`,
      );
    });

  // 5. Admin Login & Portal (Works on Desktop + Mobile Header + Mobile Drawer)
  [
    "toggleAdminBtn",
    "mobileHeaderAdminBtn",
    "mobileDrawerAdminBtn",
    "quickEditRidesBtn",
  ].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", () => {
      mobileMenu?.classList.add("hidden");
      handleAdminClick();
    });
  });

  document
    .getElementById("closeAdminLoginModalBtn")
    ?.addEventListener("click", () => {
      document.getElementById("adminLoginModal").classList.add("hidden");
    });
  document
    .getElementById("closeAdminModalBtn")
    ?.addEventListener("click", () => {
      document.getElementById("adminDataModal").classList.add("hidden");
    });

  document
    .getElementById("adminLoginForm")
    ?.addEventListener("submit", function (e) {
      e.preventDefault();
      const user = document
        .getElementById("adminUserId")
        .value.trim()
        .toLowerCase();
      const pass = document.getElementById("adminPassword").value.trim();

      if (
        CLUB_CONFIG.adminCredentials.usernames.includes(user) &&
        pass === CLUB_CONFIG.adminCredentials.password
      ) {
        setAdminLoggedIn(true);
        updateAdminHeaderStatus();
        document.getElementById("adminLoginModal").classList.add("hidden");
        openAdminDataModal();
        showToast("Admin login successful!");
      } else {
        document.getElementById("loginErrorMsg").classList.remove("hidden");
      }
    });

  document.getElementById("adminLogoutBtn")?.addEventListener("click", () => {
    setAdminLoggedIn(false);
    updateAdminHeaderStatus();
    document.getElementById("adminDataModal").classList.add("hidden");
    showToast("Logged out of Admin Portal.");
  });

  // Admin: Toggle Payment Mode Live
  document
    .getElementById("adminPaymentModeSelect")
    ?.addEventListener("change", function () {
      CrewAPI.setPaymentMode(this.value);
      applyPaymentModeUI();
      showToast(
        `Screening payment mode updated to: ${this.value.toUpperCase()}`,
      );
    });

  // Admin: Publish New Ride -> Website + Google Sheets + WhatsApp Group
  document
    .getElementById("newRideForm")
    ?.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!isAdminLoggedIn()) return;

      const rawDate = document.getElementById("nrDate").value; // YYYY-MM-DD
      const meetupRaw =
        document.getElementById("nrMeetupTime")?.value || "06:15";
      const flagOffRaw =
        document.getElementById("nrFlagOffTime")?.value || "06:30";

      const newRide = {
        id: "ride-" + Date.now(),
        title: document.getElementById("nrTitle").value.trim(),
        category: document.getElementById("nrCategory").value,
        rideDateISO: rawDate,
        date: formatDateReadable(rawDate),
        meetupTime: formatTime12h(meetupRaw),
        flagOffTime: formatTime12h(flagOffRaw),
        distance: document.getElementById("nrDistance").value.trim(),
        speed: "Controlled Cruising",
        staging: document.getElementById("nrStaging").value.trim(),
        captain: document.getElementById("nrCaptain").value.trim(),
        route: document.getElementById("nrRoute").value.trim(),
        confirmedCount: 1,
        status: "Open",
      };

      const autoShareWa = document.getElementById("nrShareWhatsapp")?.checked;
      await CrewAPI.addRide(newRide);
      populateAdminRidesList();
      renderUpcomingRides();

      // Update calendar immediately to show the newly created ride
      if (rawDate && rawDate.includes("-")) {
        const [y, m] = rawDate.split("-").map(Number);
        calYear = y;
        calMonth = m - 1;
        selectCalendarDate(rawDate);
      }

      this.reset();
      showToast("Ride published to website & calendar!");

      if (autoShareWa) {
        shareRideToWhatsAppGroup(newRide);
      }
    });

  document.getElementById("resetRidesBtn")?.addEventListener("click", () => {
    if (!isAdminLoggedIn()) return;
    CrewAPI.saveLocalRides(JSON.parse(JSON.stringify(DEFAULT_RIDES)));
    populateAdminRidesList();
    renderUpcomingRides();
    showToast("Rides reset to default.");
  });

  // 6. Screening Form Tier Switch & Submit
  document.querySelectorAll('input[name="scTier"]').forEach((r) => {
    r.addEventListener("change", applyPaymentModeUI);
  });

  document
    .getElementById("submitScreeningBtn")
    ?.addEventListener("click", () => submitScreeningForm());

  // Screenshot Upload Preview
  const dropArea = document.getElementById("dropArea");
  const fileInput = document.getElementById("paymentScreenshotInput");
  if (dropArea && fileInput) {
    dropArea.addEventListener("click", () => fileInput.click());
    fileInput.addEventListener("change", function (e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function (evt) {
        document.getElementById("screenshotThumb").src = evt.target.result;
        document.getElementById("screenshotFileName").innerText = file.name;
        document.getElementById("uploadPlaceholder").classList.add("hidden");
        const box = document.getElementById("uploadPreviewBox");
        box.classList.remove("hidden");
        box.classList.add("flex");
        showToast("Screenshot attached!");
      };
      reader.readAsDataURL(file);
    });
    document
      .getElementById("removeScreenshotBtn")
      ?.addEventListener("click", function (e) {
        e.stopPropagation();
        fileInput.value = "";
        document.getElementById("uploadPlaceholder").classList.remove("hidden");
        const box = document.getElementById("uploadPreviewBox");
        box.classList.add("hidden");
        box.classList.remove("flex");
      });
  }

  document.getElementById("copyUpiBtn")?.addEventListener("click", () => {
    navigator.clipboard
      .writeText(CLUB_CONFIG.upiId)
      .then(() => showToast("UPI ID copied: " + CLUB_CONFIG.upiId))
      .catch(() => showToast("UPI ID: " + CLUB_CONFIG.upiId));
  });

  // 7. Interactive Gear Checklist
  const checkboxes = document.querySelectorAll(".gear-checkbox");
  checkboxes.forEach((cb) => {
    cb.addEventListener("change", () => {
      const checkedCount = document.querySelectorAll(
        ".gear-checkbox:checked",
      ).length;
      const badge = document.getElementById("gearScoreBadge");
      const notice = document.getElementById("gearStatusNotice");
      badge.innerText = `${checkedCount}/${checkboxes.length} Checked`;
      if (checkedCount === checkboxes.length) {
        badge.className =
          "text-xs font-bold font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400";
        notice.className =
          "mt-4 p-3 rounded-xl bg-asphalt-950 text-xs text-emerald-400 border border-emerald-500/30 flex items-center gap-2";
        notice.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>100% Ride Ready! You meet all Velocity Crew gear standards.</span>`;
      } else {
        badge.className =
          "text-xs font-bold font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300";
        notice.className =
          "mt-4 p-3 rounded-xl bg-asphalt-950 text-xs text-amber-300 border border-amber-500/30 flex items-center gap-2";
        notice.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> <span>Ensure all 5 protective gear items are checked before flag-off.</span>`;
      }
    });
  });

  // 8. Category Filter Buttons
  document.querySelectorAll(".ride-filter-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".ride-filter-btn").forEach((b) => {
        b.classList.remove("active", "bg-flame-500", "text-white");
        b.classList.add("bg-asphalt-800", "text-gray-300");
      });
      this.classList.add("active", "bg-flame-500", "text-white");
      this.classList.remove("bg-asphalt-800", "text-gray-300");
      renderUpcomingRides(this.dataset.filter);
    });
  });

  document.querySelectorAll(".gallery-filter-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".gallery-filter-btn").forEach((b) => {
        b.classList.remove("active", "bg-flame-500", "text-white");
        b.classList.add("bg-asphalt-800", "text-gray-300");
      });
      this.classList.add("active", "bg-flame-500", "text-white");
      this.classList.remove("bg-asphalt-800", "text-gray-300");
      renderGallery(this.dataset.cat);
    });
  });

  document.querySelectorAll(".history-tab-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".history-tab-btn").forEach((b) => {
        b.classList.remove("active", "bg-flame-500", "text-white");
        b.classList.add("text-gray-300");
      });
      this.classList.add("active", "bg-flame-500", "text-white");
      this.classList.remove("text-gray-300");
      renderHistory(this.dataset.history);
    });
  });

  // 9. Lightbox Controls
  document.getElementById("closeLightboxBtn")?.addEventListener("click", () => {
    document.getElementById("lightboxModal").classList.add("hidden");
  });
  document
    .getElementById("lightboxPrevBtn")
    ?.addEventListener("click", () => stepLightbox(-1));
  document
    .getElementById("lightboxNextBtn")
    ?.addEventListener("click", () => stepLightbox(1));
  document.getElementById("lightboxModal")?.addEventListener("click", (e) => {
    if (e.target.id === "lightboxModal")
      document.getElementById("lightboxModal").classList.add("hidden");
  });

  // 10. Copy Sponsor Email
  document
    .getElementById("copySponsorEmailBtn")
    ?.addEventListener("click", () => {
      navigator.clipboard
        .writeText(CLUB_CONFIG.sponsorEmail)
        .then(() => showToast("Copied email: " + CLUB_CONFIG.sponsorEmail))
        .catch(() => showToast("Email: " + CLUB_CONFIG.sponsorEmail));
    });

  // 11. Official Inquiry Form -> Google Sheets Only (No WhatsApp Redirect)
  document
    .getElementById("contactForm")
    ?.addEventListener("submit", async function (e) {
      e.preventDefault();
      const name = document.getElementById("cntName").value.trim();
      const phone = document.getElementById("cntPhone").value.trim();
      const subject = document.getElementById("cntSubject").value.trim();
      const msg = document.getElementById("cntMessage").value.trim();

      await CrewAPI.saveInquiry({
        type: "Official Inquiry",
        recipient: "Velocity Crew Admins",
        name,
        phone,
        subjectOrBike: subject,
        message: msg,
        submittedAt: new Date().toISOString(),
      });

      showToast(
        "Inquiry submitted! Our admins will review and contact you shortly.",
      );
      this.reset();
    });

  // 12. Back to Top
  const backBtn = document.getElementById("backToTopBtn");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 400) backBtn?.classList.remove("hidden");
    else backBtn?.classList.add("hidden");
  });
  backBtn?.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );
});
