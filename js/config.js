// /**
//  * ============================================================================
//  * VELOCITY CREW - CENTRAL CONFIGURATION (EDITABLE)
//  * ============================================================================
//  * Edit this single file to customize the website for any motorcycle club
//  * or client handover: club name, website URL, WhatsApp numbers, Admin login,
//  * Sponsor email, and Google Sheets Apps Script Web App URL.
//  */

// const CLUB_CONFIG = {
//   // 1. Club Identity & Live Website Link (Included in Admin WhatsApp Group Posts)
//   clubName: "Velocity Crew Biker Community",
//   shortName: "VELOCITY CREW",
//   websiteUrl: "https://velocitycrew.github.io/velocity-crew/", // Update with live URL
//   city: "Lucknow, India",

//   // 2. Official Leadership WhatsApp Numbers (Include country code without '+')
//   adminPhones: {
//     anas: "919876543210", // Syed Anas (Founder & Group Leader)
//     bharat: "919876543211", // Bharat Mandhiyani (Group Admin)
//   },

//   // 3. Sponsor & Brand Collaboration Contact Email
//   sponsorEmail: "sponsors@velocitycrew.in",

//   // 4. Welcome Kit / Badge Payment Settings
//   // Modes:
//   //   "optional" -> Rider chooses Free Standard Join OR Premium Welcome Kit (₹499)
//   //   "required" -> Always show QR Payment & Screenshot Upload
//   //   "disabled" -> Hide payment completely (100% Free Joining)
//   defaultPaymentMode: "optional",
//   upiId: "velocitycrew@upi",
//   kitFeeAmount: 499,

//   // 5. Admin Portal Login Credentials
//   adminCredentials: {
//     usernames: ["Leader25Anas", "admin25ai", "Bharat25Admin"],
//     password: "Velocity1100++",
//   },

//   // 6. Google Sheets + Apps Script Web App URL
//   // Paste your deployed Google Apps Script Web App URL below to enable
//   // persistent cloud storage for Joiners, Rides, and Attendance Counts.
//   // Leave blank ("") to run in local browser demo mode (localStorage).
//   googleScriptUrl:
//     "https://script.google.com/macros/s/AKfycbxqh3oO8bncP0eLmPJch4UZQP2lEt9_Dk608a3aHsgG4VG0N-r2D3VurBwYvOYJ6MQw/exec",
// };

/**
 * ============================================================================
 * VELOCITY CREW - CENTRAL CONFIGURATION (EDITABLE)
 * ============================================================================
 * Edit this single file to customize the website for any motorcycle club
 * or client handover: club name, website URL, WhatsApp numbers, Admin login,
 * Sponsor email, and Google Sheets Apps Script Web App URL.
 */

const CLUB_CONFIG = {
  // 1. Club Identity & Live Website Link (Included in Admin WhatsApp Group Posts)
  clubName: "Velocity Crew Biker Community",
  shortName: "VELOCITY CREW",
  websiteUrl: "https://velocitycrew.github.io/velocity-crew/", // Update with live URL
  city: "Lucknow, India",

  // Official Instagram Profile & Embedded Ride Reels (paste 2, 3, or more Reel URLs below)
  instagramUrl: "https://www.instagram.com/velocity_crew_lko/",
  instagramHandle: "@velocity_crew_lko",
  instagramReels: [
    {
      title: "Sunday Sunrise Highway Run",
      url: "https://www.instagram.com/reels/DWngKcOFkng/",
    },
    {
      title: "Sponsor Ride Highlights",
      url: "https://www.instagram.com/p/Dg4RG4_zVe2/",
    },
    {
      title: "Brotherhood Formation & Pitstop",
      url: "https://www.instagram.com/reels/DhMsEwiBaGn/",
    },
  ],

  // 2. Official Leadership WhatsApp Numbers (Include country code without '+')
  adminPhones: {
    anas: "919876543210", // Syed Anas (Founder & Group Leader)
    bharat: "919876543211", // Bharat Mandhiyani (Group Admin)
  },

  // 3. Sponsor & Brand Collaboration Contact Email
  sponsorEmail: "sponsors@velocitycrew.in",

  // 4. Welcome Kit / Badge Payment Settings
  // Modes:
  //   "optional" -> Rider chooses Free Standard Join OR Premium Welcome Kit (₹499)
  //   "required" -> Always show QR Payment & Screenshot Upload
  //   "disabled" -> Hide payment completely (100% Free Joining)
  defaultPaymentMode: "optional",
  // Set to false to hide QR code while collecting Welcome Kit payment internally after joining.
  // Flip to true later once your official club UPI / bank account is ready.
  showQrCode: false,
  upiId: "velocitycrew@upi",
  kitFeeAmount: 499,

  // 5. Admin Portal Login Credentials
  adminCredentials: {
    usernames: ["Leader25Anas", "admin25ai", "Bharat25Admin"],
    password: "Velocity1100++",
  },

  // 6. Google Sheets + Apps Script Web App URL
  // Paste your deployed Google Apps Script Web App URL below to enable
  // persistent cloud storage for Joiners, Rides, and Attendance Counts.
  // Leave blank ("") to run in local browser demo mode (localStorage).
  googleScriptUrl:
    "https://script.google.com/macros/s/AKfycbxqh3oO8bncP0eLmPJch4UZQP2lEt9_Dk608a3aHsgG4VG0N-r2D3VurBwYvOYJ6MQw/exec",
};
