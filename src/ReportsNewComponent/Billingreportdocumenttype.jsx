const BillingReportDocument = ({
  getActiveFilters,
  billingData,
  billingTotals,
  getServiceDescriptionsByModule,
  getFabricationValuesForDesc,
  getFabricationRaNoForDesc,
  getErectionValuesForDesc,
  getErectionRaNoForDesc,
  getAlignmentValuesForDesc,
  getAlignmentRaNoForDesc,
  getPaintingValuesForDesc,
  getPaintingRaNoForDesc,
  displayValue,
}) => {
  const hideZero = (val) => {
    if (val === null || val === undefined || val === "") return "";
    const n = parseFloat(val);
    return isNaN(n) || n === 0 ? "" : val;
  };

  const { fabricationDescs, erectionDescs, alignmentDescs, paintingDescs } = getServiceDescriptionsByModule();

  const allServiceDescs = [...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs];

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Billing Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: white; color: #000; }
        .report-header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #0ea5e9; padding-bottom: 20px; }
        .report-title { font-size: 28px; font-weight: 800; color: #1f2937; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 2px; }
        .report-subtitle { font-size: 18px; color: #6b7280; margin: 0; font-weight: 600; }
        .project-info { margin-bottom: 30px; background: #f9fafb; padding: 20px; border-radius: 8px; border: 2px solid #e5e7eb; }
        .info-row { display: flex; margin-bottom: 12px; align-items: center; font-size: 14px; }
        .info-row:last-child { margin-bottom: 0; }
        .info-label { font-weight: 700; color: #1f2937; min-width: 180px; text-transform: uppercase; letter-spacing: 0.5px; font-size: 13px; }
        .info-value { color: #374151; font-weight: 600; flex: 1; }
        .table-container { overflow-x: auto; margin-bottom: 30px; border-radius: 8px; border: 2px solid #e5e7eb; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        table { width: 100%; border-collapse: collapse; min-width: 1600px; background: white; font-size: 12px; }
        th { background: linear-gradient(135deg, #1f2937, #111827); color: white; padding: 6px 3px; text-align: center; border: 1px solid #374151; font-weight: 600; font-size: 8px; text-transform: uppercase; letter-spacing: 0.3px; }
        .billing-subheader-row th { background: #f8fafc; color: #1e293b; font-size: 8px; }
        td { padding: 8px 4px; border: 1px solid #e5e7eb; font-size: 11px; text-align: center; white-space: nowrap; font-weight: 500; }
        .total-row { background: #f3f4f6; font-weight: bold; border-top: 3px solid #0ea5e9; }
        .total-row td { font-size: 12px; color: #0ea5e9; }
        .signature-section { text-align: center; margin-top: 50px; border-top: 3px solid #0ea5e9; padding-top: 30px; }
        .company-name { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 40px; text-transform: uppercase; letter-spacing: 1px; }
        .signature-line { margin: 40px auto 10px auto; border-bottom: 2px solid #1f2937; width: 200px; }
        .signature-text { font-size: 14px; color: #6b7280; font-style: italic; font-weight: 500; }
        @media print { body { margin: 0; } .table-container { box-shadow: none; } }
    </style>
</head>
<body>
    <div class="report-header">
        <h1 class="report-title">BILLING REPORT</h1>
        <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
    </div>
    <div class="project-info">
        ${getActiveFilters()
          .map(
            (filter) => `
            <div class="info-row">
                <span class="info-label">${filter.label}:</span>
                <span class="info-value">${filter.value}</span>
            </div>
          `
          )
          .join("")}
        <div class="info-row">
            <span class="info-label">Date:</span>
            <span class="info-value">${new Date().toISOString().split("T")[0]}</span>
        </div>
    </div>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th colSpan="4">DESCRIPTION</th>
                    ${allServiceDescs
                      .map((desc) => `<th colSpan="7">${desc.toUpperCase()}</th>`)
                      .join("")}
                </tr>
                <tr>
                    <th rowSpan="2">S No</th>
                    <th rowSpan="2">Drawing No</th>
                    <th rowSpan="2">Mark No</th>
                    <th rowSpan="2">Indv Wgt</th>
                    ${allServiceDescs
                      .map(
                        () => `
                        <th colSpan="2">Upto Previous</th>
                        <th colSpan="2">Present</th>
                        <th colSpan="2">Cumulative</th>
                        <th rowSpan="2">RA NO</th>
                      `
                      )
                      .join("")}
                </tr>
                <tr class="billing-subheader-row">
                    ${allServiceDescs
                      .map(
                        () => `
                        <th>Qty</th>
                        <th>Total Wgt</th>
                        <th>Qty</th>
                        <th>Total Wgt</th>
                        <th>Qty</th>
                        <th>Total Wgt</th>
                      `
                      )
                      .join("")}
                </tr>
            </thead>
            <tbody>
                ${billingData.length > 0
                  ? billingData
                      .map(
                        (row) => `
                    <tr>
                        <td>${row.sNo}</td>
                        <td>${row.drawingNo || "-"}</td>
                        <td>${row.markNo || "-"}</td>
                        <td>${hideZero(row.itemWeight)}</td>
                        ${fabricationDescs.map((desc) => `
                            <td>${hideZero(getFabricationValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>${hideZero(getFabricationValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>${hideZero(getFabricationValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>${hideZero(getFabricationValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>${hideZero(getFabricationValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>${hideZero(getFabricationValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>${getFabricationRaNoForDesc(row, desc)}</td>
                        `).join("")}
                        ${erectionDescs.map((desc) => `
                            <td>${hideZero(getErectionValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>${hideZero(getErectionValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>${hideZero(getErectionValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>${hideZero(getErectionValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>${hideZero(getErectionValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>${hideZero(getErectionValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>${getErectionRaNoForDesc(row, desc)}</td>
                        `).join("")}
                        ${alignmentDescs.map((desc) => `
                            <td>${hideZero(getAlignmentValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>${hideZero(getAlignmentValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>${hideZero(getAlignmentValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>${hideZero(getAlignmentValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>${hideZero(getAlignmentValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>${hideZero(getAlignmentValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>${getAlignmentRaNoForDesc(row, desc)}</td>
                        `).join("")}
                        ${paintingDescs.map((desc) => `
                            <td>${hideZero(getPaintingValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>${hideZero(getPaintingValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>${hideZero(getPaintingValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>${hideZero(getPaintingValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>${hideZero(getPaintingValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>${hideZero(getPaintingValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>${getPaintingRaNoForDesc(row, desc)}</td>
                        `).join("")}
                    </tr>
                    `
                      )
                      .join("") +
                    `
                    <tr class="total-row">
                        <td colspan="4" style="text-align: right; padding: 15px; font-size: 14px; font-weight: bold;">TOTAL:</td>
                       ${[...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs].map((desc) => {
    const t = billingTotals[desc] || {
      uptoPreviousQty: 0,
      uptoPreviousTotalWgt: 0,
      presentQty: 0,
      presentTotalWgt: 0,
      cumulativeQty: 0,
      cumulativeTotalWgt: 0,
    };
    return `
      <td>${hideZero(t.uptoPreviousQty)}</td>
      <td>${hideZero(t.uptoPreviousTotalWgt)}</td>
      <td>${hideZero(t.presentQty)}</td>
      <td>${hideZero(t.presentTotalWgt)}</td>
      <td>${hideZero(t.cumulativeQty)}</td>
      <td>${hideZero(t.cumulativeTotalWgt)}</td>
      <td>-</td>
    `;
  }).join("")}
                    </tr>
                    `
                  : `<tr><td colspan="${4 + allServiceDescs.length * 7}" style="text-align: center; padding: 40px; color: #6b7280;">No data available</td></tr>`}
            </tbody>
        </table>
    </div>
    <div class="signature-section">
        <div class="company-name">For Bellary Infrastructure Pvt Ltd</div>
        <div class="signature-line"></div>
        <div class="signature-text">Authorized Signature</div>
    </div>
</body>
</html>
  `;
};

export default BillingReportDocument;








