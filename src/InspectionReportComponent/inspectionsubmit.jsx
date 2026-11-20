import { useState, useRef } from "react";
import { Download, CheckCircle, XCircle } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import api from "../config/apiinstance.js";
import API_NATURAL from "../config/api.js";
import InspectionReportTable from "../InspectionReportComponent/inspectiontable.jsx";

const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0`;

// ─── Toast Component ──────────────────────────────────────────────────────────
const Toast = ({ message, type, onClose }) => {
  const isSuccess = type === "success";
  return (
    <>
      <style>{`
        @keyframes ir-toast-slide {
          from { transform: translateX(110%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        .ir-toast-wrap {
          position: fixed;
          top: 24px;
          right: 24px;
          z-index: 999999;
          display: flex;
          align-items: flex-start;
          gap: 12px;
          background: ${isSuccess ? "#0f5132" : "#5c1313"};
          border: 1.5px solid ${isSuccess ? "#22c55e" : "#ef4444"};
          color: #fff;
          padding: 14px 18px 14px 16px;
          border-radius: 12px;
          font-size: 13.5px;
          font-weight: 500;
          box-shadow: 0 8px 32px rgba(0,0,0,0.28);
          min-width: 300px;
          max-width: 440px;
          animation: ir-toast-slide 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
        }
        .ir-toast-icon { flex-shrink: 0; margin-top: 1px; }
        .ir-toast-msg  { flex: 1; line-height: 1.5; }
        .ir-toast-close {
          background: none;
          border: none;
          color: rgba(255,255,255,0.65);
          cursor: pointer;
          padding: 0;
          font-size: 18px;
          line-height: 1;
          flex-shrink: 0;
          transition: color 0.15s;
        }
        .ir-toast-close:hover { color: #fff; }
      `}</style>
      <div className="ir-toast-wrap">
        <span className="ir-toast-icon">
          {isSuccess
            ? <CheckCircle size={18} color="#22c55e" />
            : <XCircle size={18} color="#ef4444" />}
        </span>
        <span className="ir-toast-msg">{message}</span>
        <button className="ir-toast-close" onClick={onClose}>×</button>
      </div>
    </>
  );
};

// ─── Helper: render the hidden InspectionReportTable to a PDF Blob ────────────
//
//  We render a SECOND off-screen copy of InspectionReportTable (white bg, full
//  960 px wide) so that html2canvas captures the exact same layout that the
//  user sees in the preview modal — then we convert it to a jsPDF document and
//  return it as a Blob so we can hand it to the multipart API call.
//
const generatePdfBlobFromRef = async (ref) => {
  const el = ref.current;
  if (!el) throw new Error("PDF ref not ready");

  const canvas = await html2canvas(el, {
    scale: 2,
    useCORS: true,
    backgroundColor: "#ffffff",
    logging: false,
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf     = new jsPDF("p", "mm", "a4");
  const pageW   = pdf.internal.pageSize.getWidth();
  const pageH   = pdf.internal.pageSize.getHeight();
  const imgW    = pageW - 20;                          // 10 mm margin each side
  const imgH    = (canvas.height * imgW) / canvas.width;

  // First page
  pdf.addImage(imgData, "PNG", 10, 10, imgW, imgH);

  // Add extra pages if content is taller than one A4 page
  let remaining = imgH - (pageH - 10);
  while (remaining > 0) {
    const yOffset = -(imgH - remaining);
    pdf.addPage();
    pdf.addImage(imgData, "PNG", 10, yOffset, imgW, imgH);
    remaining -= pageH;
  }

  // Return as a Blob so it can be appended to FormData
  return pdf.output("blob");
};

// ─── Main Component ───────────────────────────────────────────────────────────
const InspectionSubmit = ({
  showPreview,
  setShowPreview,
  reportData,
  // Individual field values for DB submission
  inspectionReportNumber,
  selectedClient,
  selectedWorkOrder,
  autoDepartment,
  selectedBuilding,
  selectedDrawingNo,
  selectedMarkNo,
  drgMarkWgtAuto,
  totalAsMadeAuto,
  prevCleared,
  offeredQty,
  cumCleared,
   onSubmitSuccess,   
   
}) => {
   
  const previewPdfRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast]           = useState(null); // { msg, type }

  // ── Helpers ────────────────────────────────────────────────────────────────
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 5000);
  };

  const joinArr = (val) => (Array.isArray(val) ? val.join(", ") : val || "");

  const safeInt = (val) => {
    const n = parseInt(val, 10);
    return isNaN(n) ? null : n;
  };

  const safeFloat = (val) => {
    const n = parseFloat(val);
    return isNaN(n) ? null : n;
  };

  // ── PDF Download (from preview ref — for the Download button) ─────────────
  const doDownloadPDF = async () => {
    try {
      const blob = await generatePdfBlobFromRef(previewPdfRef);
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = `Inspection-Report-${joinArr(selectedWorkOrder) || "report"}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error("PDF download error:", e);
    }
  };

  // ── Submit to Database ─────────────────────────────────────────────────────
  //
  //  Flow:
  //    1. Validate required fields
  //    2. Capture the EXACT preview layout via html2canvas → jsPDF → Blob
  //    3. POST multipart/form-data  with the DTO JSON + auto-generated PDF file
  //
  const handleSubmit = async () => {
    if (!inspectionReportNumber?.trim()) {
      showToast("Please enter the Inspection Report Number before submitting.", "error");
      return;
    }
    if (!selectedClient) {
      showToast("Client name is required.", "error");
      return;
    }
    showToast("Inspection report submitted and saved successfully! ✓", "success");
setShowPreview(false);
if (typeof onSubmitSuccess === "function") onSubmitSuccess(); // ← ADD THIS
 
    setSubmitting(true);
    try {
      // Generate PDF blob from the live preview
      let pdfBlob;
      try {
        pdfBlob = await generatePdfBlobFromRef(previewPdfRef);
      } catch (pdfErr) {
        console.error("PDF generation failed:", pdfErr);
        showToast("Failed to generate PDF from preview. Please try again.", "error");
        setSubmitting(false);
        return;
      }
 
      const dto = {
        inspectionReportNo:            inspectionReportNumber.trim(),
        clientName:                    selectedClient,
        workOrder:                     joinArr(selectedWorkOrder),
        projectName:                   autoDepartment || "",
        buildingName:                  joinArr(selectedBuilding),
        drawingNo:                     joinArr(selectedDrawingNo),
        markNo:                        joinArr(selectedMarkNo),
        drawingMarkedWeight:           safeFloat(drgMarkWgtAuto),
        totalFabricationMarkedWeight:  safeFloat(totalAsMadeAuto),
        previousClearedInspectionQty: safeInt(prevCleared),
        presentInspectionQty:          safeInt(offeredQty),
        cumulativeInspectionQty:       safeInt(cumCleared),
      };
 
      const fileName = `Inspection-Report-${joinArr(selectedWorkOrder) || inspectionReportNumber.trim()}.pdf`;
      const formData = new FormData();
      formData.append(
        "inspectionReportDTO",
        new Blob([JSON.stringify(dto)], { type: "application/json" })
      );
      formData.append(
        "file",
        new File([pdfBlob], fileName, { type: "application/pdf" })
      );
 
      await api.post(`${API_BASE}/createInspectionreport`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
 
      showToast("Inspection report submitted and saved successfully! ✓", "success");
      setShowPreview(false);
 
    } catch (err) {
      console.error("Inspection report submit error:", err);
 
      const status    = err?.response?.status;
      const serverMsg = err?.response?.data;
 
      if (status === 409) {
        // ── Duplicate inspection report number ──────────────────────────────
        const dupMsg = typeof serverMsg === "string" && serverMsg.length < 300
          ? serverMsg
          : `Inspection Report No "${inspectionReportNumber.trim()}" already exists. Please use a unique report number.`;
        showToast(dupMsg, "error");
      } else {
        const errText = typeof serverMsg === "string" && serverMsg.length < 200
          ? serverMsg
          : "Failed to submit inspection report. Please try again.";
        showToast(errText, "error");
      }
    } finally {
      setSubmitting(false);
    }
  };
  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <>
      {/* Toast notification */}
      {toast && (
        <Toast
          message={toast.msg}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div
          className="ir-modal-overlay"
          onClick={() => !submitting && setShowPreview(false)}
        >
          <div
            className="ir-modal-box"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="ir-modal-header">
              <span>Final Inspection Report — Preview</span>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>

                {/* ── Submit Button → auto-generates PDF and saves to DB ── */}
                <button
                  className="ir-btn-download"
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{
                    opacity: submitting ? 0.72 : 1,
                    cursor: submitting ? "not-allowed" : "pointer",
                    background: submitting ? "#374151" : undefined,
                    minWidth: "110px",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    justifyContent: "center",
                  }}
                >
                  {submitting ? (
                    <>
                      <span
                        style={{
                          width: 13,
                          height: 13,
                          border: "2px solid rgba(255,255,255,0.3)",
                          borderTopColor: "#fff",
                          borderRadius: "50%",
                          animation: "ir-spin 0.7s linear infinite",
                          display: "inline-block",
                          flexShrink: 0,
                        }}
                      />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Download size={14} /> Submit
                    </>
                  )}
                </button>

                {/* ── Save to Draft → intentionally does nothing ─────────── */}
                <button
                  className="ir-btn-download"
                  onClick={() => {/* Save to Draft — intentionally no-op */}}
                  style={{
                    background: "#4b5563",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Download size={14} /> Save to Draft
                </button>

                {/* ── Close ─────────────────────────────────────────────── */}
                <button
                  className="ir-modal-close"
                  onClick={() => !submitting && setShowPreview(false)}
                  disabled={submitting}
                >
                  ×
                </button>
              </div>
            </div>

            {/* Modal Body — the rendered report table.
                previewPdfRef is attached here so html2canvas captures exactly
                what the user sees in this modal. */}
            <div className="ir-modal-body">
              <InspectionReportTable data={reportData} contentRef={previewPdfRef} />
            </div>
          </div>
        </div>
      )}

      {/* Spinner keyframe */}
      <style>{`
        @keyframes ir-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
};

export default InspectionSubmit;