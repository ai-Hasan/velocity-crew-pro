/**
 * ============================================================================
 * VELOCITY CREW - GOOGLE SHEETS & LOCALSTORAGE API LAYER
 * ============================================================================
 * Handles all data persistence:
 * 1. When CLUB_CONFIG.googleScriptUrl is set, syncs Joiners, Inquiries, Rides,
 *    and Attendance Counts (+1 / -1) directly with Google Sheets via fetch().
 * 2. When blank, falls back cleanly to browser localStorage so the site
 *    works 100% offline/locally without errors.
 */

const CrewAPI = {
  /**
   * Check if Google Sheets Apps Script backend is configured
   */
  isCloudEnabled() {
    return Boolean(
      CLUB_CONFIG.googleScriptUrl &&
      CLUB_CONFIG.googleScriptUrl.trim().startsWith("https://"),
    );
  },

  /**
   * Get Rides (LocalStorage first for instant UI, plus optional Google Sheet sync)
   */
  getLocalRides() {
    try {
      const stored = localStorage.getItem("vc_rides_v2");
      return stored
        ? JSON.parse(stored)
        : JSON.parse(JSON.stringify(DEFAULT_RIDES));
    } catch (e) {
      return JSON.parse(JSON.stringify(DEFAULT_RIDES));
    }
  },

  saveLocalRides(rides) {
    try {
      localStorage.setItem("vc_rides_v2", JSON.stringify(rides));
    } catch (e) {}
  },

  /**
   * Fetch rides from Google Sheets if configured
   */
  async syncRidesFromCloud() {
    if (!this.isCloudEnabled()) return this.getLocalRides();
    try {
      const res = await fetch(`${CLUB_CONFIG.googleScriptUrl}?action=getRides`);
      const data = await res.json();
      if (data && Array.isArray(data.rides) && data.rides.length > 0) {
        this.saveLocalRides(data.rides);
        return data.rides;
      }
    } catch (err) {
      console.warn("Cloud sync fallback to local rides:", err);
    }
    return this.getLocalRides();
  },

  /**
   * Save a new ride (Admin) to LocalStorage + Google Sheets
   */
  async addRide(newRide) {
    const rides = this.getLocalRides();
    rides.unshift(newRide);
    this.saveLocalRides(rides);

    if (this.isCloudEnabled()) {
      try {
        await fetch(CLUB_CONFIG.googleScriptUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "addRide", ride: newRide }),
        });
      } catch (err) {
        console.warn("Failed to sync ride to Google Sheet:", err);
      }
    }
    return rides;
  },

  /**
   * Delete a ride (Admin)
   */
  async deleteRide(index) {
    const rides = this.getLocalRides();
    const removed = rides.splice(index, 1)[0];
    this.saveLocalRides(rides);

    if (this.isCloudEnabled() && removed) {
      try {
        await fetch(CLUB_CONFIG.googleScriptUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "deleteRide", rideId: removed.id }),
        });
      } catch (err) {
        console.warn("Failed to delete ride from Google Sheet:", err);
      }
    }
    return rides;
  },

  /**
   * Check whether current rider has already confirmed attendance for a ride
   */
  hasConfirmedRide(rideId) {
    try {
      const confirmed = JSON.parse(
        localStorage.getItem("vc_confirmed_rsvps") || "[]",
      );
      return confirmed.includes(rideId);
    } catch (e) {
      return false;
    }
  },

  /**
   * Toggle attendance on website (+1 on confirm, -1 on cancel) and sync to Google Sheets
   */
  async confirmRideOnSite(rideId) {
    const alreadyConfirmed = this.hasConfirmedRide(rideId);
    const rides = this.getLocalRides();
    const target = rides.find((r) => r.id === rideId);

    if (target) {
      let confirmed = [];
      try {
        confirmed = JSON.parse(
          localStorage.getItem("vc_confirmed_rsvps") || "[]",
        );
      } catch (e) {}

      const delta = alreadyConfirmed ? -1 : 1;
      const actionType = alreadyConfirmed ? "Cancelled (-1)" : "Confirmed (+1)";

      if (alreadyConfirmed) {
        // Unselect / Cancel attendance
        target.confirmedCount = Math.max(
          0,
          (Number(target.confirmedCount) || 0) - 1,
        );
        confirmed = confirmed.filter((id) => id !== rideId);
      } else {
        // Confirm attendance
        target.confirmedCount = (Number(target.confirmedCount) || 0) + 1;
        confirmed.push(rideId);
      }

      this.saveLocalRides(rides);
      try {
        localStorage.setItem("vc_confirmed_rsvps", JSON.stringify(confirmed));
      } catch (e) {}

      if (this.isCloudEnabled()) {
        // Fire-and-forget background sync so the UI updates in 0ms
        fetch(CLUB_CONFIG.googleScriptUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "confirmRide",
            rideId: target.id,
            rideTitle: target.title,
            rideCategory: target.category || "Sunday Ride",
            rideDate: target.date || "",
            rideDistance: target.distance || "",
            rideStaging: target.staging || "",
            rideCaptain: target.captain || "",
            rideRoute: target.route || "",
            delta: delta,
            actionType: actionType,
            newCount: target.confirmedCount,
          }),
        }).catch((err) => console.warn("Cloud RSVP sync skipped:", err));
      }
    }
    return { isNowConfirmed: !alreadyConfirmed, rides, updatedRide: target };
  },

  /**
   * Save 1st Time Joiner Screening submission to Google Sheets + Local Log
   */
  async saveJoinerSubmission(joinerData) {
    try {
      const logs = JSON.parse(localStorage.getItem("vc_joiner_logs") || "[]");
      logs.unshift(joinerData);
      localStorage.setItem("vc_joiner_logs", JSON.stringify(logs));
    } catch (e) {}

    if (this.isCloudEnabled()) {
      try {
        await fetch(CLUB_CONFIG.googleScriptUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "addJoiner", joiner: joinerData }),
        });
      } catch (err) {
        console.warn("Google Sheet joiner log error:", err);
      }
    }
  },

  /**
   * Save Official Inquiry or Direct Admin Message to Google Sheets + Local Log
   */
  async saveInquiry(inquiryData) {
    try {
      const logs = JSON.parse(localStorage.getItem("vc_inquiry_logs") || "[]");
      logs.unshift(inquiryData);
      localStorage.setItem("vc_inquiry_logs", JSON.stringify(logs));
    } catch (e) {}

    if (this.isCloudEnabled()) {
      try {
        await fetch(CLUB_CONFIG.googleScriptUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "addInquiry", inquiry: inquiryData }),
        });
      } catch (err) {
        console.warn("Google Sheet inquiry log error:", err);
      }
    }
  },

  /**
   * Payment Mode Override (Editable by Admin in real-time)
   */
  getPaymentMode() {
    try {
      return (
        localStorage.getItem("vc_payment_mode") ||
        CLUB_CONFIG.defaultPaymentMode
      );
    } catch (e) {
      return CLUB_CONFIG.defaultPaymentMode;
    }
  },

  setPaymentMode(mode) {
    try {
      localStorage.setItem("vc_payment_mode", mode);
    } catch (e) {}
  },
};
