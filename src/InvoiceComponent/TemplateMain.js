// src/utils/generateInvoicePDFContentWithLetterhead.js
export const generateInvoicePDFContentWithLetterhead = (data) => {
  const formatCurrency = (amount) => {
    return amount ? `${Number.parseFloat(amount).toFixed(2)}` : "0.00";
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Tax Invoice - ${data.invoiceDetails?.invoiceNumber || "Draft"}</title>

  <style>
    @page {
      size: A4;
      margin: 10mm 12mm 10mm 12mm; /* Balanced margins */
    }

    * {
      box-sizing: border-box;
    }

    body {
      font-family: 'Arial', sans-serif;
      margin: 0;
      padding: 0;
      font-size: 12px;
      line-height: 1.4;
      color: #000;
      background: #fff;
    }

    /* === LETTERHEAD HEADER === */
    .letterhead-header {
      display: flex;
      align-items: flex-start;
      padding: 12mm 15mm 8mm 15mm;
      background: white;
      border-bottom: 1px solid #ddd;
    }

    .logo-and-cin {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      margin-right: 15mm;
      flex-shrink: 0;
    }

    .logo-container {
      margin-bottom: 6mm;
    }

    .company-logo-placeholder {
      width: 100px;
      height: 50px;
      background: #ff5722;
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
      font-weight: bold;
      border-radius: 6px;
    }

    .cin-number {
      font-size: 10px;
      color: #444;
      font-weight: bold;
      margin-top: 2mm;
    }

    .company-details {
      flex: 1;
    }

    .company-name {
      font-size: 16px;
      font-weight: bold;
      color: #1565c0;
      margin: 0 0 4mm 0;
      letter-spacing: 1.1px;
      text-transform: uppercase;
    }

    .address-info {
      font-size: 12px;
      color: #333;
      line-height: 1.4;
    }

    .address-info p {
      margin: 1px 0;
    }

    /* === INVOICE CONTAINER === */
    .invoice-container {
      width: 100%;
      max-width: 780px;
      margin: 8mm auto 0 auto;
      border: 2px solid #000;
      background: white;
      position: relative;
      overflow: hidden;
    }

    .invoice-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 2px solid #000;
      background: #f8f9fa;
    }

    .invoice-title {
      font-size: 22px;
      font-weight: bold;
      margin: 0;
      color: #000;
    }

    .original-text {
      font-size: 13px;
      font-weight: bold;
      color: #d32f2f;
    }

    /* === GRID LAYOUT === */
    .invoice-content {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      border-bottom: 2px solid #000;
    }

    .left-section,
    .middle-section,
    .right-section {
      border-right: 2px solid #000;
      padding: 14px;
      min-height: 260px;
    }

    .right-section {
      border-right: none;
    }

    .field-row {
      margin-bottom: 10px;
    }

    .label {
      font-weight: bold;
      font-size: 11px;
      color: #333;
      display: block;
      margin-bottom: 3px;
    }

    .value {
      border-bottom: 1px solid #ccc;
      min-height: 20px;
      padding: 3px 0;
      font-size: 11.5px;
    }

    .address-line .value {
      min-height: 38px;
      white-space: pre-line;
    }

    .service-period {
      display: flex;
      justify-content: space-between;
      font-size: 11.5px;
    }

    .service-place {
      min-height: 20px;
      border-bottom: 1px solid #ccc;
      padding: 3px 0;
      font-size: 11.5px;
    }

    /* === CONTACT & REVERSE CHARGE === */
    .contact-header,
    .reverse-charge-header {
      font-weight: bold;
      text-align: center;
      font-size: 12px;
      margin-bottom: 8px;
    }

    .contact-name {
      text-align: center;
      font-weight: bold;
      font-size: 11.5px;
      margin-bottom: 8px;
    }

    .reverse-charge-value {
      font-size: 15px;
      font-weight: bold;
      text-align: center;
      color: #d32f2f;
    }

    /* === TABLE === */
    .items-table {
      border-bottom: 2px solid #000;
    }

    .items-table table {
      width: 100%;
      border-collapse: collapse;
      font-size: 11px;
    }

    .items-table th,
    .items-table td {
      border: 1px solid #000;
      padding: 7px 6px;
      text-align: center;
    }

    .items-table th {
      background: #f0f0f0;
      font-weight: bold;
      font-size: 10.5px;
    }

    .items-table td {
      font-size: 11px;
    }

    /* === TAX SECTION === */
    .tax-section {
      padding: 12px 16px;
      border-bottom: 2px solid #000;
    }

    .tax-section table {
      width: 100%;
      border-collapse: collapse;
    }

    .tax-label {
      text-align: left;
      font-weight: bold;
      width: 70%;
      font-size: 11.5px;
    }

    .colon {
      text-align: center;
      width: 5%;
      font-weight: bold;
    }

    .tax-amount {
      text-align: right;
      width: 25%;
      font-weight: bold;
      font-size: 11.5px;
    }

    .final-total-row {
      background-color: #e3f2fd !important;
      font-weight: bold;
    }

    .final-total-label {
      font-size: 13px;
      color: #1565c0;
    }

    .final-total-amount {
      font-size: 13px;
      color: #1565c0;
    }

    /* === BOTTOM SECTION === */
    .bottom-section {
      padding: 14px 16px;
    }

    .rupees-section {
      margin-bottom: 16px;
    }

    .total-amount {
      float: right;
      font-weight: bold;
      font-size: 13px;
      color: #1565c0;
    }

    .remarks-section {
      display: flex;
      border: 2px solid #000;
      min-height: 70px;
      margin-bottom: 16px;
    }

    .remarks-left,
    .remarks-right {
      flex: 1;
      padding: 10px;
    }

    .remarks-left {
      border-right: 2px solid #000;
    }

    .remarks-header,
    .company-header {
      font-weight: bold;
      margin-bottom: 8px;
      font-size: 11.5px;
    }

    .remarks-content,
    .company-content {
      font-size: 11px;
      min-height: 40px;
    }

    /* === SIGNATURE === */
    .signature-section table {
      width: 100%;
      border-collapse: collapse;
    }

    .signature-cell {
      border: 2px solid #000;
      padding: 12px;
      text-align: center;
      vertical-align: top;
      height: 80px;
    }

    .signature-label,
    .signature-label-small {
      font-weight: bold;
      margin-bottom: 8px;
      font-size: 11px;
    }

    .signature-space {
      min-height: 35px;
      border-bottom: 1px solid #ccc;
      margin-top: 5px;
    }

    /* === FOOTER === */
    .letterhead-footer {
      position: fixed;
      bottom: 0;
      left: 0;
      right: 0;
      background: #f8f9fa;
      padding: 8mm 15mm;
      font-size: 10.5px;
      color: #333;
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-top: 1px solid #ddd;
    }

    .footer-left,
    .footer-center,
    .footer-right {
      flex: 1;
    }

    .footer-center {
      text-align: center;
    }

    .footer-right {
      text-align: right;
    }

    .phone-info,
    .website-info,
    .email-info {
      display: flex;
      align-items: center;
      gap: 6mm;
    }

    .icon {
      font-size: 13px;
    }

    /* === PRINT OPTIMIZATION === */
    @media print {
      body, .invoice-container {
        -webkit-print-color-adjust: exact;
        print-color-adjust: exact;
      }
      .invoice-container {
        border: 2px solid #000 !important;
        margin: 5mm auto !important;
      }
    }
  </style>
</head>
<body>

  <!-- LETTERHEAD HEADER -->
  <div class="letterhead-header">
    <div class="logo-and-cin">
      <div class="logo-container">
        <div class="company-logo-placeholder">BIPL</div>
      </div>
      <div class="cin-number">CIN : U45309KA2019PTC127399</div>
    </div>
    <div class="company-details">
      <h1 class="company-name">BELLARY INFRASTRUCTURE PRIVATE LIMITED</h1>
      <div class="address-info">
        <p><strong>No. 122/B, Ashwini Nilaya, Sonthalinganna Colony,</strong></p>
        <p><strong>Near MBSL School, Gandhi Nagar, Bellary - 583 103.</strong></p>
      </div>
    </div>
  </div>

  <!-- INVOICE CONTAINER -->
  <div class="invoice-container">
    <!-- Header -->
    <div class="invoice-header">
      <h1 class="invoice-title">TAX INVOICE</h1>
      <div class="original-text">ORIGINAL FOR RECIPIENT</div>
    </div>

    <!-- Grid Content -->
    <div class="invoice-content">
      <!-- Left -->
      <div class="left-section">
        <div class="field-row">
          <span class="label">Name of the Service Provider</span>
          <div class="value">${data.vendorDetails?.companyName || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">ADDRESS</span>
          <div class="value address-line">${data.vendorDetails?.address || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">GST REGISTRATION NO</span>
          <div class="value">${data.vendorDetails?.gstNo || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">IT PAN No</span>
          <div class="value">${data.vendorDetails?.panNo || ""}</div>
        </div>
        <div class="field-row" style="margin-top: 16px;">
          <span class="label">NAME OF THE SERVICE RECEIVER</span>
          <div class="value">${data.customerDetails?.ledgerName || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">ADDRESS</span>
          <div class="value address-line">${data.customerDetails?.fullAddress || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">GST REGISTRATION NO</span>
          <div class="value">${data.customerDetails?.gstin || data.customerDetails?.gstIn || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">IT PAN No</span>
          <div class="value">${data.customerDetails?.pan || data.customerDetails?.panNo || ""}</div>
        </div>
      </div>

      <!-- Middle -->
      <div class="middle-section">
        <div class="contact-header">CONTACT DETAILS</div>
        <div class="contact-name">${data.vendorDetails?.contactPerson || ""}</div>
        <div class="field-row">
          <span class="label">MOBILE NO</span>
          <div class="value">${data.vendorDetails?.contactNumber || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">TELEPHONE NO.(RESI)</span>
          <div class="value">${data.vendorDetails?.residenceTelephone || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">TELEPHONE NO.(OFF)</span>
          <div class="value">${data.vendorDetails?.officeTelephone || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">E MAIL ID</span>
          <div class="value">${data.vendorDetails?.email || ""}</div>
        </div>
        <div class="reverse-charge-section" style="margin-top: 20px;">
          <div class="reverse-charge-header">Reverse Charge</div>
          <div class="reverse-charge-value">NO</div>
        </div>
      </div>

      <!-- Right -->
      <div class="right-section">
        <div class="field-row">
          <span class="label">Invoice No</span>
          <div class="value">${data.invoiceDetails?.invoiceNumber || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">Invoice Date</span>
          <div class="value">${data.invoiceDetails?.invoiceDate || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">RA Bill NO</span>
          <div class="value">${data.invoiceDetails?.raNo || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">SERVICE RENDERED PERIOD</span>
          <div class="service-period">
            <span>${data.invoiceDetails?.serviceFromDate || ""}</span>
            <span>to ${data.invoiceDetails?.serviceToDate || ""}</span>
          </div>
        </div>
        <div class="field-row" style="margin-top: 16px;">
          <span class="label">W.O No</span>
          <div class="value">${data.invoiceDetails?.workOrder || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">W.O Date</span>
          <div class="value">${data.workOrderDetails?.workOrderDate || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">Cost Centre</span>
          <div class="value">${data.workOrderDetails?.department || ""}</div>
        </div>
        <div class="field-row">
          <span class="label">PLACE OF SERVICE RENDERED</span>
          <div class="service-place">${data.invoiceDetails?.placeOfServiceRendered || ""}</div>
        </div>
      </div>
    </div>

    <!-- Items Table -->
    <div class="items-table">
      <table>
        <thead>
          <tr>
            <th>SL NO.</th>
            <th>DESCRIPTION OF SUPPLY</th>
            <th>UOM</th>
            <th>Qty</th>
            <th>Rate/ Rs.</th>
            <th>AMOUNT</th>
          </tr>
        </thead>
        <tbody>
          ${data.tableData && data.tableData.length > 0
            ? data.tableData.map((item, i) => `
              <tr>
                <td>${item.serNo || (i + 1)}</td>
                <td style="text-align: left; padding-left: 8px;">
                  ${item.serviceCode ? `(${item.serviceCode}) ` : ""}${item.serviceDesc || ""}
                </td>
                <td>${item.uom || ""}</td>
                <td>${item.qty || ""}</td>
                <td>${formatCurrency(item.unitPrice)}</td>
                <td>${formatCurrency(item.totalPrice)}</td>
              </tr>
            `).join("")
            : Array(4).fill().map(() => `
              <tr><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td><td>&nbsp;</td></tr>
            `).join("")
          }
        </tbody>
      </table>
    </div>

    <!-- Tax Section -->
    <div class="tax-section">
      <table>
        <tbody>
          <tr>
            <td class="tax-label">TOTAL AMOUNT BEFORE TAX</td>
            <td class="colon">:</td>
            <td class="tax-amount">${formatCurrency(data.totals?.subtotal || 0)}</td>
          </tr>
          <tr>
            <td class="tax-label">CGST @ 9 %</td>
            <td class="colon">:</td>
            <td class="tax-amount">${formatCurrency(data.totals?.cgst || 0)}</td>
          </tr>
          <tr>
            <td class="tax-label">SGST @ 9 %</td>
            <td class="colon">:</td>
            <td class="tax-amount">${formatCurrency(data.totals?.sgst || 0)}</td>
          </tr>
          <tr>
            <td class="tax-label">IGST</td>
            <td class="colon">:</td>
            <td class="tax-amount">-</td>
          </tr>
          <tr>
            <td class="tax-label">TAX AMOUNT GST</td>
            <td class="colon">:</td>
            <td class="tax-amount">${formatCurrency(data.totals?.totalTax || 0)}</td>
          </tr>
          <tr class="final-total-row">
            <td class="final-total-label">TOTAL AMOUNT AFTER TAX</td>
            <td class="colon">:</td>
            <td class="final-total-amount">${formatCurrency(data.totals?.grandTotal || 0)}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Bottom -->
    <div class="bottom-section">
      <div class="rupees-section">
        <div class="field-row">
          <span class="label">Rupees in words</span>
          <div class="value">${data.amountInWords || ""}</div>
        </div>
        <div style="clear: both; margin-top: 8px;">
          <span class="total-amount">₹${formatCurrency(data.totals?.grandTotal || 0)}</span>
        </div>
      </div>

      <div class="remarks-section">
        <div class="remarks-left">
          <div class="remarks-header">Remarks</div>
          <div class="remarks-content">${data.remarks || ""}</div>
        </div>
        <div class="remarks-right">
          <div class="company-header">For Bellary InfoTech Solutions</div>
          <div class="company-content"></div>
        </div>
      </div>

      <div class="signature-section">
        <table>
          <tbody>
            <tr>
              <td class="signature-cell">
                <div class="signature-label-small">Prepared by</div>
                <div class="signature-space">${data.preparedBy || ""}</div>
              </td>
              <td class="signature-cell">
                <div class="signature-label-small">Checked by</div>
                <div class="signature-space">${data.checkedBy || ""}</div>
              </td>
              <td class="signature-cell">
                <div class="signature-label">Signature of Authorised Agent</div>
                <div class="signature-space"></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="letterhead-footer">
    <div class="footer-left">
      <div class="phone-info">
        <span class="icon">Phone</span>
        <div>
          <p><strong>+91 90352 99266</strong></p>
          <p><strong>+91 90085 43794</strong></p>
        </div>
      </div>
    </div>
    <div class="footer-center">
      <div class="website-info">
        <span class="icon">Web</span>
        <p><strong>www.bellaryinfrastructure.com</strong></p>
      </div>
    </div>
    <div class="footer-right">
      <div class="email-info">
        <span class="icon">Email</span>
        <div>
          <p><strong>info@bellaryinfrastructure.com</strong></p>
          <p><strong>srinivas@bellaryinfrastructure.com</strong></p>
        </div>
      </div>
    </div>
  </div>

  <script>
    window.onload = () => setTimeout(() => window.print(), 600);
  </script>
</body>
</html>`;
};