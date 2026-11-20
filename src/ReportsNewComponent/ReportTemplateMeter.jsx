import { useState, useEffect, useRef, useMemo } from "react";
import { Calendar, Filter, Eye, Download } from "lucide-react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "../ReportsNewComponent/Reportemplatethree.css";
import { VscReport } from "react-icons/vsc";
import API_NATURAL from "../config/api";
import api from "../config/apiinstance";

const ReportTemplateMeterOriginal = ({
  clientName,
  workOrder,
  department,
  serviceDescription,
  raNo,
  orderId,
  dataModule,
  uom = "",           
  lineId,
  onBack,
  serviceLineLookup = {},
}) => {
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(true);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [meterData, setMeterData] = useState([]);
  const [groupedMeterData, setGroupedMeterData] = useState({});
  const [itemRemarksData, setItemRemarksData] = useState({});
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("Fabrication and Meter of Steel Structures");

  const [userRole, setUserRole] = useState("");
  const [canPrintReport, setCanPrintReport] = useState(false);
  const [showAccessPopup, setShowAccessPopup] = useState(false);
  const [loadingRole, setLoadingRole] = useState(true);

  const reportBoxes = [
    {
      id: "billing-meter-original",
      title: "Billing Report Meter Original",
      icon: <VscReport />,
      color: "red",
    },
  ];

  const currentReport = reportBoxes[0];

  const fetchUserRole = async () => {
    try {
      const token = localStorage.getItem("authToken");
      if (!token) {
        setLoadingRole(false);
        return;
      }

      const response = await api.get(`${API_NATURAL.API_URL}/user/role`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const role = response.data?.role?.toLowerCase() || "";
      setUserRole(role);

      const allowedRoles = ["admin", "super admin", "security admin"];
      setCanPrintReport(allowedRoles.includes(role));
    } catch (error) {
      console.error("Error fetching role:", error);
      toast.error("Failed to load user permissions");
      setCanPrintReport(false);
    } finally {
      setLoadingRole(false);
    }
  };

  useEffect(() => {
    fetchUserRole();
  }, []);

  // Determine normalized UOM (priority: prop > lookup > fallback from service desc)
  const normalizedUOM = useMemo(() => {
    let u = (uom || serviceLineLookup[serviceDescription]?.uom || "").toUpperCase().trim();

    if (u.includes("METER") || u === "MTR") return "MTR";
    if (u.includes("INCH") || u === "INM") return "INM";
    if (u.includes("SQM") || u.includes("SQ.M") || u.includes("M²")) return "SQM";
    if (u.includes("CUM") || u.includes("CU.M") || u.includes("M³")) return "CUM";
    if (u.includes("NOS") || u.includes("EA") || u.includes("NO") || u === "EACH") return "NOS";

    return "";
  }, [uom, serviceDescription, serviceLineLookup]);

  const expectedFlag = useMemo(() => {
    if (!normalizedUOM) return "";
    return `${normalizedUOM}-Y`;
  }, [normalizedUOM]);

  const dynamicHeaders = useMemo(() => {
    const base = ["Drawing No", "Mark No", "Item No", "Section Code", "Section"];
    const end = ["Mark Wgt", "Mark Qty", "Total Mark Wgt", "Remarks"];
    let mid = [];
    let measurementLabel = "Total Measurement";

    switch (normalizedUOM) {
      case "MTR":
        mid = ["Length (mm)", "Item Qty New"];
        measurementLabel = "Total Length (mtr)";
        break;
      case "INM":
        mid = ["Length (mm)", "Dia (mm)", "Item Qty New"];
        measurementLabel = "Total Length (inm)";
        break;
      case "SQM":
        mid = ["Length (mm)", "Width (mm)", "Item Qty New"];
        measurementLabel = "Total Area (m²)";
        break;
      case "CUM":
        mid = ["Length (mm)", "Width (mm)", "Height (mm)", "Item Qty New"];
        measurementLabel = "Total Volume (m³)";
        break;
      case "NOS":
        mid = ["Qty", "Item Qty New"];
        measurementLabel = "Total (nos)";
        break;
      default:
        mid = ["Item Qty New"];
        measurementLabel = "Total Measurement";
    }

    return [...base, ...mid, measurementLabel, ...end];
  }, [normalizedUOM]);

  useEffect(() => {
    if (workOrder && raNo && expectedFlag) {
      fetchMeterData();
    } else if (!expectedFlag) {
      toast.warn("Cannot load meter data — UOM / flag not determined");
    }
  }, [workOrder, raNo, expectedFlag]);

  const fetchMeterData = async () => {
    setTableLoading(true);
    try {
      const entries = [];

      const response = await api.get(
        `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getFabricationDataByWorkOrderAndRaNo/details`,
        { params: { workOrder, raNo } }
      );

      let payload = response.data?.data || response.data || [];
      if (!Array.isArray(payload)) payload = [];

      payload.forEach((item) => {
        if (item.drawingentryFlag === expectedFlag) {
          entries.push(normalizeEntry(item, orderId));
        }
      });

      const sorted = sortEntries(entries);
      setMeterData(sorted);

      const grouped = groupEntries(sorted);
      setGroupedMeterData(grouped);

      await fetchAllItemRemarks(sorted, setItemRemarksData);

      if (sorted.length === 0) {
        toast.warning("No matching meter entries found (flag: " + expectedFlag + ")");
      } else {
        toast.success(`Loaded ${sorted.length} entries (${normalizedUOM})`);
      }
    } catch (error) {
      console.error("Error fetching meter data:", error);
      toast.error("Failed to load meter data");
      setMeterData([]);
      setGroupedMeterData({});
      setItemRemarksData({});
    } finally {
      setTableLoading(false);
    }
  };

  const normalizeEntry = (entry, fallbackOrderId) => ({
    id: entry.id || null,
    drawingNo: entry.drawingNo || "-",
    markNo: entry.markNo || "-",
    itemNo: entry.itemNo || "-",
    section: entry.sessionName || "-",
    width: safeNumber(entry.width || entry.widthMm),
    length: safeNumber(entry.length || entry.lengthMm),
    height_mm: safeNumber(entry.heightMm),
    dia_mm: safeNumber(entry.diaMm),
    item_qty_new: safeNumber(entry.itemQtyNew),
    total_length_mtr: safeNumber(entry.totalLengthMtr),
    total_item_weight: safeNumber(entry.totalItemWeight),
    marked_qty: safeNumber(entry.markedQty),
    total_marked_wgt: safeNumber(entry.totalMarkedWgt),
    remarks: entry.remarks || "",
    orderId: entry.orderId || fallbackOrderId,
    uom: entry.uom || normalizedUOM,
    qty: safeNumber(entry.qty),
    assignlevelmovetostage: entry.assignlevelmovetostage || "",
    targetLineId: entry.targetLineId || null,
    targetlinenumber: entry.targetlinenumber || null,
    parentlineId: entry.parentlineId || null,
    sourcemodule: entry.sourcemodule || "",
    drawingEntryId: entry.drawingEntryId || null,
    subAgencyName: entry.subAgencyName || "",
    subAgencyWorkOrderNumber: entry.subAgencyWorkOrderNumber || "",
    cuttingStage: entry.cuttingStage || "",
    fitUpStage: entry.fitUpStage || "",
    weldingStage: entry.weldingStage || "",
    finishingStage: entry.finishingStage || "",
    sessionCode: entry.sessionCode || "",
    sessionWeight: safeNumber(entry.sessionWeight),
    itemQty: safeNumber(entry.itemQty),
    itemWeight: safeNumber(entry.itemWeight),
    createdBy: entry.createdBy || "",
    lastUpdatedBy: entry.lastUpdatedBy || "",
    creationDate: entry.creationDate || null,
    lastUpdateDate: entry.lastUpdateDate || null,
    buildingName: entry.buildingName || "",
    drawingentryFlag: entry.drawingentryFlag || "",
  });

  const sortEntries = (entries) => {
    return [...entries].sort((a, b) => {
      const flagA = a.drawingentryFlag || "";
      const flagB = b.drawingentryFlag || "";
      const flagCompare = flagA.localeCompare(flagB);
      if (flagCompare !== 0) return flagCompare;
      const d = compareAlphaNumeric(a.drawingNo, b.drawingNo);
      if (d !== 0) return d;
      const m = compareAlphaNumeric(a.markNo, b.markNo);
      if (m !== 0) return m;
      return compareAlphaNumeric(a.itemNo, b.itemNo);
    });
  };

  const compareAlphaNumeric = (a, b) => {
    const av = (a || "").toString().toLowerCase();
    const bv = (b || "").toString().toLowerCase();
    const an = Number.parseInt(av.replace(/\D/g, ""), 10);
    const bn = Number.parseInt(bv.replace(/\D/g, ""), 10);
    if (!Number.isNaN(an) && !Number.isNaN(bn) && an !== bn) return an - bn;
    return av.localeCompare(bv);
  };

  const groupEntries = (entries) => {
    return entries.reduce((acc, entry) => {
      const key = `${entry.drawingNo}__${entry.markNo}`;
      if (!acc[key]) {
        acc[key] = {
          drawingNo: entry.drawingNo,
          markNo: entry.markNo,
          markQty: entry.marked_qty || 1,
          flag: entry.drawingentryFlag,
          rows: [],
        };
      }
      acc[key].rows.push(entry);
      if (entry.marked_qty) acc[key].markQty = entry.marked_qty;
      return acc;
    }, {});
  };

  const safeNumber = (v) =>
    v === null || v === undefined || v === "" || Number.isNaN(Number(v)) ? 0 : Number(v);

  const fetchAllItemRemarks = async (entries, setter) => {
    const combos = entries
      .filter(e => e.id && e.orderId)
      .map(e => ({ id: e.id, orderId: e.orderId }));

    const unique = Array.from(new Map(combos.map(c => [`${c.id}_${c.orderId}`, c])).values());

    if (!unique.length) {
      setter({});
      return;
    }

    const results = await Promise.all(
      unique.map(async ({ id, orderId }) => {
        try {
          const res = await api.get(
            `${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getRemarkByIdAndOrderId/details`,
            { params: { id, orderId } }
          );
          if (res.data?.success) return { key: id, value: res.data.data || "" };
        } catch (err) {
          console.error("Remark fetch error:", err);
        }
        return { key: id, value: "" };
      })
    );

    const map = {};
    results.forEach(r => { map[r.key] = r.value; });
    setter(map);
  };

  const formatNumberOrEmpty = (v) => {
    if (!v || Number.isNaN(Number(v))) return "";
    return Number(v).toFixed(3);
  };

  const formatMarkQty = (v) => {
    if (!v || Number.isNaN(Number(v))) return "";
    return Math.round(Number(v)).toString();
  };

  const getRemarksForItem = (row, map) => row?.id ? (map[row.id] || row.remarks || "") : row.remarks || "";

  const getActiveFilters = () => {
    const filters = [];
    if (clientName) filters.push({ label: "Client Name", value: clientName });
    if (workOrder) filters.push({ label: "Work Order", value: workOrder });
    if (department) filters.push({ label: "Department", value: department });
    if (serviceDescription) filters.push({ label: "Service Description", value: serviceDescription });
    if (raNo) filters.push({ label: "RA No", value: raNo });
    if (normalizedUOM) filters.push({ label: "UOM", value: normalizedUOM });
    return filters;
  };

  const renderDynamicRowCells = (row) => {
    return (
      <>
        <td>{row.itemNo}</td>
        <td>{row.sessionCode || "-"}</td>
        <td>{row.section}</td>

        {normalizedUOM === "MTR" && (
          <td>{formatNumberOrEmpty(row.length)}</td>
        )}

        {normalizedUOM === "INM" && (
          <>
            <td>{formatNumberOrEmpty(row.length)}</td>
            <td>{formatNumberOrEmpty(row.dia_mm)}</td>
          </>
        )}

        {normalizedUOM === "SQM" && (
          <>
            <td>{formatNumberOrEmpty(row.length)}</td>
            <td>{formatNumberOrEmpty(row.width)}</td>
          </>
        )}

        {normalizedUOM === "CUM" && (
          <>
            <td>{formatNumberOrEmpty(row.length)}</td>
            <td>{formatNumberOrEmpty(row.width)}</td>
            <td>{formatNumberOrEmpty(row.height_mm)}</td>
          </>
        )}

        {normalizedUOM === "NOS" && (
          <td>{formatNumberOrEmpty(row.qty)}</td>
        )}

        <td>{formatNumberOrEmpty(row.item_qty_new)}</td>
        <td>{formatNumberOrEmpty(row.total_length_mtr)}</td>
        <td>{formatNumberOrEmpty(row.total_item_weight)}</td>
        <td></td>
        <td>{formatNumberOrEmpty(row.total_marked_wgt)}</td>
        <td>{getRemarksForItem(row, itemRemarksData)}</td>
      </>
    );
  };

  const renderGroupedTableBody = () => {
    const groups = Object.values(groupedMeterData);
    if (!groups.length) {
      return (
        <tr>
          <td colSpan={dynamicHeaders.length} className="measurement-no-data">
            <div className="measurement-no-data-content">
              <Calendar className="measurement-no-data-icon" />
              <span>No data available</span>
            </div>
          </td>
        </tr>
      );
    }

    return groups.flatMap((group, gIdx) => {
      if (!group.rows.length) return null;
      const rows = [];

      const groupTotalItemWeight = group.rows.reduce((sum, r) => sum + safeNumber(r.total_item_weight), 0);
      const totalMarkWgt = groupTotalItemWeight * safeNumber(group.markQty);

      group.rows.forEach((row, rIdx) => {
        const cells = [];
        if (rIdx === 0) {
          cells.push(<td rowSpan={group.rows.length}>{group.drawingNo}</td>);
          cells.push(<td rowSpan={group.rows.length}>{group.markNo}</td>);
        }
        cells.push(renderDynamicRowCells(row));
        rows.push(
          <tr key={`${group.drawingNo}-${group.markNo}-${rIdx}`}>
            {cells}
          </tr>
        );
      });

      rows.push(
        <tr key={`${group.drawingNo}-${group.markNo}-total`} className="measurement-total-row">
          <td colSpan={dynamicHeaders.length - 4}></td>
          <td>{formatNumberOrEmpty(groupTotalItemWeight)}</td>
          <td>{formatMarkQty(group.markQty)}</td>
          <td>{formatNumberOrEmpty(totalMarkWgt)}</td>
          <td>-</td>
        </tr>
      );

      if (gIdx < groups.length - 1) {
        rows.push(
          <tr key={`${group.drawingNo}-${group.markNo}-spacer`} className="fabrication-spacer-row">
            <td colSpan={dynamicHeaders.length}>&nbsp;</td>
          </tr>
        );
      }

      return rows;
    });
  };

  const calculateGrandTotal = () => {
    return Object.values(groupedMeterData).reduce((sum, g) => {
      const groupTotal = g.rows.reduce((s, r) => s + safeNumber(r.total_item_weight), 0);
      return sum + groupTotal * safeNumber(g.markQty);
    }, 0);
  };

  const handlePreview = () => setShowPreview(true);

  const handleDownloadClick = () => {
    if (!canPrintReport) {
      setShowAccessPopup(true);
      return;
    }
    handleDownload();
  };

  const handleDownload = async () => {
    if (!meterData.length) {
      toast.warning("No data to download.");
      return;
    }

    const hidden = document.createElement("div");
    hidden.style.position = "absolute";
    hidden.style.left = "-9999px";
    hidden.style.width = "1200px";
    hidden.style.padding = "20px";
    hidden.style.background = "#fff";

    hidden.innerHTML = generateReportHTML();

    document.body.appendChild(hidden);

    try {
      await new Promise(r => setTimeout(r, 800));

      const canvas = await html2canvas(hidden, {
        scale: 1.5,
        useCORS: true,
        logging: false,
        scrollX: 0,
        scrollY: 0,
        width: hidden.scrollWidth,
        height: hidden.scrollHeight,
      });

      const imgData = canvas.toDataURL("image/jpeg", 0.85);
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      const w = 190;
      const ph = 277;
      const ih = (canvas.height * w) / canvas.width;
      let left = ih;
      let y = 10;

      pdf.addImage(imgData, "JPEG", 10, y, w, ih, undefined, "FAST");
      left -= ph;

      while (left > 0) {
        y -= ph;
        pdf.addPage();
        pdf.addImage(imgData, "JPEG", 10, y, w, ih, undefined, "FAST");
        left -= ph;
      }

      pdf.save(`Meter-Report-${workOrder || "data"}-${reportDate}.pdf`);
      toast.success("Report downloaded successfully!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Failed to generate PDF");
    } finally {
      document.body.removeChild(hidden);
    }
  };

  const generateReportHTML = () => {
    const headerRow = `<tr>${dynamicHeaders.map(h => `<th>${h}</th>`).join("")}</tr>`;

    const body = Object.values(groupedMeterData)
      .map(group => {
        const rowsHtml = group.rows.map((row, i) => {
          const cells = [];
          if (i === 0) {
            cells.push(`<td rowspan="${group.rows.length}">${escapeHtml(group.drawingNo)}</td>`);
            cells.push(`<td rowspan="${group.rows.length}">${escapeHtml(group.markNo)}</td>`);
          }
          cells.push(`<td>${escapeHtml(row.itemNo)}</td>`);
          cells.push(`<td>${escapeHtml(row.sessionCode || "-")}</td>`);
          cells.push(`<td>${escapeHtml(row.section)}</td>`);

          if (normalizedUOM === "MTR") {
            cells.push(`<td>${formatNumberOrEmpty(row.length)}</td>`);
          } else if (normalizedUOM === "INM") {
            cells.push(`<td>${formatNumberOrEmpty(row.length)}</td>`);
            cells.push(`<td>${formatNumberOrEmpty(row.dia_mm)}</td>`);
          } else if (normalizedUOM === "SQM") {
            cells.push(`<td>${formatNumberOrEmpty(row.length)}</td>`);
            cells.push(`<td>${formatNumberOrEmpty(row.width)}</td>`);
          } else if (normalizedUOM === "CUM") {
            cells.push(`<td>${formatNumberOrEmpty(row.length)}</td>`);
            cells.push(`<td>${formatNumberOrEmpty(row.width)}</td>`);
            cells.push(`<td>${formatNumberOrEmpty(row.height_mm)}</td>`);
          } else if (normalizedUOM === "NOS") {
            cells.push(`<td>${formatNumberOrEmpty(row.qty)}</td>`);
          }

          cells.push(`<td>${formatNumberOrEmpty(row.item_qty_new)}</td>`);
          cells.push(`<td>${formatNumberOrEmpty(row.total_length_mtr)}</td>`);
          cells.push(`<td>${formatNumberOrEmpty(row.total_item_weight)}</td>`);
          cells.push(`<td></td>`);
          cells.push(`<td>${formatNumberOrEmpty(row.total_marked_wgt)}</td>`);
          cells.push(`<td>${escapeHtml(getRemarksForItem(row, itemRemarksData))}</td>`);

          return `<tr>${cells.join("")}</tr>`;
        }).join("");

        const groupTotalItemWeight = group.rows.reduce((s, r) => s + safeNumber(r.total_item_weight), 0);
        const totalMarkWgt = groupTotalItemWeight * safeNumber(group.markQty);

        return `
          ${rowsHtml}
          <tr class="measurement-total-row">
            <td colspan="${dynamicHeaders.length - 4}"></td>
            <td>${formatNumberOrEmpty(groupTotalItemWeight)}</td>
            <td>${formatMarkQty(group.markQty)}</td>
            <td>${formatNumberOrEmpty(totalMarkWgt)}</td>
            <td>-</td>
          </tr>
          <tr class="fabrication-spacer-row"><td colspan="${dynamicHeaders.length}">&nbsp;</td></tr>
        `;
      }).join("");

    const grand = calculateGrandTotal();

    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Billing Report Meter Original</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20mm; color: #111827; }
    .measurement-preview-report-header { text-align: center; margin-bottom: 24px; border-bottom: 3px solid #0ea5e9; padding-bottom: 16px; }
    .measurement-preview-report-title { font-size: 28px; font-weight: 800; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
    .measurement-preview-project-info { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; margin-bottom: 24px; padding: 16px; border: 1px solid #e5e7eb; border-radius: 8px; background: #f9fafb; }
    .measurement-preview-info-row { display: flex; flex-direction: column; font-size: 13px; }
    .measurement-preview-info-label { text-transform: uppercase; font-weight: 700; color: #6b7280; }
    .measurement-preview-info-value { font-weight: 700; color: #1f2937; }
    .measurement-preview-table-container { width: 100%; margin-bottom: 24px; }
    .measurement-preview-table { width: 100%; border-collapse: collapse; font-size: 10px; table-layout: fixed; }
    .measurement-preview-table th, .measurement-preview-table td { border: 1px solid #e5e7eb; padding: 6px 4px; text-align: center; word-wrap: break-word; }
    .measurement-preview-table th { background: linear-gradient(135deg, #1f2937, #111827); color: #fff; text-transform: uppercase; font-size: 9px; letter-spacing: 0.5px; }
    .measurement-preview-table tbody tr:nth-child(even) { background: #f9fafb; }
    .measurement-total-row { background: linear-gradient(135deg, #0ea5e9, #0284c7); color: #fff; font-weight: 700; }
    .measurement-preview-signature { text-align: center; border-top: 3px solid #0ea5e9; padding-top: 24px; margin-top: 40px; }
    .measurement-preview-signature-company { font-size: 14px; font-weight: 600; }
    .measurement-preview-signature-line { width: 200px; margin: 40px auto 8px auto; border-bottom: 2px solid #1f2937; }
    .measurement-preview-signature-text { font-size: 12px; font-weight: 500; }
    .fabrication-spacer-row { height: 10px; }
  </style>
</head>
<body>
  <div class="measurement-preview-report-header">
    <h1 class="measurement-preview-report-title">Bellary Infrastructure Pvt Ltd</h1>
  </div>

  <div class="measurement-preview-project-info">
    ${clientName ? `<div class="measurement-preview-info-row"><span class="measurement-preview-info-label">Client Name:</span><span class="measurement-preview-info-value">${escapeHtml(clientName)}</span></div>` : ''}
    <div class="measurement-preview-info-row"><span class="measurement-preview-info-label">Work Order:</span><span class="measurement-preview-info-value">${escapeHtml(workOrder || "-")}</span></div>
    <div class="measurement-preview-info-row"><span class="measurement-preview-info-label">Department:</span><span class="measurement-preview-info-value">${escapeHtml(department || "-")}</span></div>
    <div class="measurement-preview-info-row"><span class="measurement-preview-info-label">RA No:</span><span class="measurement-preview-info-value">${escapeHtml(raNo || "-")}</span></div>
    <div class="measurement-preview-info-row"><span class="measurement-preview-info-label">Service Description:</span><span class="measurement-preview-info-value">${escapeHtml(serviceDescription || "-")}</span></div>
    <div class="measurement-preview-info-row"><span class="measurement-preview-info-label">UOM:</span><span class="measurement-preview-info-value">${escapeHtml(normalizedUOM || "-")}</span></div>
    <div class="measurement-preview-info-row"><span class="measurement-preview-info-label">Name of Work:</span><span class="measurement-preview-info-value">${escapeHtml(nameOfWork)}</span></div>
    <div class="measurement-preview-info-row"><span class="measurement-preview-info-label">Report Date:</span><span class="measurement-preview-info-value">${escapeHtml(reportDate)}</span></div>
  </div>

  <div class="measurement-preview-table-container">
    <table class="measurement-preview-table">
      <thead>${headerRow}</thead>
      <tbody>${body || `<tr><td colspan="${dynamicHeaders.length}">No data available</td></tr>`}</tbody>
      <tfoot>
        <tr class="measurement-total-row">
          <td colspan="${dynamicHeaders.length - 2}">TOTAL</td>
          <td>${formatNumberOrEmpty(grand)}</td>
          <td>-</td>
        </tr>
      </tfoot>
    </table>
  </div>

  <div class="measurement-preview-signature">
    <div class="measurement-preview-signature-company">For Bellary Infrastructure Pvt Ltd</div>
    <div class="measurement-preview-signature-line"></div>
    <div class="measurement-preview-signature-text">Authorized Signature</div>
  </div>
</body>
</html>`;
  };

  const escapeHtml = (v) =>
    v ? v.toString()
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;") : "";

  return (
    <div className="measurement-reports-container">
      <ToastContainer />

      <div className="measurement-report-detail-view">
        <div className="measurement-detail-section">
          {showTable && getActiveFilters().length > 0 && (
            <div className="measurement-active-filters">
              <div className="measurement-filters-header">
                <Filter size={14} />
                <span>Filters</span>
              </div>
              <div className="measurement-filters-list">
                {getActiveFilters().map((f, i) => (
                  <div key={i} className="measurement-filter-tag">
                    <span className="measurement-filter-label">{f.label}:</span>
                    <span className="measurement-filter-value">{f.value}</span>
                  </div>
                ))}
                <button className="measurement-preview-btn" onClick={handlePreview}>
                  <Eye size={12} /> Preview
                </button>
              </div>
            </div>
          )}

          <div className="measurement-table-section">
            {tableLoading ? (
              <div className="measurement-loading">
                <div className="measurement-loading-spinner"></div>
                <span>Loading meter data... (flag: {expectedFlag || "unknown"})</span>
              </div>
            ) : (
              <>
                <div className="measurement-table-wrapper" style={{ overflowX: "auto" }}>
                  <table className="measurement-data-table">
                    <thead>
                      <tr>{dynamicHeaders.map((h, i) => <th key={i}>{h}</th>)}</tr>
                    </thead>
                    <tbody>{renderGroupedTableBody()}</tbody>
                  </table>
                </div>

                {meterData.length > 0 && (
                  <div className="measurement-additional-section">
                    <div className="measurement-form-row">
                      <div className="measurement-input-group">
                        <label>Work Name</label>
                        <input
                          type="text"
                          value={nameOfWork}
                          onChange={e => setNameOfWork(e.target.value)}
                          className="measurement-text-input"
                        />
                      </div>
                      <div className="measurement-input-group">
                        <label>Date</label>
                        <input
                          type="date"
                          value={reportDate}
                          onChange={e => setReportDate(e.target.value)}
                          className="measurement-date-input"
                        />
                      </div>
                    </div>

                    <div className="measurement-signature-section">
                      <p className="measurement-company-name">For Bellary Infrastructure Pvt Ltd</p>
                      <div className="measurement-signature-line"></div>
                      <p className="measurement-signature-text">Authorized Signature</p>
                    </div>

                    <button
                      className="measurement-preview-download-btn measurement-preview-btn"
                      onClick={handleDownloadClick}
                    >
                      <Download size={12} /> Download
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {showPreview && (
        <div className="measurement-preview-modal-overlay">
          <div className="measurement-preview-modal-content">
            <div className="measurement-preview-modal-header">
              <h3 className="measurement-preview-modal-title">
                Meter Report Original - {normalizedUOM || "Unknown UOM"} ({expectedFlag || "N/A"})
              </h3>
              <div style={{ display: "flex", gap: "8px" }}>
                <button
                  className="measurement-preview-download-btn"
                  onClick={handleDownloadClick}
                  disabled={!canPrintReport}
                  style={{
                    backgroundColor: canPrintReport ? "#2563eb" : "#94a3b8",
                    cursor: canPrintReport ? "pointer" : "not-allowed",
                    opacity: canPrintReport ? 1 : 0.6,
                  }}
                >
                  <Download size={14} /> Print
                </button>
                <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>
                  ×
                </button>
              </div>
            </div>

            <div className="measurement-preview-content">
              <div className="measurement-preview-report-header">
                <h1 className="measurement-preview-report-title">Bellary Infrastructure Pvt Ltd</h1>
              </div>

              <div className="measurement-preview-project-info">
                {clientName && <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">Client Name:</span><span className="measurement-preview-info-value">{clientName}</span></div>}
                <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">Work Order:</span><span className="measurement-preview-info-value">{workOrder || "-"}</span></div>
                <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">Department:</span><span className="measurement-preview-info-value">{department || "-"}</span></div>
                <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">RA No:</span><span className="measurement-preview-info-value">{raNo || "-"}</span></div>
                <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">Service Description:</span><span className="measurement-preview-info-value">{serviceDescription || "-"}</span></div>
                <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">UOM:</span><span className="measurement-preview-info-value">{normalizedUOM || "-"}</span></div>
                <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">Name of Work:</span><span className="measurement-preview-info-value">{nameOfWork}</span></div>
                <div className="measurement-preview-info-row"><span className="measurement-preview-info-label">Report Date:</span><span className="measurement-preview-info-value">{reportDate}</span></div>
              </div>

              <div className="measurement-preview-table-container">
                <table className="measurement-preview-table">
                  <thead><tr>{dynamicHeaders.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                  <tbody>{renderGroupedTableBody()}</tbody>
                </table>
              </div>

              <div className="measurement-preview-signature">
                <div className="measurement-preview-signature-company">For Bellary Infrastructure Pvt Ltd</div>
                <div className="measurement-preview-signature-line"></div>
                <div className="measurement-preview-signature-text">Authorized Signature</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAccessPopup && (
        <div className="restricted-overlay">
          <div className="restricted-popup">
            <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
            <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
              Your role is <strong>{userRole || "read-only"}</strong>.<br />
              You don’t have permission to download or print this report.
            </p>
            <button onClick={() => setShowAccessPopup(false)} className="setshowsuccess_popup">
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportTemplateMeterOriginal;