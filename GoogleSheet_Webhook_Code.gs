/**
 * ============================================================================
 * SUNSHINE ENCLAVE SARASWATI PUJA COMMITTEE - DAAN RECEIPT & AUTO-PDF DISPATCH
 * ============================================================================
 * 
 * 1-MINUTE UPDATE INSTRUCTIONS:
 * 1. Open your Google Sheet ("Saraswati Puja 2027 Daan Records").
 * 2. In Google Sheets menu, click "Extensions" > "Apps Script".
 * 3. Select all existing code (Ctrl + A), delete it, and paste this entire code.
 * 4. In the top toolbar, select "testEmailAndAuthorize" from the dropdown.
 * 5. Click "Run (▶)".
 *    - Google will prompt "Authorization required" -> Click "Review permissions"
 *    - Choose your Google account -> Click "Advanced" -> "Go to Untitled project (unsafe)" -> "Allow"
 * 6. Click the blue "Deploy" button (top right) > "Manage deployments".
 * 7. Click the Edit (pencil) icon next to your Active Web App deployment.
 * 8. Under "Version", choose "New version" and click "Deploy".
 * 
 * Done! Every devotee will now automatically receive their official
 * Heritage Parchment e-Receipt with an attached downloadable PDF in their Inbox!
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

      var headerRange = sheet.getRange(1, 1, 1, headers.length);
      headerRange.setBackground("#7A0A10");
      headerRange.setFontColor("#FFFFFF");
      headerRange.setFontWeight("bold");
      headerRange.setFontFamily("Georgia");
      headerRange.setHorizontalAlignment("center");
      sheet.setFrozenRows(1);
    } else {
      // Ensure "Email Address" column exists in Row 1
      var currentHeaders = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
      if (currentHeaders.indexOf("Email Address") === -1) {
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
    var utr = data.utr || "VERIFIED SEWA CONTRIBUTION";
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

    // 4. Send Official e-Receipt & PDF Attachment to Devotee's Email Inbox
    var emailSent = false;
    var emailError = "";
    if (email && email.indexOf("@") !== -1 && email.indexOf(".") !== -1) {
      try {
        sendReceiptEmailWithPdf({
          receiptNo: receiptNo,
          devoteeName: devoteeName,
          email: email,
          phone: phone,
          address: address,
          amount: amount,
          amountWords: amountWords,
          sewa: sewa,
          timestamp: timestamp,
          dateText: timestamp.split(" ")[0],
          utr: utr
        });
        emailSent = true;
      } catch (mailErr) {
        emailError = mailErr.toString();
        Logger.log("Email/PDF dispatch notice: " + mailErr.toString());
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
    .createTextOutput("🌸 Sunshine Enclave Saraswati Puja Committee - Daan Logging & PDF Dispatch Webhook is Active!")
    .setMimeType(ContentService.MimeType.TEXT);
}

/**
 * Helper to safely substitute data values into HTML templates
 */
function replacePlaceholders(html, data) {
  var formattedAmount = Number(data.amount || 0).toLocaleString('en-IN');
  var upperDevotee = (data.devoteeName || "Devotee").toUpperCase();
  var rawDevotee = data.devoteeName || "Devotee";

  return html
    .split('{{RECEIPT_NO}}').join(data.receiptNo || '')
    .split('{{DEVOTEE_NAME_UPPER}}').join(upperDevotee)
    .split('{{DEVOTEE_NAME}}').join(rawDevotee)
    .split('{{PHONE}}').join(data.phone || 'Not Provided')
    .split('{{EMAIL}}').join(data.email || '')
    .split('{{ADDRESS}}').join(data.address || 'Dimna, Jamshedpur')
    .split('{{AMOUNT}}').join(formattedAmount)
    .split('{{AMOUNT_WORDS}}').join(data.amountWords || '')
    .split('{{SEWA}}').join(data.sewa || 'General Puja Sewa')
    .split('{{UTR}}').join(data.utr || 'Verified UPI')
    .split('{{TIMESTAMP}}').join(data.timestamp || '')
    .split('{{DATE_TEXT}}').join(data.dateText || (data.timestamp ? data.timestamp.split(' ')[0] : ''));
}

