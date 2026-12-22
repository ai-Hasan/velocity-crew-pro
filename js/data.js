/**
 * ============================================================================
 * VELOCITY CREW - STATIC & DEFAULT DATA CATALOG
 * ============================================================================
 * Contains default rides, ride history archives, hand signals, 3-photo
 * gallery albums, 3-photo merchandise items, and sponsor collaboration slots.
 */

const DEFAULT_RIDES = [
  {
    id: "ride-1",
    title: "Sunrise Highway Blast & Breakfast Cruise",
    category: "Sunday Ride",
    date: "Sunday, Dec 06 • 05:30 AM",
    distance: "160 KM Round-Trip",
    speed: "80 - 100 KM/H Cruising",
    staging: "Fun Mall / Shaheed Path Staging Gate",
    captain: "Syed Anas (Lead) & Bharat M. (Sweeper)",
    route: "Fun Mall Staging -> Purvanchal Highway -> Highway Motocafé -> Return",
    confirmedCount: 24,
    status: "Open"
  },
  {
    id: "ride-2",
    title: "Ayodhya Saryu Ghat Dawn Heritage Tour",
    category: "Breakfast Run",
    date: "Sunday, Dec 13 • 05:00 AM",
    distance: "260 KM Round-Trip",
    speed: "85 - 105 KM/H Cruising",
    staging: "Expressway Entry Staging Point",
    captain: "Kabir Verma & Bharat Mandhiyani",
    route: "Expressway Blast -> Heritage Riverfront -> Authentic Breakfast -> Regroup",
    confirmedCount: 32,
    status: "Fast Filling"
  },
  {
    id: "ride-3",
    title: "Dudhwa Wilderness 2-Day Forest Expedition",
    category: "Expedition",
    date: "Dec 26 - Dec 27 (Overnight)",
    distance: "460 KM Total Tour",
    speed: "Scenic & Controlled 70-90 KM/H",
    staging: "Velocity Crew HQ / Indian Oil Hub",
    captain: "Syed Anas & Full Marshall Squad",
    route: "Highway Cruise -> Terai Forest Roads -> Jungle Resort Camp -> Night Bonfire",
    confirmedCount: 14,
    status: "Permit Reg Required"
  }
];

const RIDE_HISTORY = {
  sunday: [
    {
      title: "Kisan Path Sunrise Sweep",
      date: "Last Sunday",
      dist: "135 KM",
      riders: 28,
      highlight: "Zero breakdown run with 28 machines in tight staggered formation."
    },
    {
      title: "Nawabganj Bird Sanctuary Cruise",
      date: "2 Weeks Ago",
      dist: "155 KM",
      riders: 34,
      highlight: "Post-monsoon breakfast stop with fresh chai and club photo session."
    },
    {
      title: "Barabanki Highway Sprint",
      date: "3 Weeks Ago",
      dist: "120 KM",
      riders: 22,
      highlight: "Speed calibration run for 6 new onboarded 300-400cc riders."
    }
  ],
  "1month": [
    {
      title: "Agra Expressway 300KM Mega Run",
      date: "October 2026",
      dist: "310 KM",
      riders: 42,
      highlight: "Record attendance of 42 bikes including 12 liter-class superbikes."
    },
    {
      title: "Sitapur Highway Night Drift",
      date: "October 2026",
      dist: "160 KM",
      riders: 19,
      highlight: "High-visibility LED night run with sweep marshal technical wagon."
    }
  ],
  "3months": [
    {
      title: "Chitrakoot Mountain Ghats Tour",
      date: "August 2026",
      dist: "390 KM",
      riders: 26,
      highlight: "Challenging rain formation riding with 100% safety compliance."
    },
    {
      title: "Independence Day Tricolor Flag Ride",
      date: "August 15, 2026",
      dist: "180 KM",
      riders: 56,
      highlight: "Grand tricolor flag ride across city bypass with police escort."
    },
    {
      title: "Varanasi Ganga Ghats 2-Day Run",
      date: "July 2026",
      dist: "620 KM",
      riders: 21,
      highlight: "Historic overnight tour with sunrise aarti on the riverbank."
    }
  ]
};

const HAND_SIGNALS = [
  { id: "left", name: "Left Turn", icon: "fa-arrow-left", desc: "Left arm extended straight out, palm facing downward." },
  { id: "right", name: "Right Turn", icon: "fa-arrow-right", desc: "Left arm out at 90-degree angle upward with clenched fist." },
  { id: "hazard-l", name: "Hazard on Left", icon: "fa-triangle-exclamation", desc: "Point left index finger downward toward ground hazard (pothole/debris)." },
  { id: "hazard-r", name: "Hazard on Right", icon: "fa-circle-exclamation", desc: "Extend right leg or point to alert following riders of gravel or obstacle on right." },
  { id: "single", name: "Single File", icon: "fa-arrows-up-down", desc: "Left arm raised with 1 finger extended. Group merges into single line for narrow roads." },
  { id: "staggered", name: "Staggered Form", icon: "fa-arrows-split-up-and-left", desc: "Left arm raised with 2 fingers extended in 'V'. Group forms zigzag formation." }
];

