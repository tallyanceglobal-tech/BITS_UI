const InspectionReportTable = ({ data, contentRef }) => {
  const d = data;
  const sessionPairs = d.sectionChangePairs || [];

  const extractSheet = (drawingNo) => {
    if (!drawingNo) return "";
    const match = drawingNo.match(/SHEET\s+(\d+\s+OF\s+\d+)/i);
    return match ? match[1] : "";
  };

  const sheetVal = d.sheet || extractSheet(d.drawingNo);

  return (
    <div ref={contentRef} className="fir-report-root">
      <table className="fir-table">
        <tbody>
          <tr>
            <td colSpan="8" className="fir-title-cell">FINAL INSPECTION REPORT</td>
          </tr>
          <tr>
            <td colSpan="8" className="fir-contractor-cell">
              CONTRACTOR:&nbsp;&nbsp;<strong>{d.clientName || "BELLARY INFRASTRUCTURE PVT LTD"}</strong>
            </td>
          </tr>
          {d.inspectionReportNumber && (
            <tr>
              <td colSpan="8" className="fir-info-cell" style={{ textAlign: "center" }}>
                <span className="fir-lbl">INSPECTION REPORT NO:</span>&nbsp;{d.inspectionReportNumber}
              </td>
            </tr>
          )}
          <tr>
            <td colSpan="2" className="fir-info-cell"><span className="fir-lbl">PROJECT:</span>&nbsp;{d.project}</td>
            <td colSpan="2" className="fir-info-cell"><span className="fir-lbl">DRAWING NO:</span>&nbsp;{d.drawingNo}</td>
            <td className="fir-info-cell"><span className="fir-lbl">SHEET:</span>&nbsp;{sheetVal}</td>
            <td className="fir-info-cell"><span className="fir-lbl">REV:</span>&nbsp;{d.rev}</td>
            <td colSpan="2" className="fir-info-cell"><span className="fir-lbl">Mark No:</span>&nbsp;{d.markNo}</td>
          </tr>
          <tr>
            <td colSpan="2" className="fir-info-cell"><span className="fir-lbl">DATE:</span>&nbsp;{d.date}</td>
            <td colSpan="2" className="fir-info-cell"><span className="fir-lbl">LOCATION:</span>&nbsp;{d.location}</td>
            <td className="fir-info-cell"><span className="fir-lbl">AS PER DRG QTY:</span>&nbsp;{d.asPerDrgQty}</td>
            <td className="fir-info-cell"><span className="fir-lbl">PREV CLEARED:</span>&nbsp;{d.previousClearedQty}</td>
            <td colSpan="2" className="fir-info-cell"><span className="fir-lbl">OFFERED QTY:</span>&nbsp;{d.offeredQty}</td>
          </tr>
          <tr>
            <td className="fir-wgt-cell"><span className="fir-lbl">WEIGHTS (kgs):</span></td>
            <td className="fir-wgt-cell"><span className="fir-lbl">Drg Mark Wgt:</span>&nbsp;{d.drgMarkWgt}</td>
            <td colSpan="2" className="fir-wgt-cell"><span className="fir-lbl">Addl / Less Weight:</span>&nbsp;{d.additionalLessWeight}</td>
            <td className="fir-wgt-cell"><span className="fir-lbl">OFFERED QTY:</span>&nbsp;{d.offeredQty}</td>
            <td className="fir-wgt-cell"><span className="fir-lbl">CUM CLEARED:</span>&nbsp;{d.cumulativeQtyCleared}</td>
            <td colSpan="2" className="fir-wgt-cell"><span className="fir-lbl">Total As Made:</span>&nbsp;{d.totalAsMade}</td>
          </tr>
          <tr><td colSpan="8" className="fir-stage-cell">STAGE — 1 &nbsp;|&nbsp; DIMENSION INSPECTION</td></tr>
          <tr>
            <th className="fir-th">SL.NO</th>
            <th className="fir-th" style={{ width: "28%" }}>SECTION / DESCRIPTION</th>
            <th className="fir-th">REQUIRED<br />DIMENSION (MM)</th>
            <th className="fir-th">ACTUAL<br />DIMENSION (MM)</th>
            <th colSpan="4" className="fir-th">
              CHANGE OF SECTION YES / NO
              <div style={{ display: "flex", justifyContent: "space-around", marginTop: "4px", fontWeight: "normal", fontSize: "11px" }}>
                <span>AS PER DRG</span>
                <span>SECTION USED</span>
              </div>
            </th>
          </tr>
          {d.dimensionRows && d.dimensionRows.length > 0 ? d.dimensionRows.map((row, idx) => (
            <tr key={row.id}>
              <td className="fir-td-c">{idx + 1}</td>
              <td className="fir-td-l">{row.description || "—"}</td>
              <td className="fir-td-c">{row.required || "—"}</td>
              <td className="fir-td-c">{row.actual || "—"}</td>
              <td colSpan="2" className="fir-td-c">
  {row.changeOfSection?.trim()?.toUpperCase() === "NO"
    ? "-"
    : row.changeOfSection || "-"}
</td>
              <td className="fir-td-c">{row.asPerDrg || "—"}</td>
              <td className="fir-td-c">{row.sectionUsed || "—"}</td>
            </tr>
          )) : (
            <tr><td colSpan="8" className="fir-td-c" style={{ color: "#9ca3af", padding: "10px" }}>No dimension data entered</td></tr>
          )}
          {sessionPairs.length > 0 && (
            <>
              <tr>
                <td colSpan="4" className="fir-th" style={{ background: "#4b5563", textAlign: "center" }}>AS PER DRG</td>
                <td colSpan="4" className="fir-th" style={{ background: "#4b5563", textAlign: "center" }}>SECTION USED</td>
              </tr>
              {sessionPairs.map((pair, idx) => (
                <tr key={idx}>
                  <td colSpan="4" className="fir-td-c">{pair.asPerDrg || "—"}</td>
                  <td colSpan="4" className="fir-td-c">{pair.sectionUsed || "—"}</td>
                </tr>
              ))}
            </>
          )}
          <tr><td colSpan="8" className="fir-stage-cell">STAGE — 2 &nbsp;|&nbsp; CHANGE OF SECTIONS</td></tr>
          <tr>
            <td colSpan="2" className="fir-td-l"><span className="fir-lbl">CHANGE OF SECTIONS:</span>&nbsp;{d.stage2?.changeOfSections}</td>
            <td colSpan="2" className="fir-td-l"><span className="fir-lbl">DESIGN / CS APPROVAL:</span>&nbsp; </td>
            <td className="fir-td-l"><span className="fir-lbl">DRG REV NO:</span>&nbsp;{d.stage2?.drgRevNo}</td>
            <td colSpan="3" className="fir-td-l"><span className="fir-lbl">CS APPROVAL NO / DATE:</span>&nbsp; </td>
          </tr>
          <tr>
            <td colSpan="4" className="fir-td-l"><span className="fir-lbl">SECTION AS PER DRG:</span>&nbsp;{d.stage2?.sectionAsPerDrg}</td>
            <td colSpan="4" className="fir-td-l"><span className="fir-lbl">SECTION USED:</span>&nbsp;{d.stage2?.sectionUsed}</td>
          </tr>
          <tr>
            <td colSpan="2" className="fir-td-l"><span className="fir-lbl">DRG WT:</span>&nbsp;{d.stage2?.drgWt}</td>
            <td colSpan="3" className="fir-td-l"><span className="fir-lbl">ACTUAL WT:</span>&nbsp;{d.stage2?.actualWt}</td>
            <td colSpan="3" className="fir-td-l"><span className="fir-lbl">DIFF OF WT:</span>&nbsp;{d.stage2?.diffOfWt}</td>
          </tr>
          <tr><td colSpan="8" className="fir-stage-cell">STAGE — 3 &nbsp;|&nbsp; WELDING</td></tr>
          {d.weldingRows && d.weldingRows.map((row, i) => (
            <tr key={i}>
              <td colSpan="2" className="fir-td-l"><span className="fir-lbl">{row.type}</span></td>
              <td colSpan="3" className="fir-td-l"><span className="fir-lbl">AS PER DRG:</span>&nbsp;{row.asPerDrg || "—"}</td>
              <td colSpan="3" className="fir-td-l"><span className="fir-lbl">ACTUAL:</span>&nbsp;{row.actual || "—"}</td>
            </tr>
          ))}
          <tr><td colSpan="8" className="fir-stage-cell">STAGE — 4 &nbsp;|&nbsp; FINISHING</td></tr>
          <tr><td colSpan="8" className="fir-td-l" style={{ height: "22px" }}>&nbsp;</td></tr>
          <tr><td colSpan="8" className="fir-stage-cell">STAGE — 5 &nbsp;|&nbsp; NDE</td></tr>
          <tr>
            <td colSpan="3" className="fir-td-l"><span className="fir-lbl">NDE / APPLICABLE / NOT APPLICABLE</span></td>
            <td colSpan="5" className="fir-td-l">{d.stage5Nde || "—"}</td>
          </tr>
          <tr><td colSpan="8" className="fir-stage-cell">STAGE — 6 &nbsp;|&nbsp; SURFACE CLEANING</td></tr>
          <tr>
            <td colSpan="2" className="fir-td-l"><span className="fir-lbl">AS PER SPEC:</span>&nbsp;{d.stage6Surface || "—"}</td>
            <td colSpan="6" className="fir-td-l"><span className="fir-lbl">ACTUAL:</span>&nbsp;{d.stage6Actual || "—"}</td>
          </tr>
          <tr><td colSpan="8" className="fir-stage-cell">STAGE — 7 &nbsp;|&nbsp; PAINTING</td></tr>
          <tr>
            <td colSpan="4" className="fir-td-l">
              <span className="fir-lbl">As per Spec:</span>&nbsp;
              1st ({d.painting?.spec1}) | 2nd ({d.painting?.spec2}) | Final ({d.painting?.specFinal}) Micron
            </td>
            <td colSpan="2" className="fir-td-l"><span className="fir-lbl">Total OPT:</span>&nbsp;{d.painting?.totalOpt}</td>
            <td colSpan="2" className="fir-td-l">&nbsp;</td>
          </tr>
          <tr>
            <td colSpan="4" className="fir-td-l">
              <span className="fir-lbl">Actual:</span>&nbsp;
              1st ({d.painting?.actual1}) | 2nd ({d.painting?.actual2}) | Final ({d.painting?.actualFinal}) Micron
            </td>
            <td colSpan="4" className="fir-td-l"><span className="fir-lbl">Actual Total:</span>&nbsp;{d.painting?.totalOpt}</td>
          </tr>
          <tr>
            <td colSpan="2" className="fir-obs-cell"><div className="fir-lbl">1) DIMENSIONS:</div><div>{d.obsDimensions || "—"}</div></td>
            <td colSpan="2" className="fir-obs-cell"><div className="fir-lbl">2) WELDING:</div><div>{d.obsWelding || "—"}</div></td>
            <td colSpan="2" className="fir-obs-cell"><div className="fir-lbl">3) FINISHING:</div><div>{d.obsFinishing || "—"}</div></td>
            <td colSpan="2" className="fir-obs-cell"><div className="fir-lbl">4) PAINTING:</div><div>{d.obsPainting || "—"}</div></td>
          </tr>
          <tr>
            <td className="fir-lbl fir-td-l" style={{ padding: "5px 6px" }}>REMARKS:</td>
            <td colSpan="7" className="fir-td-l">{d.remarks || "—"}</td>
          </tr>
          <tr>
            <td className="fir-lbl fir-td-l" style={{ padding: "5px 6px" }}>CONCLUSION:</td>
            <td colSpan="7" className="fir-td-l">{d.conclusion || "—"}</td>
          </tr>
          <tr><td colSpan="8" style={{ height: "18px", borderColor: "#d1d5db" }}>&nbsp;</td></tr>
          <tr>
            <td colSpan="2" className="fir-sig-head">SITE ENGINEER</td>
            <td colSpan="2" className="fir-sig-head">INTERNAL QC INCHARGE</td>
            <td colSpan="2" className="fir-sig-head">TPI</td>
            <td colSpan="2" className="fir-sig-head">JSW</td>
          </tr>
          {["DATE", "NAME", "SIGNATURE"].map(lbl => (
            <tr key={lbl}>
              <td colSpan="2" className="fir-sig-cell"><span className="fir-lbl">{lbl}:</span></td>
              <td colSpan="2" className="fir-sig-cell"><span className="fir-lbl">{lbl}:</span></td>
              <td colSpan="2" className="fir-sig-cell"><span className="fir-lbl">{lbl}:</span></td>
              <td colSpan="2" className="fir-sig-cell"><span className="fir-lbl">{lbl}:</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default InspectionReportTable;