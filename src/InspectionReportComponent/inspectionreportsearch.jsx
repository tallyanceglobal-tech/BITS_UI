import { useState, useRef, useEffect } from "react";
import { FiChevronLeft, FiChevronDown, FiX, FiSearch, FiDownload, FiFileText, FiAlertCircle, FiEye } from "react-icons/fi";
import api from "../config/apiinstance.js";
import API_NATURAL from "../config/api.js";

const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0`;

export default function InspectionReportSearch({ onBack }) {
  const [reportNumbers, setReportNumbers] = useState([]);
  const [loadingList, setLoadingList]     = useState(true);
  const [selected, setSelected]           = useState(null);
  const [open, setOpen]                   = useState(false);
  const [query, setQuery]                 = useState("");
  const [searching, setSearching]         = useState(false);
  const [result, setResult]               = useState(null);
  const [error, setError]                 = useState("");
  const [hovered, setHovered]             = useState(null);
  const [pdfBlobUrl, setPdfBlobUrl]       = useState(null);
  const [pdfLoading, setPdfLoading]       = useState(false);
  const [pdfError, setPdfError]           = useState("");
  const dropdownRef  = useRef(null);
  const prevBlobUrl  = useRef(null);

  useEffect(() => {
    api.get(`${API_BASE}/getAllInspectionReportNos`)
      .then(r => setReportNumbers((r.data || []).map(no => ({ label: no, value: no }))))
      .catch(() => setReportNumbers([]))
      .finally(() => setLoadingList(false));
  }, []);

  useEffect(() => {
    const h = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => () => { if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current); }, []);

  const filtered = reportNumbers.filter(r => r.label.toLowerCase().includes(query.toLowerCase()));

  const clearAll = () => { setSelected(null); setResult(null); setError(""); setPdfBlobUrl(null); setPdfError(""); };

  const handleSelect = (item) => { setSelected(item); setOpen(false); setQuery(""); setResult(null); setError(""); setPdfBlobUrl(null); setPdfError(""); };

  const fetchPdfBlob = async (url) => {
    setPdfLoading(true); setPdfError("");
    try {
      const resp = await fetch(url, { method: "GET" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const blob = await resp.blob();
      if (prevBlobUrl.current) URL.revokeObjectURL(prevBlobUrl.current);
      const blobUrl = URL.createObjectURL(blob);
      prevBlobUrl.current = blobUrl;
      setPdfBlobUrl(blobUrl);
    } catch {
      setPdfError("Preview unavailable. Use the download button to access the file.");
    } finally {
      setPdfLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!selected) return;
    setSearching(true); setResult(null); setError(""); setPdfBlobUrl(null); setPdfError("");
    try {
      const res  = await api.get(`${API_BASE}/getInspectionReport`, { params: { inspectionReportNo: selected.value } });
      const data = res.data;
      if (!data || !data.length) { setError("No report found for the selected report number."); return; }
      const report = data[0];
      setResult(report);
      if (report.inspectionReportUrl) fetchPdfBlob(report.inspectionReportUrl);
    } catch {
      setError("Failed to fetch report. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  const handleDownload = async () => {
    if (!result?.inspectionReportUrl) return;
    try {
      const resp = await fetch(result.inspectionReportUrl);
      if (!resp.ok) throw new Error();
      const blob = await resp.blob();
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = result.inspectionReportFileName || "inspection-report.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      const a    = document.createElement("a");
      a.href     = result.inspectionReportUrl;
      a.download = result.inspectionReportFileName || "inspection-report.pdf";
      a.click();
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'DM Sans','Segoe UI',sans-serif", display: "flex", flexDirection: "column" }}>

      <div style={{ background: "#fff", borderBottom: "1px solid #e2e8f0", padding: "0 24px", height: "54px", display: "flex", alignItems: "center", gap: "14px", flexShrink: 0, boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
        <button onClick={onBack}
          style={{ background: "none", border: "1px solid #e2e8f0", borderRadius: "7px", padding: "5px 11px", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", color: "#64748b", fontSize: "12px", fontWeight: "600", fontFamily: "inherit" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#93c5fd"; e.currentTarget.style.color = "#2563eb"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#64748b"; }}>
          <FiChevronLeft size={13} /> Back
        </button>
        <div style={{ width: "1px", height: "18px", background: "#e2e8f0" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "26px", height: "26px", borderRadius: "6px", background: "linear-gradient(135deg,#3b82f6,#1d4ed8)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <FiFileText size={12} color="#fff" />
          </div>
          <span style={{ fontSize: "13.5px", fontWeight: "700", color: "#0f172a" }}>Inspection Report Viewer</span>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>

        <div style={{ width: "320px", flexShrink: 0, background: "#fff", borderRight: "1px solid #e2e8f0", overflowY: "auto", display: "flex", flexDirection: "column" }}>
          <div style={{ padding: "18px 16px", flex: 1 }}>

            <div style={{ fontSize: "10px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: "7px" }}>Report Number</div>

            <div ref={dropdownRef} style={{ position: "relative", marginBottom: "10px" }}>
              <div onClick={() => { if (!loadingList) setOpen(p => !p); }}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", border: `1.5px solid ${open ? "#3b82f6" : "#e2e8f0"}`, borderRadius: "8px", padding: "8px 11px", cursor: loadingList ? "not-allowed" : "pointer", background: "#fafafa", userSelect: "none", transition: "border-color 0.15s", boxShadow: open ? "0 0 0 3px rgba(59,130,246,0.1)" : "none" }}>
                <span style={{ fontSize: "12.5px", color: selected ? "#0f172a" : "#94a3b8", fontWeight: selected ? "500" : "400", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "200px" }}>
                  {loadingList ? "Loading..." : selected ? selected.label : "Select report number..."}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
                  {selected && (
                    <div onMouseDown={e => { e.stopPropagation(); clearAll(); }} style={{ cursor: "pointer", display: "flex", padding: "2px", borderRadius: "3px" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <FiX size={11} color="#94a3b8" />
                    </div>
                  )}
                  <FiChevronDown size={12} color="#94a3b8" style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.15s" }} />
                </div>
              </div>

              {open && (
                <div style={{ position: "absolute", top: "calc(100% + 3px)", left: 0, right: 0, background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: "8px", zIndex: 300, boxShadow: "0 8px 32px rgba(0,0,0,0.1)", overflow: "hidden", maxHeight: "230px", display: "flex", flexDirection: "column" }}>
                  <div style={{ padding: "7px", borderBottom: "1px solid #f1f5f9" }}>
                    <input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search..."
                      onMouseDown={e => e.stopPropagation()}
                      style={{ width: "100%", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "5px", padding: "5px 9px", fontSize: "12px", color: "#0f172a", outline: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
                  </div>
                  <div style={{ overflowY: "auto", flex: 1 }}>
                    {filtered.length === 0 ? (
                      <div style={{ padding: "14px", textAlign: "center", fontSize: "12px", color: "#94a3b8" }}>No results</div>
                    ) : filtered.map((item, i) => (
                      <div key={item.value} onMouseDown={() => handleSelect(item)}
                        onMouseEnter={() => setHovered(item.value)} onMouseLeave={() => setHovered(null)}
                        style={{ padding: "8px 11px", cursor: "pointer", fontSize: "12.5px", fontWeight: "500", color: selected?.value === item.value ? "#1d4ed8" : "#334155", borderBottom: i < filtered.length - 1 ? "1px solid #f8fafc" : "none", background: selected?.value === item.value ? "#eff6ff" : hovered === item.value ? "#f8fafc" : "#fff", transition: "background 0.08s", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.label}</span>
                        {selected?.value === item.value && <div style={{ width: "5px", height: "5px", borderRadius: "50%", background: "#3b82f6", flexShrink: 0 }} />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button onClick={handleSearch} disabled={!selected || searching}
              style={{ width: "100%", background: selected && !searching ? "linear-gradient(135deg,#3b82f6,#1d4ed8)" : "#f1f5f9", color: selected && !searching ? "#fff" : "#94a3b8", border: "none", borderRadius: "8px", padding: "10px", fontSize: "12.5px", fontWeight: "600", cursor: selected && !searching ? "pointer" : "not-allowed", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", transition: "all 0.15s", boxShadow: selected && !searching ? "0 2px 8px rgba(59,130,246,0.3)" : "none" }}
              onMouseEnter={e => { if (selected && !searching) e.currentTarget.style.transform = "translateY(-1px)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; }}>
              {searching
                ? <><span style={{ width: "12px", height: "12px", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "irs-spin 0.7s linear infinite", display: "inline-block" }} /> Searching...</>
                : <><FiSearch size={12} /> Search Report</>}
            </button>

            {error && (
              <div style={{ marginTop: "10px", background: "#fef2f2", border: "1px solid #fecaca", borderRadius: "7px", padding: "9px 11px", display: "flex", alignItems: "flex-start", gap: "7px", animation: "irs-up 0.2s ease" }}>
                <FiAlertCircle size={13} color="#ef4444" style={{ flexShrink: 0, marginTop: "1px" }} />
                <span style={{ fontSize: "11.5px", color: "#dc2626", lineHeight: "1.5" }}>{error}</span>
              </div>
            )}

            {result && (
              <div style={{ marginTop: "18px" }}>
                <div style={{ fontSize: "10px", fontWeight: "700", color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.09em", marginBottom: "8px" }}>Report Info</div>

                <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "9px", overflow: "hidden", marginBottom: "10px" }}>
                  <div style={{ padding: "11px 13px", background: "linear-gradient(135deg,#eff6ff,#dbeafe)", borderBottom: "1px solid #bfdbfe", display: "flex", alignItems: "center", gap: "9px" }}>
                    <div style={{ width: "28px", height: "28px", borderRadius: "6px", background: "#fff", border: "1px solid #bfdbfe", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <FiFileText size={12} color="#3b82f6" />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: "12px", fontWeight: "700", color: "#1e40af", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{result.inspectionReportNo}</div>
                      <div style={{ fontSize: "10.5px", color: "#60a5fa", marginTop: "1px" }}>{result.inspectionReportType} • {result.clientName}</div>
                    </div>
                  </div>
                  {[
                    ["Work Order",   result.workOrder],
                    ["Building",     result.buildingName],
                    ["Mark No",      result.markNo],
                    ["Drg Wgt",      result.drawingMarkedWeight   ? `${result.drawingMarkedWeight} kgs`   : null],
                    ["As Made Wgt",  result.totalFabricationMarkedWeight ? `${result.totalFabricationMarkedWeight} kgs` : null],
                  ].map(([label, value], i, arr) => (
                    <div key={label} style={{ padding: "8px 13px", borderBottom: i < arr.length - 1 ? "1px solid #f1f5f9" : "none", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                      <span style={{ fontSize: "10.5px", color: "#94a3b8", fontWeight: "600", flexShrink: 0 }}>{label}</span>
                      <span style={{ fontSize: "11.5px", color: "#334155", fontWeight: "500", textAlign: "right", wordBreak: "break-all" }}>{value || "—"}</span>
                    </div>
                  ))}
                </div>

                <button onClick={handleDownload}
                  style={{ width: "100%", background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: "8px", padding: "9px", fontSize: "12.5px", fontWeight: "600", color: "#334155", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px", transition: "all 0.15s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "#3b82f6"; e.currentTarget.style.color = "#1d4ed8"; e.currentTarget.style.background = "#eff6ff"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.color = "#334155"; e.currentTarget.style.background = "#fff"; }}>
                  <FiDownload size={12} /> Download PDF
                </button>
              </div>
            )}
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
          {!result && !searching && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "14px", background: "#f8fafc" }}>
              <div style={{ width: "72px", height: "72px", borderRadius: "18px", background: "#e2e8f0", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <FiEye size={28} color="#94a3b8" />
              </div>
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "14px", fontWeight: "700", color: "#475569", marginBottom: "5px" }}>No Report Selected</div>
                <div style={{ fontSize: "12px", color: "#94a3b8", lineHeight: "1.6" }}>Choose a report number from the left panel<br />and click Search to preview the PDF.</div>
              </div>
            </div>
          )}

          {searching && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "12px", background: "#f8fafc" }}>
              <span style={{ width: "32px", height: "32px", border: "3px solid #e2e8f0", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "irs-spin 0.8s linear infinite", display: "inline-block" }} />
              <div style={{ fontSize: "13px", color: "#64748b", fontWeight: "500" }}>Fetching report...</div>
            </div>
          )}

          {result && (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div style={{ padding: "10px 18px", background: "#fff", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "7px" }}>
                  <FiFileText size={13} color="#3b82f6" />
                  <span style={{ fontSize: "12px", fontWeight: "600", color: "#334155", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "500px" }}>{result.inspectionReportFileName}</span>
                </div>
                {pdfLoading && (
                  <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                    <span style={{ width: "11px", height: "11px", border: "2px solid #e2e8f0", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "irs-spin 0.7s linear infinite", display: "inline-block" }} />
                    <span style={{ fontSize: "11px", color: "#94a3b8" }}>Loading PDF...</span>
                  </div>
                )}
              </div>

              <div style={{ flex: 1, overflow: "hidden", padding: "14px", background: "#f1f5f9" }}>
                {pdfLoading && (
                  <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                    <div style={{ textAlign: "center" }}>
                      <span style={{ width: "26px", height: "26px", border: "3px solid #e2e8f0", borderTopColor: "#3b82f6", borderRadius: "50%", animation: "irs-spin 0.8s linear infinite", display: "inline-block", marginBottom: "10px" }} />
                      <div style={{ fontSize: "12px", color: "#64748b" }}>Loading PDF preview...</div>
                    </div>
                  </div>
                )}

                {!pdfLoading && pdfError && (
                  <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#fff", borderRadius: "10px", border: "1px solid #fecaca", gap: "12px" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "#fef2f2", border: "1px solid #fecaca", display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <FiAlertCircle size={22} color="#ef4444" />
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <div style={{ fontSize: "13px", fontWeight: "700", color: "#dc2626", marginBottom: "4px" }}>Preview Unavailable</div>
                      <div style={{ fontSize: "12px", color: "#94a3b8", lineHeight: "1.5" }}>{pdfError}</div>
                    </div>
                    <button onClick={handleDownload}
                      style={{ background: "#3b82f6", color: "#fff", border: "none", borderRadius: "7px", padding: "8px 18px", fontSize: "12.5px", fontWeight: "600", cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: "6px" }}>
                      <FiDownload size={12} /> Download PDF
                    </button>
                  </div>
                )}

                {!pdfLoading && pdfBlobUrl && !pdfError && (
                  <iframe src={pdfBlobUrl} title="Inspection Report PDF"
                    style={{ width: "100%", height: "100%", border: "none", borderRadius: "10px", boxShadow: "0 2px 12px rgba(0,0,0,0.07)", display: "block", background: "#fff" }} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes irs-spin { to { transform: rotate(360deg); } }
        @keyframes irs-up   { from { opacity:0; transform:translateY(5px); } to { opacity:1; transform:translateY(0); } }
      `}</style>
    </div>
  );
}