// 6 Gallery Albums — Each album contains 3 distinct photos for the card slider & lightbox
const GALLERY_ALBUMS = [
  {
    id: "gal-1",
    cat: "bikes",
    title: "Superbike Sunset Staging",
    desc: "Liter-class & streetfighters lined up at golden hour staging.",
    images: [
      "assets/images/gal-hero-1.jpg",
      "assets/images/gal-hero-2.jpg",
      "assets/images/gal-hero-3.jpg"
    ]
  },
  {
    id: "gal-2",
    cat: "formation",
    title: "Disciplined Staggered Formation",
    desc: "Morning mist run along scenic mountain sweepers.",
    images: [
      "assets/images/gal-group-1.jpg",
      "assets/images/gal-group-2.jpg",
      "assets/images/gal-group-3.jpg"
    ]
  },
  {
    id: "gal-3",
    cat: "bikes",
    title: "Founder Syed Anas & Machine",
    desc: "Pre-ride inspection and night city briefing.",
    images: [
      "assets/images/gal-anas-1.jpg",
      "assets/images/gal-anas-2.jpg",
      "assets/images/gal-anas-3.jpg"
    ]
  },
  {
    id: "gal-4",
    cat: "formation",
    title: "Tour Admin Bharat Mandhiyani",
    desc: "Overseeing the adventure tourer sweep & emergency gear.",
    images: [
      "assets/images/gal-bharat-1.jpg",
      "assets/images/gal-bharat-2.jpg",
      "assets/images/gal-bharat-3.jpg"
    ]
  },
  {
    id: "gal-5",
    cat: "pitstop",
    title: "Highway Dhaba Chai & Regroup",
    desc: "Hot chai, breakfast, and brotherhood after a 120km sprint.",
    images: [
      "assets/images/gal-hero-2.jpg",
      "assets/images/gal-group-2.jpg",
      "assets/images/gal-hero-1.jpg"
    ]
  },
  {
    id: "gal-6",
    cat: "pitstop",
    title: "Sunday Fun Mall Assembly",
    desc: "First-time joiners meeting road captains before flag-off.",
    images: [
      "assets/images/gal-group-3.jpg",
      "assets/images/gal-anas-2.jpg",
      "assets/images/gal-bharat-2.jpg"
    ]
  }
];

// Official Merchandise — 3 AI-generated product views per item, marked Coming Soon
const MERCH_ITEMS = [
  {
    id: "m1",
    title: "Velocity Crew Official Riding Jersey",
    tag: "Dry-Fit Performance",
    status: "Coming Soon",
    desc: "Breathable matte black & neon orange motorsport jersey.",
    images: [
      "assets/images/merch-jersey-1.jpg",
      "assets/images/merch-jersey-2.jpg",
      "assets/images/merch-jersey-3.jpg"
    ]
  },
  {
    id: "m2",
    title: "High-Visibility Reflective Armband",
    tag: "Safety Gear",
    status: "Coming Soon",
    desc: "Velcro-fit neon reflective band for dawn and night runs.",
    images: [
      "assets/images/merch-armband-1.jpg",
      "assets/images/merch-armband-2.jpg",
      "assets/images/merch-armband-3.jpg"
    ]
  },
  {
    id: "m3",
    title: "Embroidered Club Back Patch",
    tag: "Club Kit",
    status: "Coming Soon",
    desc: "Heavy-duty stitched winged wheel emblem for riding jackets.",
    images: [
      "assets/images/merch-patch-1.jpg",
      "assets/images/merch-patch-2.jpg",
      "assets/images/merch-patch-3.jpg"
    ]
  },
  {
    id: "m4",
    title: "CNC Billet Alloy Motorbike Keytag",
    tag: "Accessories",
    status: "Coming Soon",
    desc: "Anodized aluminum & carbon fiber keychain tag.",
    images: [
      "assets/images/merch-keytag-1.jpg",
      "assets/images/merch-keytag-2.jpg",
      "assets/images/merch-keytag-3.jpg"
    ]
  }
];

// Official Sponsors — Coming Soon placeholders (Brand names removed as requested)
const SPONSOR_SLOTS = [
  { title: "Title Ride Partner", category: "Lubricants & Service", status: "Coming Soon" },
  { title: "Gear & Helmet Partner", category: "Protective Apparel", status: "Coming Soon" },
  { title: "Pitstop Café Partner", category: "Breakfast & Coffee", status: "Coming Soon" },
  { title: "Tire & Performance Partner", category: "Wheels & Tuning", status: "Coming Soon" }
];
