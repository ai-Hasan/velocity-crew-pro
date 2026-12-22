# Velocity Crew Biker Community — Professional Web Portal

A modular, mobile-first, dark-themed motorcycle club web application built with **HTML5**, **Tailwind CSS**, and **Vanilla JavaScript**, featuring **Google Sheets + Apps Script** cloud persistence and **WhatsApp Click-to-Chat** workflows.

---

## Project Structure

```text
velocity-crew-pro/
├── index.html                  # Clean semantic HTML layout
├── css/
│   └── styles.css              # Custom dark scrollbar, carbon textures & transitions
├── js/
│   ├── config.js               # EDIT HERE: Club name, URL, WhatsApp, Email, Admin & Sheet URL
│   ├── data.js                 # Rides, History, 3-photo Gallery Albums & 3-photo Merch
│   ├── api.js                  # Google Sheets + LocalStorage sync layer
│   ├── audio.js                # Web Audio API 3-profile engine sound synthesizer
│   └── app.js                  # UI rendering, carousels, modals & event handlers
├── assets/
│   └── images/                 # Optimized club, leader & merchandise photos
└── google-apps-script/
    └── Code.gs                 # Ready-to-deploy Google Sheets backend script
```

---

## Quick Client Setup (3 Minutes)

### 1. Customize Club Details
Open `js/config.js` in VS Code and update:
- `clubName`, `shortName`, `websiteUrl`
- `adminPhones` (Founder & Admin WhatsApp numbers)
- `sponsorEmail` (Collaboration email displayed in the Sponsors section)
- `adminCredentials` (Admin username & password)
- `defaultPaymentMode` (`"optional"`, `"required"`, or `"disabled"`)

### 2. Connect Google Sheets Database (Free Forever)
1. Create a new **Google Sheet** in Google Drive.
2. Click **Extensions → Apps Script**.
3. Delete any sample code, paste the entire contents of `google-apps-script/Code.gs`, and click **Save**.
4. Click **Deploy → New deployment → Select type: Web app**.
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
5. Copy the **Web App URL** and paste it into `googleScriptUrl` inside `js/config.js`.
6. Every new joiner, ride posted by Admin, and website attendance confirmation will now automatically log with timestamps in your Google Sheet!

### 3. Deploy Live for Free
Push this folder to GitHub from VS Code and enable **GitHub Pages** (or connect to **Vercel** for private repositories).