/**
 * Builds the official Heritage Parchment PDF and dispatches it via email
 */
function sendReceiptEmailWithPdf(data) {
  var subject = "🌸 Official Daan Receipt [" + data.receiptNo + "] - Sunshine Enclave Saraswati Puja Committee";
  
  // 1. Generate Heritage Parchment PDF Blob (Landscape A4 matching official template)
  var rawPdfHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @page {
      size: A4 landscape;
      margin: 10mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact;
    }
    body {
      font-family: 'Georgia', 'Times New Roman', serif;
      background-color: #FFFDF8;
      margin: 0;
      padding: 0;
      color: #1F1515;
    }
    .cert-outer {
      border: 3.5px solid #D4AF37;
      padding: 6px;
      background: #FFFDF8;
      border-radius: 4px;
    }
    .cert-inner {
      border: 1.5px solid #7A0A10;
      padding: 16px 24px;
      position: relative;
    }
    .header-tbl {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 6px;
    }
    .logo-cell {
      width: 85px;
      text-align: center;
      vertical-align: middle;
    }
    .title-cell {
      text-align: center;
      vertical-align: middle;
    }
    .om-title {
      font-size: 13px;
      color: #7A0A10;
      font-weight: bold;
      letter-spacing: 1px;
      margin-bottom: 2px;
    }
    .org-title {
      font-size: 21px;
      color: #7A0A10;
      font-weight: bold;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      margin: 0 0 2px;
    }
    .org-sub {
      font-size: 10.5px;
      color: #5C4B4B;
      margin-bottom: 6px;
    }
    .pill-badge {
      display: inline-block;
      background: #7A0A10;
      color: #FFFFFF;
      font-size: 10px;
      font-weight: bold;
      letter-spacing: 1.5px;
      padding: 3px 18px;
      border-radius: 12px;
      text-transform: uppercase;
    }
    .meta-bar {
      width: 100%;
      background: #FDF9EE;
      border: 1px solid #EEDBB2;
      border-radius: 6px;
      padding: 6px 14px;
      margin: 8px 0 10px;
      border-collapse: collapse;
    }
    .meta-bar td {
      font-size: 11px;
      font-weight: bold;
      color: #7A0A10;
    }
    .praise-line {
      text-align: center;
      font-size: 11.5px;
      font-style: italic;
      color: #5C4B4B;
      margin: 6px 0 4px;
    }
    .donor-name-box {
      text-align: center;
      margin-bottom: 2px;
    }
    .donor-name {
      font-size: 23px;
      color: #7A0A10;
      font-weight: bold;
      letter-spacing: 2px;
      text-transform: uppercase;
      border-bottom: 2px solid #D4AF37;
      display: inline-block;
      padding-bottom: 2px;
    }
    .donor-address {
      text-align: center;
      font-size: 11px;
      color: #5C4B4B;
      margin-bottom: 10px;
    }
    .details-tbl {
      width: 100%;
      background: #FFFDF9;
      border: 1.5px solid #EEDBB2;
      border-radius: 6px;
      border-collapse: collapse;
      margin-bottom: 10px;
    }
    .details-tbl td {
      padding: 5px 12px;
      font-size: 12px;
      border-bottom: 1px solid #F4EAD3;
    }
    .details-tbl tr:last-child td {
      border-bottom: none;
    }
    .lbl {
      color: #5C4B4B;
      font-weight: bold;
      width: 30%;
    }
    .val {
      color: #1F1515;
    }
    .amt-num {
      font-size: 19px;
      font-weight: bold;
      color: #7A0A10;
    }
    .shloka-box {
      background: #FDF9EE;
      border: 1px dashed #D4AF37;
      border-radius: 6px;
      padding: 6px 12px;
      text-align: center;
      font-size: 11px;
      font-weight: bold;
      color: #7A0A10;
      margin-bottom: 12px;
    }
    .footer-tbl {
      width: 100%;
      border-collapse: collapse;
    }
    .seal-circle {
      display: inline-block;
      border: 2px dashed #7A0A10;
      border-radius: 50%;
      width: 70px;
      height: 70px;
      text-align: center;
      padding-top: 8px;
      box-sizing: border-box;
      color: #7A0A10;
      font-size: 8.5px;
      font-weight: bold;
      line-height: 1.25;
    }
    .sign-line {
      width: 170px;
      border-top: 1.5px solid #7A0A10;
      display: inline-block;
      margin-bottom: 3px;
    }
    .sign-title {
      font-size: 11.5px;
      font-weight: bold;
      color: #7A0A10;
    }
    .sign-sub {
      font-size: 9.5px;
      color: #5C4B4B;
      line-height: 1.3;
    }
  </style>
</head>
<body>
  <div class="cert-outer">
    <div class="cert-inner">
      <table class="header-tbl">
        <tr>
          <td class="logo-cell">
            <img src="https://sarthak1-pixel.github.io/sunshine-saraswati-puja-commitee/logo.png" width="70" height="70" style="border-radius: 50%; border: 2px solid #D4AF37;" />
          </td>
          <td class="title-cell">
            <div class="om-title">॥ श्री सरस्वत्यै नमः ॥</div>
            <div class="org-title">SUNSHINE ENCLAVE SARASWATI PUJA COMMITTEE</div>
            <div class="org-sub">Dimna, Mango, Jamshedpur, Jharkhand • Regd. Estd. 2011</div>
            <div><span class="pill-badge">दान व सहयोग पावती • DAAN E-RECEIPT</span></div>
          </td>
        </tr>
      </table>

      <table class="meta-bar">
        <tr>
          <td align="left">Receipt No: {{RECEIPT_NO}}</td>
          <td align="right">Issue Date: {{DATE_TEXT}}</td>
        </tr>
      </table>

      <div class="praise-line">This is to gratefully acknowledge with divine blessings of Maa Saraswati the sacred contribution received from:</div>
      <div class="donor-name-box">
        <div class="donor-name">SHRI / SMT. {{DEVOTEE_NAME_UPPER}}</div>
      </div>
      <div class="donor-address">Resident of {{ADDRESS}} • Contact: {{PHONE}}</div>

      <table class="details-tbl">
        <tr>
          <td class="lbl">Sum of Contribution:</td>
          <td class="val amt-num">₹{{AMOUNT}}/-</td>
        </tr>
        <tr>
          <td class="lbl">Amount in Words:</td>
          <td class="val" style="font-style: italic;">{{AMOUNT_WORDS}}</td>
        </tr>
        <tr>
          <td class="lbl">Sacred Sewa Allocated:</td>
          <td class="val" style="font-weight: bold; color: #7A0A10;">{{SEWA}}</td>
        </tr>
        <tr>
          <td class="lbl">Payment Reference / UTR:</td>
          <td class="val" style="font-family: monospace; font-size: 11px;">{{UTR}}</td>
        </tr>
      </table>

      <div class="shloka-box">
        विद्या ददाति विनयं विनयाद् याति पात्रताम् | पात्रत्वाद्धनमाप्नोति धनाद्धर्मं ततः सुखम् ॥
      </div>

      <table class="footer-tbl">
        <tr>
          <td align="left" width="50%" valign="bottom">
            <div class="seal-circle">
              ॐ<br>OFFICIAL SEAL<br><strong>SESPC 2027</strong><br>★ VERIFIED ★
            </div>
          </td>
          <td align="right" width="50%" valign="bottom">
            <div class="sign-line"></div><br>
            <span class="sign-title">Authorized Signatory</span><br>
            <span class="sign-sub">President / General Secretary<br>Sunshine Enclave Puja Committee, Dimna</span>
          </td>
        </tr>
      </table>
    </div>
  </div>
</body>
</html>
`;

  var pdfHtml = replacePlaceholders(rawPdfHtml, data);
  var pdfBlob = Utilities.newBlob(pdfHtml, "text/html", "receipt.html")
                         .getAs("application/pdf")
                         .setName("Daan_Receipt_" + data.receiptNo + ".pdf");

  // 2. Email Body (Rich HTML email with PDF download note)
  var rawEmailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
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

    <!-- PDF Attachment Callout Banner -->
    <tr>
      <td style="background-color: #ECFDF5; border-bottom: 1px solid #A7F3D0; padding: 12px 20px; text-align: center; color: #065F46; font-size: 13px; font-family: sans-serif; font-weight: bold;">
        📎 Official Printable PDF Receipt is attached to this email ("Daan_Receipt_{{RECEIPT_NO}}.pdf")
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
              <strong>Receipt No:</strong> <span style="color: #7A0A10; font-weight: bold; font-family: monospace; font-size: 14px;">{{RECEIPT_NO}}</span>
            </td>
            <td align="right" style="font-size: 13px; color: #5C4033; font-family: sans-serif;">
              <strong>Date:</strong> {{TIMESTAMP}}
            </td>
          </tr>
        </table>

        <!-- Devotee & Contribution Details -->
        <table width="100%" border="0" cellspacing="0" cellpadding="8" style="background-color: #FFFBF2; border: 1px solid #F1E2C3; border-radius: 8px; margin-bottom: 20px; font-family: sans-serif; font-size: 14px;">
          <tr>
            <td width="35%" style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>Devotee / Contributor:</strong></td>
            <td style="color: #2C1810; font-weight: bold; font-size: 15px; border-bottom: 1px solid #F1E2C3;">{{DEVOTEE_NAME}}</td>
          </tr>
          <tr>
            <td style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>Contact / WhatsApp:</strong></td>
            <td style="color: #2C1810; border-bottom: 1px solid #F1E2C3;">{{PHONE}}</td>
          </tr>
          <tr>
            <td style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>House / Flat Address:</strong></td>
            <td style="color: #2C1810; border-bottom: 1px solid #F1E2C3;">{{ADDRESS}}</td>
          </tr>
          <tr>
            <td style="color: #6C584C; border-bottom: 1px solid #F1E2C3;"><strong>Dedicated Sewa Cause:</strong></td>
            <td style="color: #7A0A10; font-weight: bold; border-bottom: 1px solid #F1E2C3;">{{SEWA}}</td>
          </tr>
          <tr>
            <td style="color: #6C584C;"><strong>Payment Mode:</strong></td>
            <td style="color: #047857; font-weight: bold;">Verified Live UPI ({{UTR}})</td>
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
                ₹{{AMOUNT}}/-
              </div>
              <div style="font-size: 13px; color: #5C4033; font-style: italic; margin-top: 4px;">
                "{{AMOUNT_WORDS}}"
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

  var emailHtml = replacePlaceholders(rawEmailHtml, data);

  // 3. Dispatch Email with Attached PDF
  MailApp.sendEmail({
    to: data.email,
    subject: subject,
    htmlBody: emailHtml,
    name: "Sunshine Enclave Saraswati Puja Committee",
    attachments: [pdfBlob]
  });
}

/**
 * ONE-CLICK AUTHORIZATION & INBOX TEST FUNCTION
 * In Apps Script toolbar, select "testEmailAndAuthorize" and click "Run (▶)"!
 */
function testEmailAndAuthorize() {
  var myEmail = Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail();
  sendReceiptEmailWithPdf({
    receiptNo: "SESPC-2027-TEST-AUTH",
    devoteeName: "Shri Test Devotee",
    email: myEmail,
    phone: "+91 91556 16008",
    address: "Flat 302, Sunshine Enclave, Dimna, Jamshedpur",
    amount: 501,
    amountWords: "Rupees Five Hundred and One Only",
    sewa: "Community Khichdi Mahaprasad & Bhog",
    timestamp: Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy HH:mm:ss"),
    dateText: Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MMM-yyyy"),
    utr: "LIVE-TEST-AUTH"
  });
  Logger.log("🌸 Test e-Receipt with PDF successfully sent to: " + myEmail);
}
