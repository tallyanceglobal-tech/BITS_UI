import { useState, useEffect, useRef } from "react";
import {
  ChevronDown, Search, X, Filter, ArrowLeft, Eye,
  Download, Plus, Trash2, FileText
} from "lucide-react";
import { VscListUnordered } from "react-icons/vsc";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import api from "../config/apiinstance.js";
import API_NATURAL from "../config/api.js";
import InspectionReportTable from "../InspectionReportComponent/inspectiontable.jsx";
import InspectionSubmit from "../InspectionReportComponent/inspectionsubmit.jsx";
import "../ReportsNewComponent/reportdesignorder.css";
import "../ReportsNewComponent/inspectionreport.css";

const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0`;

// ─── Small reusable form fields ───────────────────────────────────────────────
const FreeInput = ({ label, value, onChange, placeholder, type = "text", fullWidth = false }) => (
  <div className={`ir-field${fullWidth ? " ir-field-full" : ""}`}>
    <label className="ir-field-label">{label}</label>
    <input
      type={type}
      className="ir-field-input"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
    />
  </div>
);

const FreeTextarea = ({ label, value, onChange, placeholder, rows = 2 }) => (
  <div className="ir-field ir-field-full">
    <label className="ir-field-label">{label}</label>
    <textarea
      className="ir-field-textarea"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
    />
  </div>
);

const SectionCard = ({ title, children }) => (
  <div className="ir-section-card">
    <div className="ir-section-title">{title}</div>
    <div className="ir-section-body">{children}</div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────
const InspectionReport = ({ onBack }) => {
  // PDF hidden ref (used by action-bar download button)
  const pdfHiddenRef = useRef(null);

  // ── UI state ────────────────────────────────────────────────────────────────
  const [tableLoading, setTableLoading] = useState(false);
  const [showTable, setShowTable]       = useState(false);
  const [showPreview, setShowPreview]   = useState(false);

  // ── Filter selections ────────────────────────────────────────────────────────
  const [selectedClient, setSelectedClient]       = useState("");
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [autoProject, setAutoProject]             = useState("");
  const [autoDepartment, setAutoDepartment]       = useState("");
  const [selectedBuilding, setSelectedBuilding]   = useState([]);
  const [selectedDrawingNo, setSelectedDrawingNo] = useState([]);
  const [selectedMarkNo, setSelectedMarkNo]       = useState([]);
  const [markedQty, setMarkedQty]                 = useState(null);

  // ── Dropdown options ─────────────────────────────────────────────────────────
  const [clientOptions, setClientOptions]       = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [buildingOptions, setBuildingOptions]   = useState([]);
  const [drawingOptions, setDrawingOptions]     = useState([]);
  const [markOptions, setMarkOptions]           = useState([]);
  const [fileMetadata, setFileMetadata]         = useState(null);

  // ── Auto-calculated weights ───────────────────────────────────────────────────
  const [drgMarkWgtAuto, setDrgMarkWgtAuto]         = useState("");
  const [totalAsMadeAuto, setTotalAsMadeAuto]       = useState("");
  const [addlLessWgtAuto, setAddlLessWgtAuto]       = useState("");
  const [sessionCompareData, setSessionCompareData] = useState([]);

  // ── Dropdown open state ──────────────────────────────────────────────────────
  const [isClientOpen, setIsClientOpen] = useState(false);
  const [isWOOpen, setIsWOOpen]         = useState(false);
  const [isBldOpen, setIsBldOpen]       = useState(false);
  const [isDrwOpen, setIsDrwOpen]       = useState(false);
  const [isMrkOpen, setIsMrkOpen]       = useState(false);
  const [loadingWO, setLoadingWO]       = useState(false);

  // ── Dropdown refs (click-outside) ────────────────────────────────────────────
  const clientRef = useRef(null);
  const woRef     = useRef(null);
  const bldRef    = useRef(null);
  const drwRef    = useRef(null);
  const mrkRef    = useRef(null);

  const [reportPrefix,  setReportPrefix]  = useState("");
const [nextSequence,  setNextSequence]  = useState(1);
const [fetchingSeq,   setFetchingSeq]   = useState(false);

  // ── Dimension table rows ─────────────────────────────────────────────────────
  const [dimensionRows, setDimensionRows] = useState([
    { id: 1, description: "", required: "", actual: "", changeOfSection: "No", asPerDrg: "", sectionUsed: "" }
  ]);
  const [nextId, setNextId] = useState(2);

  // ── Report form fields ───────────────────────────────────────────────────────
  const [inspectionReportNumber, setInspectionReportNumber] = useState("");
  const [reportDate, setReportDate]   = useState(new Date().toISOString().split("T")[0]);
  const [sheet, setSheet]             = useState("");
  const [rev, setRev]                 = useState("0");
  const [asPerDrgQty, setAsPerDrgQty] = useState("");
  const [prevCleared, setPrevCleared] = useState("");
  const [offeredQty, setOfferedQty]   = useState("");
  const [cumCleared, setCumCleared]   = useState("");

  // Stage 2
  const [changeOfSec, setChangeOfSec]           = useState("");
  const [drgRevNo, setDrgRevNo]                 = useState("");
  const [designCsApproval, setDesignCsApproval] = useState("");
  const [csApproval, setCsApproval]             = useState("");
  const [secAsPerDrg, setSecAsPerDrg]           = useState("");
  const [secUsed, setSecUsed]                   = useState("");

  // Stage 3 — Welding
  const [plateAsPerDrg, setPlateAsPerDrg] = useState("");
  const [plateActual, setPlateActual]     = useState("");
  const [buttAsPerDrg, setButtAsPerDrg]   = useState("");
  const [buttActual, setButtActual]       = useState("");

  // Stage 5-7
  const [stage5, setStage5]     = useState("");
  const [s6Spec, setS6Spec]     = useState("");
  const [s6Actual, setS6Actual] = useState("");
  const [p1, setP1] = useState(""); const [p2, setP2] = useState("");
  const [pf, setPf] = useState(""); const [a1, setA1] = useState("");
  const [a2, setA2] = useState(""); const [af, setAf] = useState("");
  const [pt, setPt] = useState("");

  // Observations / remarks
  const [obsDim, setObsDim]         = useState("");
  const [obsWeld, setObsWeld]       = useState("");
  const [obsFin, setObsFin]         = useState("");
  const [obsPaint, setObsPaint]     = useState("");
  const [remarks, setRemarks]       = useState("");
  const [conclusion, setConclusion] = useState("");

  // ── Click-outside closes dropdowns ──────────────────────────────────────────
  useEffect(() => {
    const handleClickOutside = e => {
      if (clientRef.current && !clientRef.current.contains(e.target)) setIsClientOpen(false);
      if (woRef.current  && !woRef.current.contains(e.target))        setIsWOOpen(false);
      if (bldRef.current && !bldRef.current.contains(e.target))       setIsBldOpen(false);
      if (drwRef.current && !drwRef.current.contains(e.target))       setIsDrwOpen(false);
      if (mrkRef.current && !mrkRef.current.contains(e.target))       setIsMrkOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // ── Load clients ─────────────────────────────────────────────────────────────
  useEffect(() => {
    api.get(`${API_BASE}/getDistinctPlantLocationsAsClients/details`)
      .then(r => setClientOptions((r.data || []).map(v => ({ value: v, label: v }))))
      .catch(() => setClientOptions([]));
  }, []);

  // ── Load work orders when client changes ──────────────────────────────────────
  useEffect(() => {
    if (!selectedClient) {
      setWorkOrderOptions([]);
      setSelectedWorkOrder([]);
      return;
    }
    setLoadingWO(true);
    api.get(`${API_BASE}/getWorkOrdersByPlantLocation/details?plantLocation=${encodeURIComponent(selectedClient)}`)
      .then(r => setWorkOrderOptions((r.data || []).map(v => ({ value: v, label: v }))))
      .catch(() => setWorkOrderOptions([]))
      .finally(() => setLoadingWO(false));
    setSelectedWorkOrder([]);
    setAutoProject(""); setAutoDepartment("");
    setSelectedBuilding([]); setSelectedDrawingNo([]); setSelectedMarkNo([]);
    setBuildingOptions([]); setDrawingOptions([]); setMarkOptions([]);
    setMarkedQty(null); setDrgMarkWgtAuto(""); setTotalAsMadeAuto("");
    setAddlLessWgtAuto(""); setSessionCompareData([]);
  }, [selectedClient]);

  // ── Load project/building when work order changes ─────────────────────────────
  useEffect(() => {
    if (!selectedWorkOrder.length) {
      setAutoProject(""); setAutoDepartment("");
      setBuildingOptions([]); setSelectedBuilding([]);
      setSelectedDrawingNo([]); setSelectedMarkNo([]);
      return;
    }
    let alive = true;
    (async () => {
      const depts     = new Set();
      const buildings = new Set();
      for (const wo of selectedWorkOrder) {
        try {
          const encoded = btoa(wo);
          const r = await api.get(`${API_BASE}/getworkorder/base64/${encoded}`);
          if (r.data?.department) depts.add(r.data.department);
        } catch {}
        try {
          const r = await api.get(`${API_BASE}/getDistinctBuildingNamesByWorkOrder/details?workOrder=${encodeURIComponent(wo)}`);
          (r.data || []).forEach(b => buildings.add(b));
        } catch {}
      }
      if (!alive) return;
      const deptStr = [...depts].join(", ");
      setAutoDepartment(deptStr);
      setAutoProject(deptStr);
      setBuildingOptions([...buildings].map(v => ({ value: v, label: v })));
    })();
    setSelectedBuilding([]); setSelectedDrawingNo([]); setSelectedMarkNo([]);
    setDrawingOptions([]); setMarkOptions([]);
    setMarkedQty(null); setDrgMarkWgtAuto(""); setTotalAsMadeAuto("");
    setAddlLessWgtAuto(""); setSessionCompareData([]);
    return () => { alive = false; };
  }, [selectedWorkOrder]);

  // ── Load drawings when building changes ───────────────────────────────────────
  useEffect(() => {
    if (!selectedBuilding.length || !selectedWorkOrder.length) {
      setDrawingOptions([]); setSelectedDrawingNo([]); setSelectedMarkNo([]);
      return;
    }
    let alive = true;
    (async () => {
      const drawings = new Set();
      for (const wo of selectedWorkOrder) {
        for (const bld of selectedBuilding) {
          try {
            const r = await api.get(`${API_BASE}/getDistinctDrawingNumbersByAttributes/details?workOrder=${encodeURIComponent(wo)}&buildingName=${encodeURIComponent(bld)}`);
            (r.data || []).forEach(d => drawings.add(d));
          } catch {}
        }
      }
      if (!alive) return;
      setDrawingOptions([...drawings].sort().map(v => ({ value: v, label: v })));
    })();
    setSelectedDrawingNo([]); setSelectedMarkNo([]); setMarkOptions([]);
    setMarkedQty(null); setDrgMarkWgtAuto(""); setTotalAsMadeAuto("");
    setAddlLessWgtAuto(""); setSessionCompareData([]);
    return () => { alive = false; };
  }, [selectedBuilding]);

  // ── Load mark nos when drawing changes ────────────────────────────────────────
  useEffect(() => {
    if (!selectedDrawingNo.length) {
      setMarkOptions([]); setSelectedMarkNo([]); setMarkedQty(null);
      return;
    }
    let alive = true;
    (async () => {
      const marks = new Set();
      for (const wo of selectedWorkOrder) {
        for (const bld of selectedBuilding) {
          for (const drw of selectedDrawingNo) {
            try {
              const r = await api.get(`${API_BASE}/getFabricationEntriesByMultipleFilters/details?workOrder=${encodeURIComponent(wo)}&buildingName=${encodeURIComponent(bld)}&drawingNo=${encodeURIComponent(drw)}`);
              (r.data?.data || []).forEach(e => { if (e.markNo) marks.add(e.markNo); });
            } catch {}
          }
        }
      }
      if (!alive) return;
      setMarkOptions([...marks].sort().map(v => ({ value: v, label: v })));
    })();
    setSelectedMarkNo([]); setMarkedQty(null);
    setDrgMarkWgtAuto(""); setTotalAsMadeAuto(""); setAddlLessWgtAuto(""); setSessionCompareData([]);
    return () => { alive = false; };
  }, [selectedDrawingNo]);

  // ── Load weights when mark no changes ────────────────────────────────────────
  useEffect(() => {
    if (!selectedMarkNo.length || !selectedWorkOrder.length) {
      setMarkedQty(null); setDrgMarkWgtAuto(""); setTotalAsMadeAuto(""); setAddlLessWgtAuto("");
      return;
    }
    let alive = true;
    (async () => {
      try {
        const wo = selectedWorkOrder[0];
        let orderId = null;
        try {
          const encoded = btoa(wo);
          const headerResp = await api.get(`${API_BASE}/getworkorder/base64/${encoded}`);
          orderId = headerResp.data?.orderId;
        } catch {}
        if (!orderId || !alive) return;

        const bitsResp   = await api.get(`${API_BASE}/getAllBitsDrawingEntries/details?page=0&size=10000`);
        const allBits    = bitsResp.data?.content || [];
        const bitsFiltered  = allBits.filter(e => e.attribute1V === wo && e.orderId === orderId);
        const markFiltered  = bitsFiltered.filter(e => selectedMarkNo.includes(e.markNo));

        if (markFiltered.length > 0) {
          const firstRow = markFiltered[0];
          if (alive) {
            setMarkedQty(firstRow.markedQty != null ? Number(firstRow.markedQty) : null);
            setDrgMarkWgtAuto(firstRow.totalMarkedWgt != null ? String(firstRow.totalMarkedWgt) : "");
          }
        } else if (bitsFiltered.length > 0) {
          const firstRow = bitsFiltered[0];
          if (alive) {
            setMarkedQty(firstRow.markedQty != null ? Number(firstRow.markedQty) : null);
            setDrgMarkWgtAuto(firstRow.totalMarkedWgt != null ? String(firstRow.totalMarkedWgt) : "");
          }
        }

        const fabResp    = await api.get(`${API_BASE}/getFabricationEntriesByOrderId/details?orderId=${orderId}`);
        const allFab     = fabResp.data?.data || [];
        const fabFiltered = allFab.filter(e => selectedMarkNo.includes(e.markNo));
        const fabData    = fabFiltered.length > 0 ? fabFiltered : allFab;
        let fabSum = 0;
        fabData.forEach(e => { fabSum += e.totalMarkedWgt ? Number(e.totalMarkedWgt) : 0; });

        if (alive) {
          setTotalAsMadeAuto(fabSum > 0 ? fabSum.toFixed(2) : "");
          const drgWgtNum = markFiltered.length > 0
            ? Number(markFiltered[0].totalMarkedWgt || 0)
            : (bitsFiltered.length > 0 ? Number(bitsFiltered[0].totalMarkedWgt || 0) : 0);
          const diff = drgWgtNum - fabSum;
          setAddlLessWgtAuto(diff !== 0 ? diff.toFixed(2) : "0.00");
        }
      } catch (err) {
        console.error("Error fetching weight data:", err);
      }
    })();
    return () => { alive = false; };
  }, [selectedMarkNo, selectedWorkOrder]);

  // ── Load section compare data when mark no changes ────────────────────────────
  useEffect(() => {
    if (!selectedMarkNo.length) {
      setSessionCompareData([]); setSecAsPerDrg(""); setSecUsed("");
      setDesignCsApproval(""); setCsApproval("");
      return;
    }
    api.get(`${API_BASE}/inspectionreportcompareapi?markNo=${encodeURIComponent(selectedMarkNo[0])}`)
      .then(r => {
        const data = r.data || [];
        setSessionCompareData(data);
        const asPerDrgVal = [...new Set(data.map(d => d.drawingSessionName).filter(Boolean))].join(", ");
        const secUsedVal  = [...new Set(data.map(d => d.fabricationSessionName).filter(Boolean))].join(", ");
        setSecAsPerDrg(asPerDrgVal);
        setSecUsed(secUsedVal);
        setDesignCsApproval(asPerDrgVal);
        setCsApproval(secUsedVal);
      })
      .catch(() => setSessionCompareData([]));
  }, [selectedMarkNo]);

  // ── Auto-extract sheet from drawing no ───────────────────────────────────────
  useEffect(() => {
    if (selectedDrawingNo.length > 0) {
      const drw   = selectedDrawingNo[0];
      const match = drw.match(/SHEET\s+(\d+\s+OF\s+\d+)/i);
      setSheet(match ? match[1] : "");
    }
  }, [selectedDrawingNo]);

  // ── Fetch next sequence whenever prefix changes ───────────────────────────────
useEffect(() => {
  if (!reportPrefix.trim()) {
    setInspectionReportNumber("");
    setNextSequence(1);
    return;
  }
  const prefix = reportPrefix.trim();
  setFetchingSeq(true);
  api.get(`${API_BASE}/getAllInspectionReports/details`)
    .then(r => {
      const list = Array.isArray(r.data)
        ? r.data
        : (r.data?.content || []);
      const matching = list.filter(item =>
        (item.inspectionReportNo || "").startsWith(prefix + "/")
      );
      setNextSequence(matching.length + 1);
    })
    .catch(() => setNextSequence(1))
    .finally(() => setFetchingSeq(false));
}, [reportPrefix]);

// ── Derive full Inspection Report Number from prefix + sequence ───────────────
useEffect(() => {
  if (!reportPrefix.trim()) { setInspectionReportNumber(""); return; }
  const seq = String(nextSequence).padStart(3, "0");
  setInspectionReportNumber(`${reportPrefix.trim()}/${seq}`);
}, [reportPrefix, nextSequence]);

// ── Auto-calc Cumulative Qty Cleared = Prev + Offered ────────────────────────
useEffect(() => {
  const prev    = parseInt(prevCleared, 10) || 0;
  const offered = parseInt(offeredQty,  10) || 0;
  // only write when at least one value exists
  if (prevCleared !== "" || offeredQty !== "") {
    setCumCleared(String(prev + offered));
  }
}, [prevCleared, offeredQty]);


  // ── Multi-select helper ───────────────────────────────────────────────────────
  const handleMultiSelect = (val, cur, setter, opts) => {
    if (val === "all") {
      setter(cur.length === opts.length ? [] : opts.map(o => o.value));
    } else {
      setter(cur.includes(val) ? cur.filter(v => v !== val) : [...cur, val]);
    }
  };

  // ── Search ───────────────────────────────────────────────────────────────────
  const canSearch = selectedClient && selectedWorkOrder.length && selectedDrawingNo.length && selectedMarkNo.length;

  const handleSearch = async () => {
    if (!canSearch) return;
    setTableLoading(true);
    setShowTable(true);
    setIsClientOpen(false); setIsWOOpen(false);
    setIsBldOpen(false);    setIsDrwOpen(false); setIsMrkOpen(false);
    try {
      const r = await api.get(
        `${API_BASE}/getFileMetadata/byWorkOrderAndPlantLocation?workOrder=${encodeURIComponent(selectedWorkOrder[0])}&plantLocation=${encodeURIComponent(selectedClient)}`
      );
      setFileMetadata(r.data || null);
    } catch {
      setFileMetadata(null);
    }
    setTableLoading(false);
  };

  // ── Clear everything ─────────────────────────────────────────────────────────
  const handleClear = () => {
    setShowTable(false); setShowPreview(false); setFileMetadata(null);
    setMarkedQty(null);
    setSelectedClient(""); setSelectedWorkOrder([]); setAutoProject(""); setAutoDepartment("");
    setSelectedBuilding([]); setSelectedDrawingNo([]); setSelectedMarkNo([]);
    setWorkOrderOptions([]); setBuildingOptions([]); setDrawingOptions([]); setMarkOptions([]);
    setDrgMarkWgtAuto(""); setTotalAsMadeAuto(""); setAddlLessWgtAuto(""); setSessionCompareData([]);
    setDimensionRows([{ id: 1, description: "", required: "", actual: "", changeOfSection: "No", asPerDrg: "", sectionUsed: "" }]);
    setNextId(2);
    setInspectionReportNumber(""); setReportDate(new Date().toISOString().split("T")[0]);
    setSheet(""); setRev("0"); setAsPerDrgQty(""); setPrevCleared(""); setOfferedQty(""); setCumCleared("");
    setChangeOfSec(""); setDrgRevNo(""); setDesignCsApproval(""); setCsApproval("");
    setSecAsPerDrg(""); setSecUsed(""); setPlateAsPerDrg(""); setPlateActual("");
    setButtAsPerDrg(""); setButtActual(""); setStage5(""); setS6Spec(""); setS6Actual("");
    setP1(""); setP2(""); setPf(""); setA1(""); setA2(""); setAf(""); setPt("");
    setObsDim(""); setObsWeld(""); setObsFin(""); setObsPaint(""); setRemarks(""); setConclusion("");
    setReportPrefix(""); setNextSequence(1); setFetchingSeq(false);
  };

  // ── Dimension row helpers ─────────────────────────────────────────────────────
  const addRow = () => {
    setDimensionRows(p => [...p, { id: nextId, description: "", required: "", actual: "", changeOfSection: "No", asPerDrg: "", sectionUsed: "" }]);
    setNextId(p => p + 1);
  };
  const updateRow = (id, field, val) =>
    setDimensionRows(p => p.map(r => r.id === id ? { ...r, [field]: val } : r));
  const removeRow = id => {
    if (dimensionRows.length <= 1) return;
    setDimensionRows(p => p.filter(r => r.id !== id));
  };

  // ── Active filters display ────────────────────────────────────────────────────
  const getFilters = () => {
    const f = [];
    if (selectedClient)           f.push({ label: "Client Name",  value: selectedClient });
    if (selectedWorkOrder.length) f.push({ label: "Work Order",   value: selectedWorkOrder.join(", ") });
    if (autoDepartment)           f.push({ label: "Department",   value: autoDepartment });
    if (selectedBuilding.length)  f.push({ label: "Building",     value: selectedBuilding.join(", ") });
    if (selectedDrawingNo.length) f.push({ label: "Drawing No",   value: selectedDrawingNo.join(", ") });
    if (selectedMarkNo.length)    f.push({ label: "Mark No",      value: selectedMarkNo.join(", ") });
    return f;
  };

  // ── Action-bar PDF download (hidden ref) ──────────────────────────────────────
  const doDownloadPDF = async (ref) => {
    const el = ref.current;
    if (!el) return;
    try {
      const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#fff", logging: false });
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pw  = pdf.internal.pageSize.getWidth();
      const ph  = pdf.internal.pageSize.getHeight();
      const iw  = pw - 20;
      const ih  = (canvas.height * iw) / canvas.width;
      let left = ih; let pos = 10;
      pdf.addImage(img, "PNG", 10, pos, iw, ih);
      left -= ph;
      while (left >= 0) {
        pos = left - ih;
        pdf.addPage();
        pdf.addImage(img, "PNG", 10, pos, iw, ih);
        left -= ph;
      }
      pdf.save(`Inspection-Report-${selectedWorkOrder[0] || reportDate}.pdf`);
    } catch (e) { console.error(e); }
  };

  // ── Report data object (passed to InspectionReportTable and InspectionSubmit) ──
  const reportData = {
    inspectionReportNumber,
    clientName:           selectedClient,
    project:              autoDepartment,
    drawingNo:            selectedDrawingNo.join(", "),
    location:             `${selectedBuilding.join(", ")}${autoDepartment ? " — " + autoDepartment : ""}`,
    sheet, rev,
    markNo:               selectedMarkNo.join(", "),
    date:                 reportDate,
    asPerDrgQty:          markedQty != null ? String(markedQty) : asPerDrgQty,
    previousClearedQty:   prevCleared,
    offeredQty,
    cumulativeQtyCleared: cumCleared,
    drgMarkWgt:           drgMarkWgtAuto,
    additionalLessWeight: addlLessWgtAuto,
    totalAsMade:          totalAsMadeAuto,
    dimensionRows,
    sectionChangePairs:   sessionCompareData.map(item => ({
      asPerDrg:    item.drawingSessionName,
      sectionUsed: item.fabricationSessionName,
    })),
    stage2: {
      changeOfSections: changeOfSec, designCsApproval, drgRevNo,
      csApprovalNoDate: csApproval, sectionAsPerDrg: secAsPerDrg, sectionUsed: secUsed,
      drgWt: drgMarkWgtAuto, actualWt: totalAsMadeAuto, diffOfWt: addlLessWgtAuto,
    },
    weldingRows: [
      { type: "PLATE EDGE", asPerDrg: plateAsPerDrg, actual: plateActual },
      { type: "BUTT WELD",  asPerDrg: buttAsPerDrg,  actual: buttActual  },
    ],
    stage5Nde:     stage5,
    stage6Surface: s6Spec,
    stage6Actual:  s6Actual,
    painting: { spec1: p1, spec2: p2, specFinal: pf, actual1: a1, actual2: a2, actualFinal: af, totalOpt: pt },
    obsDimensions: obsDim, obsWelding: obsWeld, obsFinishing: obsFin, obsPainting: obsPaint,
    remarks, conclusion,
  };

  // ── Multi-select dropdown ─────────────────────────────────────────────────────
  const MultiDrop = ({ label, refProp, isOpen, setOpen, selected, setter, opts, placeholder, disabled }) => (
    <div className="material_rose_giraffe_lition">
      <label>{label}</label>
      <div className="material_rose_monkey_lition" ref={refProp}>
        <div
          className="material_rose_cheetah_lition"
          onClick={() => { if (!disabled) setOpen(p => !p); }}
          tabIndex={0}
          onKeyDown={e => {
            if ((e.key === "Enter" || e.key === " ") && !disabled) { e.preventDefault(); setOpen(p => !p); }
            if (e.key === "Escape") setOpen(false);
          }}
          style={{ cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.55 : 1 }}
        >
          {selected.length === 0 ? placeholder : `${selected.length} selected`}
          <ChevronDown className="material_rose_snake_lition" />
        </div>
        {isOpen && !disabled && (
          <div className="material_rose_leopard_lition" onMouseDown={e => e.stopPropagation()}>
            <label className="material_rose_jaguar_lition" onMouseDown={e => e.stopPropagation()}>
              <input
                type="checkbox"
                checked={opts.length > 0 && selected.length === opts.length}
                onChange={() => handleMultiSelect("all", selected, setter, opts)}
              />
              <span>Select All</span>
            </label>
            {opts.map(o => (
              <label key={o.value} className="material_rose_jaguar_lition" onMouseDown={e => e.stopPropagation()}>
                <input
                  type="checkbox"
                  checked={selected.includes(o.value)}
                  onChange={() => handleMultiSelect(o.value, selected, setter, opts)}
                />
                <span>{o.label}</span>
              </label>
            ))}
            {opts.length === 0 && <div className="ir-no-opts">No options available</div>}
          </div>
        )}
      </div>
    </div>
  );

  // ── Render ────────────────────────────────────────────────────────────────────
  return (
    <div className="material_rose_tiger_lition">
      <div className="material_rose_deer_lition">

        {/* Header */}
        <div className="material_rose_panther_lition">
          <button className="material_rose_fox_lition" onClick={onBack}>
            <ArrowLeft size={20} style={{ color: "#fff" }} /><span>Back to Report Selection</span>
          </button>
          <div className="material_rose_bear_lition">
            <div className="material_rose_wolf_lition"><VscListUnordered /></div>
            <h2>Final Inspection Report</h2>
          </div>
        </div>

        <div className="material_rose_lion_lition">
          {/* ── Filter Bar ──────────────────────────────────────────────── */}
          <div className="material_rose_zebra_lition">

            {/* Client Name */}
            <div className="material_rose_giraffe_lition">
              <label>Client Name</label>
              <div className="material_rose_monkey_lition" ref={clientRef}>
                <div
                  className="material_rose_cheetah_lition"
                  onClick={() => setIsClientOpen(p => !p)}
                  tabIndex={0}
                  onKeyDown={e => {
                    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setIsClientOpen(p => !p); }
                    if (e.key === "Escape") setIsClientOpen(false);
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {selectedClient || "Select client..."}
                  <ChevronDown className="material_rose_snake_lition" />
                </div>
                {isClientOpen && (
                  <div className="material_rose_leopard_lition" onMouseDown={e => e.stopPropagation()}>
                    {clientOptions.map(o => (
                      <label key={o.value} className="material_rose_jaguar_lition" onMouseDown={e => e.stopPropagation()}>
                        <input
                          type="radio"
                          name="irClient"
                          checked={selectedClient === o.value}
                          onChange={() => { setSelectedClient(o.value); setIsClientOpen(false); }}
                        />
                        <span>{o.label}</span>
                      </label>
                    ))}
                    {clientOptions.length === 0 && <div className="ir-no-opts">No clients found</div>}
                  </div>
                )}
              </div>
            </div>

            <MultiDrop
              label="Work Order" refProp={woRef} isOpen={isWOOpen} setOpen={setIsWOOpen}
              selected={selectedWorkOrder} setter={setSelectedWorkOrder} opts={workOrderOptions}
              placeholder={loadingWO ? "Loading..." : "Choose work order..."}
              disabled={!selectedClient || loadingWO}
            />

            <div className="material_rose_giraffe_lition">
              <label>Project / Department</label>
              <div className="ir-auto-field">
                {autoDepartment || <span className="ir-auto-placeholder">Auto from work order...</span>}
              </div>
            </div>

            <MultiDrop
              label="Building Name" refProp={bldRef} isOpen={isBldOpen} setOpen={setIsBldOpen}
              selected={selectedBuilding} setter={setSelectedBuilding} opts={buildingOptions}
              placeholder="Choose building..." disabled={!selectedWorkOrder.length}
            />

            <MultiDrop
              label="Drawing No" refProp={drwRef} isOpen={isDrwOpen} setOpen={setIsDrwOpen}
              selected={selectedDrawingNo} setter={setSelectedDrawingNo} opts={drawingOptions}
              placeholder="Choose drawing..." disabled={!selectedBuilding.length}
            />

            {/* Mark No */}
            <div className="material_rose_giraffe_lition">
              <label>Mark No</label>
              <div className="ir-mark-row">
                <div className="material_rose_monkey_lition" ref={mrkRef} style={{ flex: 1 }}>
                  <div
                    className="material_rose_cheetah_lition"
                    onClick={() => { if (selectedDrawingNo.length) setIsMrkOpen(p => !p); }}
                    tabIndex={0}
                    onKeyDown={e => {
                      if ((e.key === "Enter" || e.key === " ") && selectedDrawingNo.length) { e.preventDefault(); setIsMrkOpen(p => !p); }
                      if (e.key === "Escape") setIsMrkOpen(false);
                    }}
                    style={{ cursor: !selectedDrawingNo.length ? "not-allowed" : "pointer", opacity: !selectedDrawingNo.length ? 0.55 : 1 }}
                  >
                    {selectedMarkNo.length === 0 ? "Choose mark..." : `${selectedMarkNo.length} selected`}
                    <ChevronDown className="material_rose_snake_lition" />
                  </div>
                  {isMrkOpen && selectedDrawingNo.length > 0 && (
                    <div className="material_rose_leopard_lition" onMouseDown={e => e.stopPropagation()}>
                      <label className="material_rose_jaguar_lition" onMouseDown={e => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={markOptions.length > 0 && selectedMarkNo.length === markOptions.length}
                          onChange={() => handleMultiSelect("all", selectedMarkNo, setSelectedMarkNo, markOptions)}
                        />
                        <span>Select All</span>
                      </label>
                      {markOptions.map(o => (
                        <label key={o.value} className="material_rose_jaguar_lition" onMouseDown={e => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={selectedMarkNo.includes(o.value)}
                            onChange={() => handleMultiSelect(o.value, selectedMarkNo, setSelectedMarkNo, markOptions)}
                          />
                          <span>{o.label}</span>
                        </label>
                      ))}
                      {markOptions.length === 0 && <div className="ir-no-opts">No marks found</div>}
                    </div>
                  )}
                </div>
                {markedQty !== null && (
                  <div className="ir-qty-badge">
                    <span>Marked Qty</span>
                    <strong>{markedQty}</strong>
                  </div>
                )}
              </div>
            </div>

            {/* Search / Clear / Preview buttons */}
            <div className="material_rose_crocodile_lition">
              <button className="material_rose_rhino_lition" onClick={handleSearch} disabled={!canSearch}>
                <Search size={14} /> Search
              </button>
              {showTable && (
                <button className="material_rose_hippo_lition" onClick={handleClear}>
                  <X size={14} /> Clear
                </button>
              )}
              {showTable && (
                <button className="material_rose_kangaroo_lition" onClick={() => setShowPreview(true)}>
                  <Eye size={14} /> Preview
                </button>
              )}
            </div>
          </div>

          {/* Active filters */}
          {showTable && getFilters().length > 0 && (
            <div className="material_rose_wolverine_lition">
              <div className="material_rose_eagle_lition_filters"><Filter size={16} /><span>Active Filters</span></div>
              <div className="material_rose_hawk_lition_filters">
                {getFilters().map((f, i) => (
                  <div key={i} className="material_rose_lynx_lition">
                    <span className="material_rose_cheetah_lition_filter">{f.label}:</span>
                    <span className="material_rose_jaguar_lition_filter">{f.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Main Content Area ────────────────────────────────────────── */}
          {showTable && (
            <div className="material_rose_koala_lition">
              {tableLoading ? (
                <div className="material_rose_octopus_lition">
                  <div className="material_rose_jellyfish_lition"></div>
                  <span>Loading data...</span>
                </div>
              ) : (
                <div className="ir-content-area">

                  {/* Action Bar */}
                  <div className="ir-action-bar">
                    <span className="ir-action-title">Final Inspection Report</span>
                    <div className="ir-action-btns">
                      <button className="ir-btn-preview" onClick={() => setShowPreview(true)}>
                        <Eye size={14} /> Preview
                      </button>
                      <button className="ir-btn-download" onClick={() => doDownloadPDF(pdfHiddenRef)}>
                        <Download size={14} /> Download PDF
                      </button>
                    </div>
                  </div>

                  {/* Meta strip */}
                  <div className="ir-report-meta-strip">
                    {[
                      { label: "CLIENT",     value: selectedClient },
                      { label: "DEPARTMENT", value: autoDepartment || "—" },
                      { label: "BUILDING",   value: selectedBuilding.join(", ") || "—" },
                      { label: "DRAWING NO", value: selectedDrawingNo.join(", ") || "—" },
                      { label: "MARK NO",    value: selectedMarkNo.join(", ") || "—" },
                    ].map(m => (
                      <div className="ir-meta-item" key={m.label}>
                        <span className="ir-meta-label">{m.label}</span>
                        <span className="ir-meta-value">{m.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Weights strip */}
                  {(drgMarkWgtAuto || totalAsMadeAuto) && (
                    <div className="ir-weights-strip">
                      <div className="ir-wgt-card">
                        <span className="ir-wgt-label">Drg Mark Wgt (kgs)</span>
                        <span className="ir-wgt-val">{drgMarkWgtAuto || "—"}</span>
                      </div>
                      <div className="ir-wgt-card ir-wgt-card-mid">
                        <span className="ir-wgt-label">Total As Made (kgs)</span>
                        <span className="ir-wgt-val">{totalAsMadeAuto || "—"}</span>
                      </div>
                      <div className="ir-wgt-card ir-wgt-card-diff">
                        <span className="ir-wgt-label">Addl / Less Weight</span>
                        <span className="ir-wgt-val">{addlLessWgtAuto || "—"}</span>
                      </div>
                    </div>
                  )}

                  {/* Section compare data */}
                  {/* {sessionCompareData.length > 0 && (
                    <SectionCard title="Section Changes — AS PER DRG vs SECTION USED">
                      <div className="ir-section-change-grid">
                        <div className="ir-sc-header">
                          <div className="ir-sc-col-label">AS PER DRG</div>
                          <div className="ir-sc-col-label">SECTION USED</div>
                        </div>
                        <div className="ir-sc-body">
                          {sessionCompareData.map((item, idx) => (
                            <div key={idx} className="ir-sc-row">
                              <div className="ir-sc-cell">{item.drawingSessionName || "—"}</div>
                              <div className="ir-sc-divider">→</div>
                              <div className="ir-sc-cell ir-sc-cell-right">{item.fabricationSessionName || "—"}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </SectionCard>
                  )} */}

                  {/* Existing attached doc metadata */}
                  {fileMetadata && (
                    <div className="ir-file-box">
                      <div className="ir-file-box-header">
                        <FileText size={14} /> Attached Document (from Work Order)
                      </div>
                      <div className="ir-file-box-body">
                        <span className="ir-file-name">{fileMetadata.fileName}</span>
                        <div className="ir-file-links">
                          <a href={fileMetadata.viewUrl}     target="_blank" rel="noopener noreferrer" className="ir-file-link">View</a>
                          <a href={fileMetadata.downloadUrl} className="ir-file-link ir-file-link-dl">Download</a>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── Inspection Report Number ────────────────────────── */}
                  <SectionCard title="Inspection Report Number">
  <div className="ir-grid">
    <FreeInput
      label="Report Prefix *"
      value={reportPrefix}
      onChange={setReportPrefix}
      placeholder="e.g. SMS4 / BIPL / CB"
    />
    <div className="ir-field">
      <label className="ir-field-label">
        Auto-Generated Report Number
      </label>
      <div
        className="ir-readonly-val"
        style={{
          fontWeight: 600,
          letterSpacing: "0.03em",
          color: inspectionReportNumber ? "#22c55e" : "#94a3b8",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}
      >
        {fetchingSeq ? (
          <span style={{ color: "#94a3b8", fontWeight: 400 }}>
            Checking sequence…
          </span>
        ) : inspectionReportNumber ? (
          inspectionReportNumber
        ) : (
          <span style={{ color: "#94a3b8", fontWeight: 400 }}>
            Enter a prefix above…
          </span>
        )}
      </div>
    </div>
  </div>
</SectionCard>

                  {/* ── Stage 1 — Dimension Inspection ─────────────────── */}
                  <SectionCard title="Stage 1 — Dimension Inspection">
                    <div className="ir-dim-table-wrap">
                      <table className="ir-dim-table">
                        <thead>
                          <tr>
                            <th>SL.NO</th>
                            <th>SECTION / DESCRIPTION</th>
                            <th>REQUIRED DIMENSION IN MM</th>
                            <th>ACTUAL DIMENSION IN MM</th>
                            <th colSpan="3">
                              CHANGE OF SECTION YES / NO
                              <div style={{ display: "flex", justifyContent: "space-around", marginTop: "4px", fontWeight: "normal", fontSize: "11px" }}>
                                <span>AS PER DRG</span><span>SECTION USED</span>
                              </div>
                            </th>
                            <th></th>
                          </tr>
                        </thead>
                    <tbody>
  {/* ── Editable user rows ────────────────────────────── */}
  {dimensionRows.map((row, idx) => (
    <tr key={row.id} className="ir-dim-row">
      {/* SL.NO */}
      <td className="ir-dim-sl">{idx + 1}</td>

      {/* SECTION / DESCRIPTION */}
      <td>
        <input
          className="ir-dim-input"
          value={row.description}
          placeholder="Section / description"
          onChange={e => updateRow(row.id, "description", e.target.value)}
        />
      </td>

      {/* REQUIRED DIMENSION */}
      <td>
        <input
          className="ir-dim-input ir-dim-input-sm"
          value={row.required}
          placeholder="e.g. 14000"
          onChange={e => updateRow(row.id, "required", e.target.value)}
        />
      </td>

      {/* ACTUAL DIMENSION */}
      <td>
        <input
          className="ir-dim-input ir-dim-input-sm"
          value={row.actual}
          placeholder="e.g. 14031"
          onChange={e => updateRow(row.id, "actual", e.target.value)}
        />
      </td>

      {/* CHANGE OF SECTION — empty, no select */}
      <td style={{ background: "#fff", border: "1px solid #e5e7eb" }} />

      {/* AS PER DRG — empty, no input */}
      <td style={{ background: "#fff", border: "1px solid #e5e7eb" }} />

      {/* SECTION USED — empty, no input */}
      <td style={{ background: "#fff", border: "1px solid #e5e7eb" }} />

      {/* DELETE */}
      <td>
        <button
          className="ir-remove-btn"
          onClick={() => removeRow(row.id)}
          disabled={dimensionRows.length <= 1}
        >
          <Trash2 size={13} />
        </button>
      </td>
    </tr>
  ))}

  {/* ── API section-change rows ─────────────────────────
      Left 5 cols → one merged cell with + Add New Row
      Right 2 cols → AS PER DRG data + SECTION USED data   */}
  {sessionCompareData.length > 0 && sessionCompareData.map((item, idx) => (
    <tr key={`api-${idx}`}>

      {/* Merged left cell — only on first API row, spans all API rows */}
      {idx === 0 && (
        <td
          colSpan={5}
          rowSpan={sessionCompareData.length}
          style={{
            background: "#fff",
            border: "none",
            verticalAlign: "middle",
            textAlign: "center",
            padding: "20px 12px",
          }}
        >
          <button
            className="ir-add-row-btn"
            onClick={addRow}
            style={{ margin: "0 auto" }}
          >
            <Plus size={13} /> Add New Row
          </button>
        </td>
      )}

      {/* AS PER DRG — black text, white bg, light border */}
      <td
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          borderLeft: "2px solid #d1d5db",
          color: "#111827",
          fontWeight: 500,
          fontSize: "12px",
          padding: "7px 10px",
          verticalAlign: "middle",
        }}
      >
        {item.drawingSessionName || ""}
      </td>

      {/* SECTION USED — black text, white bg, light border */}
      <td
        style={{
          background: "#fff",
          border: "1px solid #e5e7eb",
          color: "#111827",
          fontWeight: 500,
          fontSize: "12px",
          padding: "7px 10px",
          verticalAlign: "middle",
        }}
      >
        {item.fabricationSessionName || ""}
      </td>

      {/* Delete col — blank */}
      <td style={{ background: "#fff", border: "none" }} />
    </tr>
  ))}
</tbody>
                      </table>
                    </div>
                    {/* <button className="ir-add-row-btn" onClick={addRow}>
                      <Plus size={13} /> Add New Row
                    </button> */}
                  </SectionCard>

                  {/* ── Header Information ──────────────────────────────── */}
                  <SectionCard title="Header Information">
                    <div className="ir-grid">
                      <FreeInput label="Date"                   value={reportDate}  onChange={setReportDate}  type="date" />
                      <FreeInput label="Sheet"                  value={sheet}       onChange={setSheet}       placeholder="e.g. 1 OF 4" />
                      <FreeInput label="Rev"                    value={rev}         onChange={setRev}         placeholder="e.g. 0" />
                      <FreeInput label="As Per Drg Qty"         value={markedQty != null ? String(markedQty) : asPerDrgQty} onChange={setAsPerDrgQty} placeholder="e.g. 51 Nos" />
                      <FreeInput label="Previous Cleared Qty"   value={prevCleared} onChange={setPrevCleared} placeholder="—" />
                      <FreeInput label="Offered Qty"            value={offeredQty}  onChange={setOfferedQty}  placeholder="e.g. 1 Nos" />
                     <div className="ir-field">
  <label className="ir-field-label">Cumulative Qty Cleared</label>
  <div
    className="ir-readonly-val"
    style={{ fontWeight: 600, color: cumCleared ? "#38bdf8" : "#94a3b8" }}
  >
    {cumCleared !== ""
      ? `${cumCleared}`
      : <span style={{ color: "#94a3b8", fontWeight: 400 }}>
          Auto = Prev Cleared + Offered Qty
        </span>}
  </div>
</div>
                    </div>
                  </SectionCard>

                  {/* ── Weights (auto) ──────────────────────────────────── */}
                  <SectionCard title="Weights (kgs) — Auto Calculated">
                    <div className="ir-grid">
                      {[
                        { label: "Drg Mark Weight (from Bits Drawing Entry)",           val: drgMarkWgtAuto },
                        { label: "Total As Made (Sum from Fabrication Entry)",          val: totalAsMadeAuto },
                        { label: "Addl / Less Weight (Drg Mark Wgt − Total As Made)",  val: addlLessWgtAuto },
                      ].map(({ label, val }) => (
                        <div className="ir-field" key={label}>
                          <label className="ir-field-label">{label}</label>
                          <div className="ir-readonly-val">
                            {val || <span style={{ color: "#94a3b8" }}>Auto-calculated</span>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </SectionCard>

                  {/* ── Stage 2 — Change of Sections ───────────────────── */}
                  <SectionCard title="Stage 2 — Change of Sections / CS Approval">
                    <div className="ir-grid">
                      <FreeInput label="Change of Sections" value={changeOfSec}  onChange={setChangeOfSec} placeholder="Yes / No" />
                      <div className="ir-field">
                        <label className="ir-field-label">Design / CS Approval (AS PER DRG Session)</label>
                        <div className="ir-readonly-val">{designCsApproval || <span style={{ color: "#94a3b8" }}>Auto from API</span>}</div>
                      </div>
                      <FreeInput label="Drg Rev No" value={drgRevNo} onChange={setDrgRevNo} placeholder="e.g. Rev 0" />
                      <div className="ir-field">
                        <label className="ir-field-label">CS Approval No / Date (Section Used Session)</label>
                        <div className="ir-readonly-val">{csApproval || <span style={{ color: "#94a3b8" }}>Auto from API</span>}</div>
                      </div>
                      <div className="ir-field">
                        <label className="ir-field-label">Section As Per Drg</label>
                        <div className="ir-readonly-val">{secAsPerDrg || <span style={{ color: "#94a3b8" }}>Auto from API</span>}</div>
                      </div>
                      <div className="ir-field">
                        <label className="ir-field-label">Section Used</label>
                        <div className="ir-readonly-val">{secUsed || <span style={{ color: "#94a3b8" }}>Auto from API</span>}</div>
                      </div>
                      <div className="ir-field">
                        <label className="ir-field-label">Drg Wt (kgs)</label>
                        <div className="ir-readonly-val">{drgMarkWgtAuto || <span style={{ color: "#94a3b8" }}>Auto-calculated</span>}</div>
                      </div>
                      <div className="ir-field">
                        <label className="ir-field-label">Actual Wt (kgs)</label>
                        <div className="ir-readonly-val">{totalAsMadeAuto || <span style={{ color: "#94a3b8" }}>Auto-calculated</span>}</div>
                      </div>
                      <div className="ir-field">
                        <label className="ir-field-label">Diff of Wt (kgs)</label>
                        <div className="ir-readonly-val">{addlLessWgtAuto || <span style={{ color: "#94a3b8" }}>Auto-calculated</span>}</div>
                      </div>
                    </div>
                  </SectionCard>

                  {/* ── Stage 3 — Welding ───────────────────────────────── */}
                  <SectionCard title="Stage 3 — Welding">
                    <div className="ir-grid">
                      <FreeInput label="Plate Edge — As Per Drg" value={plateAsPerDrg} onChange={setPlateAsPerDrg} placeholder="e.g. NA" />
                      <FreeInput label="Plate Edge — Actual"     value={plateActual}   onChange={setPlateActual}   placeholder="e.g. NA" />
                      <FreeInput label="Butt Weld — As Per Drg"  value={buttAsPerDrg}  onChange={setButtAsPerDrg}  placeholder="e.g. NA" />
                      <FreeInput label="Butt Weld — Actual"      value={buttActual}    onChange={setButtActual}    placeholder="e.g. NA" />
                    </div>
                  </SectionCard>

                  {/* ── Stage 5 — NDE ───────────────────────────────────── */}
                  <SectionCard title="Stage 5 — NDE">
                    <div className="ir-grid">
                      <FreeInput label="NDE Method" value={stage5} onChange={setStage5} placeholder="e.g. DPT/UT/PHASED ARRAY/MPT" fullWidth />
                    </div>
                  </SectionCard>

                  {/* ── Stage 6 — Surface Cleaning ──────────────────────── */}
                  <SectionCard title="Stage 6 — Surface Cleaning">
                    <div className="ir-grid">
                      <FreeInput label="As Per Spec"   value={s6Spec}   onChange={setS6Spec}   placeholder="e.g. AS PER SPEC/P.D. WRS BRUSH" />
                      <FreeInput label="Actual Method" value={s6Actual} onChange={setS6Actual} placeholder="e.g. WING BRUSH/BLASTING" />
                    </div>
                  </SectionCard>

                  {/* ── Stage 7 — Painting ──────────────────────────────── */}
                  <SectionCard title="Stage 7 — Painting">
                    <div className="ir-grid">
                      <FreeInput label="1st Coat Spec (Micron)"    value={p1} onChange={setP1} placeholder="e.g. 28" />
                      <FreeInput label="2nd Coat Spec (Micron)"    value={p2} onChange={setP2} placeholder="e.g. 48" />
                      <FreeInput label="Final Coat Spec (Micron)"  value={pf} onChange={setPf} placeholder="e.g. 110" />
                      <FreeInput label="1st Coat Actual (Micron)"  value={a1} onChange={setA1} placeholder="e.g. 30" />
                      <FreeInput label="2nd Coat Actual (Micron)"  value={a2} onChange={setA2} placeholder="e.g. 50" />
                      <FreeInput label="Final Coat Actual (Micron)" value={af} onChange={setAf} placeholder="e.g. 110" />
                      <FreeInput label="Total OPT (Micron)"        value={pt} onChange={setPt} placeholder="e.g. (110) Micron" />
                    </div>
                  </SectionCard>

                  {/* ── Observations ────────────────────────────────────── */}
                  <SectionCard title="Observations">
                    <div className="ir-grid ir-grid-2">
                      <FreeTextarea label="1) Dimensions" value={obsDim}   onChange={setObsDim}   placeholder="Enter dimension observations..." />
                      <FreeTextarea label="2) Welding"    value={obsWeld}  onChange={setObsWeld}  placeholder="Enter welding observations..." />
                      <FreeTextarea label="3) Finishing"  value={obsFin}   onChange={setObsFin}   placeholder="Enter finishing observations..." />
                      <FreeTextarea label="4) Painting"   value={obsPaint} onChange={setObsPaint} placeholder="Enter painting observations..." />
                    </div>
                  </SectionCard>

                  {/* ── Remarks & Conclusion ─────────────────────────────── */}
                  <SectionCard title="Remarks & Conclusion">
                    <div className="ir-grid ir-grid-2">
                      <FreeTextarea label="Remarks"    value={remarks}    onChange={setRemarks}    placeholder="Enter remarks..."    rows={3} />
                      <FreeTextarea label="Conclusion" value={conclusion} onChange={setConclusion} placeholder="Enter conclusion..." rows={3} />
                    </div>
                  </SectionCard>

                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Hidden off-screen render for action-bar PDF download ───────────── */}
      {showTable && (
        <div style={{ position: "fixed", left: "-9999px", top: 0, width: "960px", zIndex: -1 }}>
          <InspectionReportTable data={reportData} contentRef={pdfHiddenRef} />
        </div>
      )}

      {/* ── InspectionSubmit: preview modal + DB submit + toast ─────────────── */}
      <InspectionSubmit
        showPreview={showPreview}
        setShowPreview={setShowPreview}
        reportData={reportData}
        inspectionReportNumber={inspectionReportNumber}
        selectedClient={selectedClient}
        selectedWorkOrder={selectedWorkOrder}
        autoDepartment={autoDepartment}
        selectedBuilding={selectedBuilding}
        selectedDrawingNo={selectedDrawingNo}
        selectedMarkNo={selectedMarkNo}
        drgMarkWgtAuto={drgMarkWgtAuto}
        totalAsMadeAuto={totalAsMadeAuto}
        prevCleared={prevCleared}
        offeredQty={offeredQty}
        cumCleared={cumCleared}
         onSubmitSuccess={() => setNextSequence(prev => prev + 1)} 
      />
    </div>
  );
};

export default InspectionReport;