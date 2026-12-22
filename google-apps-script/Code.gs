/**
 * ============================================================================
 * VELOCITY CREW - GOOGLE APPS SCRIPT BACKEND (Code.gs)
 * ============================================================================
 * Paste this entire file into Extensions > Apps Script inside your Google Sheet.
 * After pasting, click:
 *   Deploy > Manage deployments > Edit (pencil icon)
 *   > Version: New version > Who has access: Anyone > Deploy.
 *
 * Automatically creates 4 tabs:
 *   1. "Joiners"   -> 1st Time Joiner Screening applications & payment intent
 *   2. "Inquiries" -> Official Inquiries & Direct Admin Messages (Syed Anas / Bharat)
 *   3. "Rides"     -> Live ride roster with auto-updating Confirmed Count (+1 / -1)
 *   4. "RSVPs"     -> Full audit log of every Confirm (+1) & Cancel (-1) click
 */

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = {
    Joiners: [
      "Timestamp",
      "Full Name",
      "City",
      "Profession",
      "Bike Model",
      "Valid DL",
      "Mobile",
      "Instagram",
      "Source",
      "Participation",
      "Membership / Payment Intent",
    ],
    Inquiries: [
      "Timestamp",
      "Type",
      "Recipient",
      "Name",
      "Phone",
      "Bike / Subject",
      "Message",
    ],
    Rides: [
      "Ride ID",
      "Created At",
      "Title",
      "Category",
      "Date & Time",
      "Distance",
      "Staging",
      "Captain",
      "Route",
      "Confirmed Count",
    ],
    RSVPs: ["Timestamp", "Ride ID", "Ride Title", "Action", "Current Total"],
  };

  Object.keys(sheets).forEach(function (name) {
    let sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
      sheet.appendRow(sheets[name]);
      sheet.getRange(1, 1, 1, sheets[name].length).setFontWeight("bold");
    }
  });
}

function doGet(e) {
  setupSheets();
  const action =
    e && e.parameter && e.parameter.action ? e.parameter.action : "ping";
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  if (action === "getRides") {
    const sheet = ss.getSheetByName("Rides");
    const rows = sheet.getDataRange().getValues();
    const rides = [];
    for (let i = 1; i < rows.length; i++) {
      if (!rows[i][0]) continue;
      rides.push({
        id: rows[i][0],
        title: rows[i][2],
        category: rows[i][3],
        date: rows[i][4],
        distance: rows[i][5],
        speed: "Controlled Cruising",
        staging: rows[i][6],
        captain: rows[i][7],
        route: rows[i][8],
        confirmedCount: Number(rows[i][9]) || 0,
      });
    }
    return ContentService.createTextOutput(
      JSON.stringify({ status: "ok", rides: rides.reverse() }),
    ).setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService.createTextOutput(
    JSON.stringify({
      status: "ok",
      message: "Velocity Crew Sheet API is live",
      tabs: ["Joiners", "Inquiries", "Rides", "RSVPs"],
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    setupSheets();
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // Parse payload reliably whether sent as raw JSON text or form parameter
    const raw =
      (e && e.postData && e.postData.contents) ||
      (e && e.parameter && e.parameter.payload) ||
      "{}";
    const payload = JSON.parse(raw);
    const now = new Date();

    // 1. Log 1st Time Joiner Screening Application
    if (payload.action === "addJoiner" && payload.joiner) {
      const j = payload.joiner;
      ss.getSheetByName("Joiners").appendRow([
        now,
        j.name || "",
        j.city || "",
        j.profession || "",
        j.bike || "",
        j.license || "",
        j.mobile || "",
        j.instagram || "",
        j.source || "",
        j.interest || "",
        j.membershipTier || "Standard Membership (Free)",
      ]);
    }

    // 2. Log Official Inquiry or Direct Message to Admin (Syed Anas / Bharat)
    if (payload.action === "addInquiry" && payload.inquiry) {
      const inq = payload.inquiry;
      ss.getSheetByName("Inquiries").appendRow([
        now,
        inq.type || "Official Inquiry",
        inq.recipient || "Velocity Crew Admins",
        inq.name || "",
        inq.phone || "",
        inq.subjectOrBike || "",
        inq.message || "",
      ]);
    }

    // 3. Publish New Ride from Admin Portal
    if (payload.action === "addRide" && payload.ride) {
      const r = payload.ride;
      ss.getSheetByName("Rides").appendRow([
        r.id,
        now,
        r.title,
        r.category,
        r.date,
        r.distance,
        r.staging,
        r.captain,
        r.route,
        Number(r.confirmedCount) || 0,
      ]);
    }

    // 4. Confirm (+1) OR Cancel (-1) Ride Attendance
    if (payload.action === "confirmRide" && payload.rideId) {
      const ridesSheet = ss.getSheetByName("Rides");
      const data = ridesSheet.getDataRange().getValues();
      const delta = typeof payload.delta === "number" ? payload.delta : 0;
      let updatedCount = Math.max(0, Number(payload.newCount) || 0);
      let found = false;

      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]) === String(payload.rideId)) {
          const currentCount = Number(data[i][9]) || 0;
          updatedCount =
            delta !== 0
              ? Math.max(0, currentCount + delta)
              : Math.max(0, Number(payload.newCount) || 0);
          ridesSheet.getRange(i + 1, 10).setValue(updatedCount);
          found = true;
          break;
        }
      }

      if (!found) {
        ridesSheet.appendRow([
          payload.rideId,
          now,
          payload.rideTitle || "Club Ride",
          payload.rideCategory || "Sunday Ride",
          payload.rideDate || "",
          payload.rideDistance || "",
          payload.rideStaging || "",
          payload.rideCaptain || "",
          payload.rideRoute || "",
          updatedCount,
        ]);
      }

      const actionLabel =
        payload.actionType || (delta < 0 ? "Cancelled (-1)" : "Confirmed (+1)");
      ss.getSheetByName("RSVPs").appendRow([
        now,
        payload.rideId,
        payload.rideTitle || "",
        actionLabel,
        updatedCount,
      ]);
    }

    // 5. Delete Ride from Admin Portal
    if (payload.action === "deleteRide" && payload.rideId) {
      const ridesSheet = ss.getSheetByName("Rides");
      const data = ridesSheet.getDataRange().getValues();
      for (let i = 1; i < data.length; i++) {
        if (String(data[i][0]) === String(payload.rideId)) {
          ridesSheet.deleteRow(i + 1);
          break;
        }
      }
    }

    return ContentService.createTextOutput(
      JSON.stringify({ status: "success", action: payload.action || "none" }),
    ).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ status: "error", message: String(err) }),
    ).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}
