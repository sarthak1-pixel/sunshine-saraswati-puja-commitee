/**
 * ============================================================================
 * SUNSHINE ENCLAVE SARASWATI PUJA COMMITTEE - DAAN RECEIPT & AUTO-EMAIL DISPATCH
 * ============================================================================
 * 
 * 1-MINUTE UPDATE INSTRUCTIONS:
 * 1. Open your Google Sheet ("Saraswati Puja 2027 Daan Records").
 * 2. In Google Sheets menu, click "Extensions" > "Apps Script".
 * 3. Select all existing code (Ctrl + A), delete it, and paste this entire code.
 * 4. Click the blue "Deploy" button (top right) > "Manage deployments".
 * 5. Click the Edit (pencil) icon next to your Active Web App deployment.
 * 6. Under "Version", choose "New version".
 * 7. Click "Deploy". (Authorize access if prompted by Google).
 * 
 * Done! Devotees will now receive their official Royal Heritage e-Receipt 
 * directly in their Email Inbox automatically upon payment!
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000); // Wait up to 10 seconds for concurrent writes

  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getActiveSheet();

    // 1. Auto-create Header Row if empty sheet
    if (sheet.getLastRow() === 0) {
      var headers = [
        "Timestamp",
        "Receipt No",
        "Devotee Name",
        "Contact / Mobile",
        "Email Address",
        "House Address & Colony",
        "Amount (₹)",
        "Amount in Words",
        "Sewa Cause",
        "Payment Ref / UTR",
        "Status"
      ];
      sheet.appendRow(headers);

      // Style header row with Royal Maroon & Gold
      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground("#7A0A10");
      headerRange.setFontColor("#FFFFFF");
      headerRange.setFontWeight("bold");
      headerRange.setFontFamily("Georgia");
      headerRange.setHorizontalAlignment("center");
      sheet.setFrozenRows(1);
    } else {
      // Backward Compatibility: ensure "Email Address" column exists in Row 1
      var currentHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
      if (currentHeaders.indexOf("Email Address") === -1) {
        // Insert after Column 4 (Contact / Mobile)
        sheet.insertColumnAfter(4);
        sheet.getRange(1, 5).setValue("Email Address")
          .setBackground("#7A0A10")
          .setFontColor("#FFFFFF")
          .setFontWeight("bold")
          .setFontFamily("Georgia")
          .setHorizontalAlignment("center");
      }
    }

    // 2. Parse incoming JSON data
    var rawData = e.postData ? e.postData.contents : "{}";
    var data = JSON.parse(rawData);

    var timestamp = data.timestamp || Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy HH:mm:ss");
    var receiptNo = data.receiptNo || "SESPC-" + new Date().getFullYear() + "-D" + Math.floor(1000 + Math.random() * 9000);
    var devoteeName = data.name || "Anonymous Devotee";
    var phone = data.phone || "Not Provided";
    var email = (data.email || "").trim();
    var address = data.address || "Dimna, Jamshedpur";
    var amount = Number(data.amount) || 0;
    var amountWords = data.amountWords || "";
    var sewa = data.sewa || "General Puja Sewa";
    var utr = data.utr || "VERIFIED UPI";
    var status = data.status || "Success";

    // 3. Append donation row into Google Sheet
    sheet.appendRow([
      timestamp,
      receiptNo,
      devoteeName,
      phone,
      email || "Not Provided",
      address,
      amount,
      amountWords,
      sewa,
      utr,
      status
    ]);

    // Align newly appended row & format currency (Column 7: Amount)
    var lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 7).setNumberFormat("₹#,##0");

    // 4. Send Official e-Receipt to Devotee's Email Inbox
    var emailSent = false;
    var emailError = "";
    if (email && email.indexOf("@") !== -1 && email.indexOf(".") !== -1) {
      try {
        sendReceiptEmail({
          receiptNo: receiptNo,
          devoteeName: devoteeName,
          email: email,
          phone: phone,
          address: address,
          amount: amount,
          amountWords: amountWords,
          sewa: sewa,
          timestamp: timestamp,
          utr: utr
        });
        emailSent = true;
      } catch (mailErr) {
        emailError = mailErr.toString();
        Logger.log("Email dispatch notice: " + mailErr.toString());
      }
    }

    return ContentService
      .createTextOutput(JSON.stringify({ 
        result: "success", 
        receiptNo: receiptNo, 
        row: lastRow,
        emailSent: emailSent,
        emailError: emailError || null
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ result: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);

  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput("🌸 Sunshine Enclave Saraswati Puja Committee - Daan Logging & Email Webhook is Active!")
    .setMimeType(ContentService.MimeType.TEXT);
}

/**
 * Dispatches a sacred Royal Maroon & Temple Gold e-Receipt email to the devotee
 */
