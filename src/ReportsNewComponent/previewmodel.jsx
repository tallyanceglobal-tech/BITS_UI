import { Download } from "lucide-react";
import "../ReportsNewComponent/designbillingreport.css";

const PreviewModal = ({
  showPreview,
  setShowPreview,
  handleDownload,
  getActiveFilters,
  billingData,
  getServiceDescriptionsByModule,
  billingTotals,
  displayValue,
  getFabricationValuesForDesc,
  getFabricationRaNoForDesc,
  getErectionValuesForDesc,
  getErectionRaNoForDesc,
  getAlignmentValuesForDesc,
  getAlignmentRaNoForDesc,
  getPaintingValuesForDesc,
  getPaintingRaNoForDesc,
}) => {
  const hideZero = (value) => {
    if (value === null || value === undefined || value === "") return "";
    const num = parseFloat(value);
    return isNaN(num) || num === 0 ? "" : value;
  };

  const { fabricationDescs, erectionDescs, alignmentDescs, paintingDescs } = getServiceDescriptionsByModule();

  return (
    <div className="billing_lotus_preview_terran">
      <div className="billing_lotus_preview_content_terran">
        <div className="billing_lotus_preview_header_terran">
          <h3 className="billing_lotus_preview_title_terran">Billing Report - Preview</h3>
          <div style={{ display: "flex", gap: "8px" }}>
            <button className="billing_lotus_preview_download_terran" onClick={handleDownload}>
              <Download size={14} /> Download
            </button>
            <button className="billing_lotus_preview_close_terran" onClick={() => setShowPreview(false)}>
              ×
            </button>
          </div>
        </div>

        <div className="billing_lotus_preview_inner_terran">
          <div className="billing_lotus_preview_report_header_terran">
            <h1 className="billing_lotus_preview_report_title_terran">BILLING REPORT</h1>
            <p className="billing_lotus_preview_report_subtitle_terran">Bellary Infrastructure Pvt Ltd</p>
          </div>

          <div className="billing_lotus_preview_project_info_terran">
            {getActiveFilters().map((filter, index) => (
              <div key={index} className="billing_lotus_preview_info_row_terran">
                <span className="billing_lotus_preview_info_label_terran">{filter.label}:</span>
                <span className="billing_lotus_preview_info_value_terran">{filter.value}</span>
              </div>
            ))}
            <div className="billing_lotus_preview_info_row_terran">
              <span className="billing_lotus_preview_info_label_terran">Date:</span>
              <span className="billing_lotus_preview_info_value_terran">
                {new Date().toISOString().split("T")[0]}
              </span>
            </div>
          </div>

          <div className="billing_lotus_preview_table_container_terran">
            <table className="billing_lotus_preview_table_terran">
              <thead>
                <tr>
                  <th colSpan="4">DESCRIPTION</th>
                  {fabricationDescs.map((desc) => (
                    <th colSpan="7" key={`fab-${desc}`}>
                      {desc.toUpperCase()}
                    </th>
                  ))}
                  {erectionDescs.map((desc) => (
                    <th colSpan="7" key={`ere-${desc}`}>
                      {desc.toUpperCase()}
                    </th>
                  ))}
                  {alignmentDescs.map((desc) => (
                    <th colSpan="7" key={`ali-${desc}`}>
                      {desc.toUpperCase()}
                    </th>
                  ))}
                  {paintingDescs.map((desc) => (
                    <th colSpan="7" key={`paint-${desc}`}>
                      {desc.toUpperCase()}
                    </th>
                  ))}
                </tr>
                <tr>
                  <th rowSpan="2">S No</th>
                  <th rowSpan="2">Drawing No</th>
                  <th rowSpan="2">Mark No</th>
                  <th rowSpan="2">Indv Wgt</th>
                  {[...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs].map(() => (
                    <>
                      <th colSpan="2">Upto Previous</th>
                      <th colSpan="2">Present</th>
                      <th colSpan="2">Cumulative</th>
                      <th rowSpan="2">RA NO</th>
                    </>
                  ))}
                </tr>
                <tr className="billing-subheader-row">
                  {[...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs].map(() => (
                    <>
                      <th>Qty</th>
                      <th>Total Wgt</th>
                      <th>Qty</th>
                      <th>Total Wgt</th>
                      <th>Qty</th>
                      <th>Total Wgt</th>
                    </>
                  ))}
                </tr>
              </thead>
              <tbody>
                {billingData.length > 0 ? (
                  <>
                    {billingData.map((row) => (
                      <tr key={row.sNo}>
                        <td>{row.sNo}</td>
                        <td>{row.drawingNo || "-"}</td>
                        <td>{row.markNo || "-"}</td>
                        <td>{hideZero(row.itemWeight)}</td>

                        {fabricationDescs.map((desc) => (
                          <>
                            <td>{hideZero(getFabricationValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{hideZero(getFabricationValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{hideZero(getFabricationValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{hideZero(getFabricationValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{hideZero(getFabricationValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{hideZero(getFabricationValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getFabricationRaNoForDesc(row, desc)}</td>
                          </>
                        ))}

                        {erectionDescs.map((desc) => (
                          <>
                            <td>{hideZero(getErectionValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{hideZero(getErectionValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{hideZero(getErectionValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{hideZero(getErectionValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{hideZero(getErectionValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{hideZero(getErectionValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getErectionRaNoForDesc(row, desc)}</td>
                          </>
                        ))}

                        {alignmentDescs.map((desc) => (
                          <>
                            <td>{hideZero(getAlignmentValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{hideZero(getAlignmentValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{hideZero(getAlignmentValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{hideZero(getAlignmentValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{hideZero(getAlignmentValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{hideZero(getAlignmentValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getAlignmentRaNoForDesc(row, desc)}</td>
                          </>
                        ))}

                        {paintingDescs.map((desc) => (
                          <>
                            <td>{hideZero(getPaintingValuesForDesc(row, desc, "uptoPreviousQty"))}</td>
                            <td>{hideZero(getPaintingValuesForDesc(row, desc, "uptoPreviousTotalWgt"))}</td>
                            <td>{hideZero(getPaintingValuesForDesc(row, desc, "presentQty"))}</td>
                            <td>{hideZero(getPaintingValuesForDesc(row, desc, "presentTotalWgt"))}</td>
                            <td>{hideZero(getPaintingValuesForDesc(row, desc, "cumulativeQty"))}</td>
                            <td>{hideZero(getPaintingValuesForDesc(row, desc, "cumulativeTotalWgt"))}</td>
                            <td>{getPaintingRaNoForDesc(row, desc)}</td>
                          </>
                        ))}
                      </tr>
                    ))}
<tr className="billing-total-row">
  <td colSpan="4"><strong>TOTAL</strong></td>
  {[...fabricationDescs, ...erectionDescs, ...alignmentDescs, ...paintingDescs].map((desc) => {
    const t = billingTotals[desc] || {
      uptoPreviousQty: 0,
      uptoPreviousTotalWgt: 0,
      presentQty: 0,
      presentTotalWgt: 0,
      cumulativeQty: 0,
      cumulativeTotalWgt: 0,
    };
    return (
      <>
        <td><strong>{hideZero(t.uptoPreviousQty)}</strong></td>
        <td><strong>{hideZero(t.uptoPreviousTotalWgt)}</strong></td>
        <td><strong>{hideZero(t.presentQty)}</strong></td>
        <td><strong>{hideZero(t.presentTotalWgt)}</strong></td>
        <td><strong>{hideZero(t.cumulativeQty)}</strong></td>
        <td><strong>{hideZero(t.cumulativeTotalWgt)}</strong></td>
        <td>-</td>
      </>
    );
  })}
</tr>
                  </>
                ) : (
                  <tr>
                    <td colSpan={4 + (fabricationDescs.length + erectionDescs.length + alignmentDescs.length + paintingDescs.length) * 7}>
                      No data available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;