function sendReceiptEmail(data) {
  var subject = "🌸 Official Daan Receipt [" + data.receiptNo + "] - Sunshine Enclave Saraswati Puja Committee";
  
  var htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Official Daan Receipt</title>
</head>
<body style="margin: 0; padding: 24px 12px; background-color: #F8F5EE; font-family: 'Georgia', serif, -apple-system, sans-serif; color: #2C1810;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 620px; margin: 0 auto; background-color: #FFFDF9; border: 3px solid #D4AF37; border-radius: 12px; box-shadow: 0 10px 30px rgba(122,10,16,0.18); overflow: hidden;">
    
    <!-- Header Banner -->
    <tr>
      <td style="background: linear-gradient(135deg, #7A0A10 0%, #4A050A 100%); padding: 28px 20px 22px; text-align: center; border-bottom: 3px solid #D4AF37;">
        <div style="font-size: 26px; line-height: 1; margin-bottom: 6px;">🌸 🪷 🌸</div>
        <div style="font-size: 11px; letter-spacing: 2px; color: #FCEFD2; text-transform: uppercase; margin-bottom: 4px;">।। श्री श्री सरस्वत्यै नमः ।।</div>
        <h1 style="color: #FFDF79; margin: 0 0 6px; font-size: 21px; font-weight: bold; letter-spacing: 1px; text-transform: uppercase;">
          Sunshine Enclave Saraswati Puja Committee
        </h1>
        <p style="color: #FCEFD2; margin: 0; font-size: 12px; font-family: sans-serif;">
          Dimna, Mango, Jamshedpur – 831018 • Estd. 2011 • Reg. Community Festival
        </p>
        <div style="display: inline-block; margin-top: 12px; background: rgba(212,175,55,0.25); border: 1px solid #D4AF37; border-radius: 20px; padding: 5px 18px; color: #FFFDF9; font-size: 11px; font-family: sans-serif; font-weight: bold; letter-spacing: 1px;">
          OFFICIAL DIGITAL DAAN RECEIPT • दान रसीद
        </div>
      </td>
    </tr>

    <!-- Sanskrit Shloka -->
    <tr>
      <td style="background-color: #FAF4E8; padding: 14px 20px; text-align: center; border-bottom: 1px dashed #D4AF37;">
        <p style="margin: 0; font-size: 13px; font-style: italic; color: #7A0A10; line-height: 1.6;">
          "या कुन्देन्दुतुषारहारधवला या शुभ्रवस्त्रावृता ।<br>
          सा मां पातु सरस्वती भगवती निःशेषजाड्यापहा ॥"
        </p>
      </td>
    </tr>

    <!-- Receipt Details Table -->
    <tr>
      <td style="padding: 24px 22px;">
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 18px; border-bottom: 1px solid #EAD8B1; padding-bottom: 12px;">
          <tr>
            <td style="font-size: 13px; color: #5C4033; font-family: sans-serif;">
              <strong>Receipt No:</strong> <span style="color: #7A0A10; font-weight: bold; font-family: monospace; font-size: 14px;">${data.receiptNo}</span>
            </td>
            <td align="right" style="font-size: 13px; color: #5C4033; font-family: sans-serif;">
              <strong>Date:</strong> ${data.timestamp}
            </td>
          </tr>
        </table>

        <!-- Devotee & Contribution Details -->
        <table width="100%" border="0" cellspacing="0" cellpadding="8" style="background-color: #FFFBF2; border: 1px solid #F1E2C3; border-radius: 8px; margin-bottom: 20px; font-family: sans-serif; font-size: 14px;">
          <tr>
            <td width="35%" style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>Devotee / Contributor:</strong></td>
            <td style="color: #2C1810; font-weight: bold; font-size: 15px; border-bottom: 1px solid #F1E2C3;">${data.devoteeName}</td>
          </tr>
          <tr>
            <td style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>Contact / WhatsApp:</strong></td>
            <td style="color: #2C1810; border-bottom: 1px solid #F1E2C3;">${data.phone}</td>
          </tr>
          <tr>
            <td style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>House / Flat Address:</strong></td>
            <td style="color: #2C1810; border-bottom: 1px solid #F1E2C3;">${data.address}</td>
          </tr>
          <tr>
            <td style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>Dedicated Sewa Cause:</strong></td>
            <td style="color: #7A0A10; font-weight: bold; border-bottom: 1px solid #F1E2C3;">${data.sewa}</td>
          </tr>
          <tr>
            <td style="color: #6C584C;"><strong>Payment Mode:</strong></td>
            <td style="color: #047857; font-weight: bold;">Verified Live UPI (${data.utr})</td>
          </tr>
        </table>

        <!-- Highlighted Amount Card -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 22px; background: linear-gradient(135deg, #FFF6DD 0%, #FEEEC4 100%); border: 2px dashed #D4AF37; border-radius: 8px; text-align: center; padding: 18px 12px;">
          <tr>
            <td>
              <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; color: #7A0A10; font-weight: bold; margin-bottom: 4px; font-family: sans-serif;">
                Total Sacred Contribution (दान राशि)
              </div>
              <div style="font-size: 32px; font-weight: bold; color: #7A0A10; font-family: 'Georgia', serif; line-height: 1.2;">
                ₹${Number(data.amount).toLocaleString('en-IN')}/-
              </div>
              <div style="font-size: 13px; color: #5C4033; font-style: italic; margin-top: 4px;">
                "${data.amountWords}"
              </div>
            </td>
          </tr>
        </table>

        <!-- Sacred Blessings & Gratitude -->
        <div style="background-color: #FAF4E8; border-left: 4px solid #7A0A10; padding: 12px 16px; margin-bottom: 22px; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #4A2E18;">
            🙏 <strong>Heartfelt Gratitude:</strong> The committee extends sincere thanks for your generous offering towards Maa Saraswati Puja Mahotsav 2027. May Goddess Saraswati bestow supreme wisdom, good health, peace, and eternal prosperity upon you and your entire family.
          </p>
        </div>

        <!-- Official Signatures & Seal -->
        <table width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-top: 15px; padding-top: 15px; border-top: 1px dashed #D4AF37;">
          <tr>
            <td align="left" width="50%" style="font-size: 12px; color: #5C4033; font-family: sans-serif; line-height: 1.4;">
              <strong style="color: #7A0A10;">Official Digital Verification Seal</strong><br>
              <span style="color: #047857; font-weight: bold;">✓ Committee Authenticated</span><br>
              <span style="font-size: 10px; color: #777;">Auto-Generated Sacred e-Receipt</span>
            </td>
            <td align="right" width="50%" style="font-size: 12px; color: #5C4033; font-family: sans-serif; line-height: 1.4;">
              <strong style="color: #2C1810;">President / General Secretary</strong><br>
              <span>Sunshine Enclave Puja Committee</span><br>
              <span style="font-size: 10px; color: #777;">Dimna, Mango, Jamshedpur</span>
            </td>
          </tr>
        </table>

      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="background-color: #7A0A10; color: #FCEFD2; padding: 16px 20px; text-align: center; font-size: 11px; font-family: sans-serif; line-height: 1.6;">
        <strong>Sunshine Enclave Saraswati Puja Committee</strong><br>
        Dimna, Mango, Jamshedpur – 831018 • Estd. 2011<br>
        WhatsApp Coordinator Helpline: <strong>+91 91556 16008</strong><br>
        <span style="font-size: 10px; opacity: 0.85;">This is an official computer-generated digital receipt for community festival records.</span>
      </td>
    </tr>

  </table>
</body>
</html>
`;

  MailApp.sendEmail({
    to: data.email,
    subject: subject,
    htmlBody: htmlBody,
    name: "Sunshine Enclave Saraswati Puja Committee"
  });
}

/**
 * ============================================================================
 * ONE-CLICK AUTHORIZATION & INBOX TEST FUNCTION
 * ============================================================================
 * Instructions:
 * 1. In the Apps Script toolbar at the top, select "testEmailAndAuthorize"
 * 2. Click "Run (▶)"
 * 3. A popup will say "Authorization required" -> Click "Review permissions"
 * 4. Choose your Google account -> Click "Advanced" -> "Go to Untitled project (unsafe)" -> "Allow"
 * 5. Check your Gmail inbox - a beautiful test e-Receipt will arrive immediately!
 */
function testEmailAndAuthorize() {
  var myEmail = Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail();
  sendReceiptEmail({
    receiptNo: "SESPC-2027-TEST-AUTH",
    devoteeName: "Shri Test Devotee",
    email: myEmail,
    phone: "+91 91556 16008",
    address: "Flat 302, Sunshine Enclave, Dimna, Jamshedpur",
    amount: 501,
    amountWords: "Rupees Five Hundred and One Only",
    sewa: "Community Khichdi Mahaprasad & Bhog",
    timestamp: Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy HH:mm:ss"),
    utr: "LIVE-TEST-AUTH"
  });
  Logger.log("🌸 Test e-Receipt email successfully sent to: " + myEmail);
}
