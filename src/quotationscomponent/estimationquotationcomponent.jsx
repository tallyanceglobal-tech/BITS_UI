import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import "../quotationsdesingcomponent/designestimation.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";

const Ico = {
  Search: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
    </svg>
  ),
  Plus: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
  Save: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
    </svg>
  ),
  Export: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  ),
  Close: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  ),
  Trash: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6M9 6V4h6v2" />
    </svg>
  ),
  Refer: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-3.51" />
    </svg>
  ),
  DocFile: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><line x1="10" y1="9" x2="8" y2="9" />
    </svg>
  ),
  CheckCircle: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  ),
  Draft: () => (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  Excel: () => (
    <svg width="15" height="15" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="4" fill="#217346"/>
      <path d="M18 6v8h8V6h-8zm7 7h-6V7h6v6zM4 10l6 6-6 6h3l4.5-4.5L16 22h3l-6-6 6-6h-3l-4.5 4.5L7 10H4z" fill="white"/>
    </svg>
  ),
  Word: () => (
    <svg width="15" height="15" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="4" fill="#2B579A"/>
      <path d="M6 9h20v2H6V9zm0 4h20v2H6v-2zm0 4h14v2H6v-2zm0 4h10v2H6v-2zM18 17l3 8h2l3-8h-2l-2 5-2-5h-2z" fill="white"/>
    </svg>
  ),
  PDF: () => (
    <svg width="15" height="15" viewBox="0 0 32 32">
      <rect width="32" height="32" rx="4" fill="#DC2626"/>
      <text x="4" y="22" fill="white" fontSize="12" fontWeight="bold" fontFamily="Arial">PDF</text>
    </svg>
  ),
};

const DESCRIPTION_OPTIONS = [
  "Manpower - High Skilled",
  "Manpower - Skilled",
  "Manpower - Semi Skilled",
  "Manpower - Unskilled",
  "Consumables",
  "Utility Vehicle Rent",
  "Hydra Rent",
  "Crane Rent",
  "Lorry Trailor Rent",
  "Boom Lift Rent",
  "Welding/Cutting Machinery Rent",
  "Tools & Tackles Rent",
  "Scaffholding Rent",
  "Concrete Miller Rent",
  "Fuel Diesel/ Petrol Exp",
  "Printing & Stationary"
];

const UOM_OPTIONS = ["MT","KG","MTR","RM","INM","SQM","CUM","NOS","EA","DAY","MNT"];

let rowCounter = 0;
const createRow = (existing = null) => ({
  id: existing ? existing.id : `row_${++rowCounter}_${Date.now()}`,
  dbId: existing ? existing.dbId : null,
  description: existing ? existing.description : "",
  uom: existing ? existing.uom : "",
  qty: existing ? existing.qty : "",
  price: existing ? existing.price : "",
  serNo: existing ? existing.serNo : "",
});

const fmt = (n) =>
  n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const SearchDropdown = ({ options, value, onChange, placeholder, className }) => {
  const [open, setOpen]   = useState(false);
  const [q, setQ]         = useState("");
  const [hi, setHi]       = useState(-1);
  const ref    = useRef(null);
  const inpRef = useRef(null);

  const filtered = options.filter((o) => o.name.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => { if (open && inpRef.current) inpRef.current.focus(); }, [open]);

  const pick = (item) => { onChange(item); setOpen(false); setQ(""); setHi(-1); };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h+1, filtered.length-1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h-1, 0)); }
    else if (e.key === "Enter" && hi >= 0) pick(filtered[hi]);
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className={`eq-lotus-container ${className||""}`} ref={ref}>
      <div className={`eq-lotus-trigger ${open?"eq-lotus-active":""}`} onClick={() => setOpen(!open)}>
        {value
          ? <span className="eq-lotus-trigger-value">{value.name}</span>
          : <span className="eq-lotus-trigger-placeholder">{placeholder}</span>}
        <span className={`eq-lotus-chevron ${open?"eq-lotus-open":""}`}>▾</span>
      </div>
      {open && (
        <div className="eq-lotus-panel">
          <div className="eq-lotus-search-box">
            <span className="eq-lotus-search-icon"><Ico.Search /></span>
            <input ref={inpRef} className="eq-lotus-search-input"
              placeholder={`Search ${placeholder||""}…`} value={q}
              onChange={(e) => { setQ(e.target.value); setHi(0); }} onKeyDown={onKey}
            />
          </div>
          <div className="eq-lotus-options">
            {filtered.length > 0
              ? filtered.map((item, idx) => (
                  <div key={item.id}
                    className={`eq-lotus-option ${value?.id===item.id?"eq-lotus-selected":""} ${idx===hi?"eq-lotus-highlighted":""}`}
                    onClick={() => pick(item)}>
                    <span className="eq-lotus-option-dot"/>{item.name}
                  </div>
                ))
              : <div className="eq-lotus-empty">No results found</div>}
          </div>
        </div>
      )}
    </div>
  );
};

const CellDropdown = ({ options, value, onChange, placeholder }) => {
  const [open, setOpen] = useState(false);
  const [q, setQ]       = useState("");
  const [hi, setHi]     = useState(-1);
  const [panelStyle, setPanelStyle] = useState({});
  const ref      = useRef(null);
  const triggerRef = useRef(null);
  const inpRef   = useRef(null);

  const filtered = options.filter((o) => o.toLowerCase().includes(q.toLowerCase()));

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => {
    if (open) {
      if (inpRef.current) inpRef.current.focus();
      if (triggerRef.current) {
        const rect = triggerRef.current.getBoundingClientRect();
        setPanelStyle({
          position: "fixed",
          top: rect.bottom + 3,
          left: rect.left,
          width: Math.max(rect.width, 180),
          zIndex: 99999,
        });
      }
    }
  }, [open]);

  const pick = (val) => { onChange(val); setOpen(false); setQ(""); setHi(-1); };

  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setHi((h) => Math.min(h+1, filtered.length-1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h-1, 0)); }
    else if (e.key === "Enter" && hi >= 0) pick(filtered[hi]);
    else if (e.key === "Escape") setOpen(false);
  };

  return (
    <div className="eq-orchid-wrap" ref={ref}>
      <div
        ref={triggerRef}
        className={`eq-orchid-trigger ${open ? "eq-orchid-open" : ""}`}
        onClick={() => setOpen(!open)}
      >
        <span className={`eq-orchid-trigger-text ${!value ? "eq-placeholder" : ""}`}>{value || placeholder}</span>
        <span className={`eq-orchid-chevron ${open ? "eq-open" : ""}`}>▾</span>
      </div>
      {open && (
        <div className="eq-orchid-panel" style={panelStyle}>
          <div className="eq-orchid-search-wrap">
            <span className="eq-orchid-search-icon"><Ico.Search /></span>
            <input ref={inpRef} className="eq-orchid-search-input" placeholder="Search UOM…"
              value={q} onChange={(e) => { setQ(e.target.value); setHi(0); }} onKeyDown={onKey}
            />
          </div>
          <div className="eq-orchid-options">
            {filtered.length > 0
              ? filtered.map((opt, idx) => (
                  <div key={opt}
                    className={`eq-orchid-option ${value === opt ? "eq-selected" : ""} ${idx === hi ? "eq-highlighted" : ""}`}
                    onClick={() => pick(opt)}>
                    {opt}
                  </div>
                ))
              : <div className="eq-orchid-empty">No matches</div>}
          </div>
        </div>
      )}
    </div>
  );
};


 

const DescriptionCombobox = ({ value, onChange }) => {
  const [open, setOpen]   = useState(false);
  const [input, setIn]    = useState(value || "");
  const [panelStyle, setPanelStyle] = useState({});
  const ref      = useRef(null);
  const wrapRef  = useRef(null);
  const inpRef   = useRef(null);

  const filtered = DESCRIPTION_OPTIONS.filter((o) =>
    o.toLowerCase().includes(input.toLowerCase())
  );

  useEffect(() => {
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  useEffect(() => { setIn(value || ""); }, [value]);

  useEffect(() => {
    if (open && wrapRef.current) {
      const rect = wrapRef.current.getBoundingClientRect();
      setPanelStyle({
        position: "fixed",
        top: rect.bottom + 3,
        left: rect.left,
        width: Math.max(rect.width, 260),
        zIndex: 99999,
      });
    }
  }, [open]);

  const handleChange = (e) => {
    const v = e.target.value;
    setIn(v);
    onChange(v);
    setOpen(true);
  };

  const pick = (opt) => {
    setIn(opt);
    onChange(opt);
    setOpen(false);
  };

  return (
    <div className="eq-combobox-wrap" ref={ref}>
      <div className="eq-combobox-input-wrap" ref={wrapRef}>
        <input ref={inpRef} className="eq-combobox-input"
          value={input}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          placeholder="Type or select…"
        />
        <span
          className={`eq-combobox-chevron ${open ? "open" : ""}`}
          onClick={() => { setOpen(!open); inpRef.current?.focus(); }}>▾
        </span>
      </div>
      {open && (filtered.length > 0 || input.trim()) && (
        <div className="eq-orchid-panel" style={panelStyle}>
          <div className="eq-orchid-options">
            {filtered.length > 0
              ? filtered.map((opt) => (
                  <div key={opt}
                    className={`eq-orchid-option ${value === opt ? "eq-selected" : ""}`}
                    onMouseDown={(e) => { e.preventDefault(); pick(opt); }}>
                    {opt}
                  </div>
                ))
              : (
                <div className="eq-orchid-option" style={{ fontStyle: "italic", color: "#64748b" }}
                  onMouseDown={(e) => { e.preventDefault(); pick(input.trim()); }}>
                  Use "{input.trim()}" as custom entry
                </div>
              )}
          </div>
        </div>
      )}
    </div>
  );
};

const EstimationQuotations = () => {
  const [allEstimations, setAllEstimations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, message: "", type: "success" });

  const [filterClient, setFilterClient] = useState(null);
  const [filterProject, setFilterProject] = useState(null);
  const [searchDone, setSearchDone] = useState(false);
  const [searchedClient, setSearchedClient] = useState(null);
  const [searchedProject, setSearchedProject] = useState(null);

  const [showForm, setShowForm] = useState(false);
  const [formClient, setFormClient] = useState(null);
  const [formProjectText, setFormProjectText] = useState("");
  const [formLocation, setFormLocation] = useState("");
  const [saveAs, setSaveAs] = useState("Draft");
  const [rows, setRows] = useState([createRow()]);
  const [isEditingExisting, setIsEditingExisting] = useState(false);

  const [gstRate, setGstRate] = useState(18);
  const [statutory, setStatutory] = useState(0);
  const [profitPercent, setProfitPercent] = useState(0);
  const [misc, setMisc] = useState(0);

  const importRef = useRef(null);

  useEffect(() => {
    fetchCustomers();
    fetchAllEstimations();
  }, []);

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => setToast({ show: false, message: "", type: "success" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  useEffect(() => {
    setFilterProject(null);
  }, [filterClient]);

  const fetchCustomers = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getAllCustomers/details`);
      const data = Array.isArray(response.data) ? response.data : [];
      setCustomers(data);
    } catch (error) {
      console.error("Error fetching customers:", error);
      setCustomers([]);
    }
  };

  const fetchAllEstimations = async () => {
    try {
      setIsLoading(true);
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getAllprojectestimations/details`);
      const data = Array.isArray(response.data) ? response.data : [];
      setAllEstimations(data);
    } catch (error) {
      console.error("Error fetching estimations:", error);
      setAllEstimations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const clientOptions = customers.map((c) => ({
    id: c.id,
    name: c.ledgerName || c.clientName,
  }));

  const estimationClientOptions = [...new Set(allEstimations.map((item) => item.clientName))]
    .filter(Boolean)
    .map((name, idx) => ({ id: idx, name }));

  const projectOptions = useMemo(() => {
    if (!filterClient) {
      return [...new Set(allEstimations.map((item) => item.projectName))]
        .filter(Boolean)
        .map((name, idx) => ({ id: idx, name }));
    }
    return [...new Set(
      allEstimations
        .filter((item) => item.clientName === filterClient.name)
        .map((item) => item.projectName)
    )]
      .filter(Boolean)
      .map((name, idx) => ({ id: idx, name }));
  }, [filterClient, allEstimations]);

  const addRow = useCallback(() => {
    const r = createRow();
    setRows((p) => [...p, r]);
  }, []);

  const updateRow = useCallback((id, field, val) => {
    setRows((p) => p.map((r) => (r.id === id ? { ...r, [field]: val } : r)));
  }, []);

  const removeRow = useCallback(async (id) => {
    const row = rows.find((r) => r.id === id);
    if (row && row.dbId) {
      try {
        await api.delete(`${API_NATURAL.API_POENTRY_URL}/deleteprojectestimations/details?id=${row.dbId}`);
      } catch (e) {
        console.error(e);
      }
    }
    setRows((p) => (p.length <= 1 ? p : p.filter((r) => r.id !== id)));
  }, [rows]);

  const handleQtyKeyDown = (e) => {
    if (e.key === "Enter") { e.preventDefault(); addRow(); }
  };

  const subtotal = rows.reduce((s, r) =>
    s + (parseFloat(r.qty)||0) * (parseFloat(r.price)||0), 0);

  const gstAmount = subtotal * (gstRate / 100);
  const profitAmount = subtotal * (profitPercent / 100);
  const grandTotal = subtotal + gstAmount + statutory + profitAmount + misc;

  const handleSearch = () => {
    if (!filterClient || !filterProject) return;
    setSearchDone(true);
    setSearchedClient(filterClient);
    setSearchedProject(filterProject);

    const filteredData = allEstimations.filter(
      item => item.clientName === filterClient.name && item.projectName === filterProject.name
    );

    const filteredRows = filteredData.length > 0
      ? filteredData.map(item => createRow({
          id: item.id.toString(),
          dbId: item.id,
          description: item.estimationDescription,
          uom: item.uom,
          qty: item.qty,
          price: item.price,
          serNo: item.serNo,
        }))
      : [createRow()];

    setRows(filteredRows);
    setFormClient(filterClient);
    setFormProjectText(filterProject.name);
    setFormLocation(filteredData.length > 0 ? filteredData[0].location || "" : "");
    setIsEditingExisting(true);
    setShowForm(true);
  };

  const handleNewEst = () => {
    setShowForm(true);
    setIsEditingExisting(false);
    setRows([createRow()]);
    setFormClient(null);
    setFormProjectText("");
    setFormLocation("");
    setSaveAs("Draft");
    setGstRate(18);
    setStatutory(0);
    setProfitPercent(0);
    setMisc(0);
  };

  const handleClose = () => {
    setShowForm(false);
    setIsEditingExisting(false);
    setRows([createRow()]);
  };

  const handleSaveQuotation = async () => {
    if (!formClient || !formProjectText) {
      alert("Client and Project Name are required");
      return;
    }

    if (isEditingExisting) {
      const dbIdsToDelete = rows
        .filter(r => r.dbId !== null && r.dbId !== undefined)
        .map(r => r.dbId);
      if (dbIdsToDelete.length > 0) {
        try {
          await Promise.all(
            dbIdsToDelete.map(id =>
              api.delete(`${API_NATURAL.API_POENTRY_URL}/deleteprojectestimations/details?id=${id}`)
            )
          );
        } catch (e) {
          console.error("Error deleting old records", e);
        }
      }
    }

    const payload = rows.map((row, index) => ({
      clientName: formClient.name,
      projectName: formProjectText,
      location: formLocation,
      serNo: index + 1,
      estimationDescription: row.description,
      uom: row.uom,
      qty: parseFloat(row.qty) || 0,
      price: parseFloat(row.price) || 0,
      totalAmount: (parseFloat(row.qty) || 0) * (parseFloat(row.price) || 0),
      subTotal: subtotal,
      gst: gstAmount,
      totalAmountAfterGst: subtotal + gstAmount,
      statutoryExpenses: statutory,
      profit: profitAmount,
      miscellenious: misc > 0 ? `Miscellaneous: ${misc}` : "",
    }));

    try {
      setIsLoading(true);
      await api.post(`${API_NATURAL.API_POENTRY_URL}/createBulkprojectestimations/details`, payload);
      setToast({ show: true, message: isEditingExisting ? "Estimation updated successfully!" : "Quotation saved successfully!", type: "success" });
      fetchAllEstimations();
      handleClose();
    } catch (error) {
      console.error(error);
      setToast({ show: true, message: isEditingExisting ? "Failed to update estimation" : "Failed to save quotation", type: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  const exportExcel = () => {
    const hdr = ["S.No","Description","UOM","QTY","Unit Price (Rs.)","Amount (Rs.)"];
    const body = rows.map((r,i) => {
      const q = parseFloat(r.qty)||0, p = parseFloat(r.price)||0;
      return [i+1, `"${r.description}"`, r.uom, q, p, (q*p).toFixed(2)].join(",");
    });
    const letterRows = [
      `BELLARY INFRASTRUCTURE PRIVATE LIMITED`,
      `No.122/B, Ashwini Nilaya, Southalliganna Colony, Near MBSL School, Gandhi Nagar Bellary - 583 103.`,
      `CIN: U45309KA2019PTC127399 | Email: info@bellaryinfrastructure.com | Ph: +91-90352 99266 / 90085 43794`,
      `Client: ${formClient?.name || "—"} | Project: ${formProjectText || "—"} | Location: ${formLocation || "—"}`,
      "",
      hdr.join(",")
    ];
    const csv = [...letterRows, ...body, `,,,,Subtotal,${subtotal.toFixed(2)}`, `,,,,GST @ ${gstRate}%,${gstAmount.toFixed(2)}`, `,,,,Statutory Expenses (EPF & ESI),${statutory.toFixed(2)}`, `,,,,Profit (${profitPercent}%),${profitAmount.toFixed(2)}`, `,,,,Miscellaneous,${misc.toFixed(2)}`, `,,,,TOTAL,${grandTotal.toFixed(2)}`].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type:"text/csv;charset=utf-8;" }));
    const a = Object.assign(document.createElement("a"), { href:url, download:`Estimation_${Date.now()}.csv` });
    a.click(); URL.revokeObjectURL(url);
  };

  const exportWord = () => {
    const rows_html = rows.map((r,i) => {
      const q=parseFloat(r.qty)||0, p=parseFloat(r.price)||0;
      return `<tr><td>${i+1}</td><td>${r.description||"—"}</td><td>${r.uom||"—"}</td><td align="right">${q}</td><td align="right">Rs.${p.toFixed(2)}</td><td align="right">Rs.${(q*p).toFixed(2)}</td></tr>`;
    }).join("");
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="UTF-8"><title>Estimation</title>
<style>body{font-family:Arial;margin:30px}h2{color:#0d1b2a}table{width:100%;border-collapse:collapse}th{background:#0d1b2a;color:white;padding:8px;font-size:12px}td{padding:7px 8px;border:1px solid #ddd;font-size:12px}.total{font-weight:bold;background:#eff6ff}</style>
</head><body>
<div style="text-align:center; margin-bottom:25px; padding-bottom:20px; border-bottom:3px solid #0d1b2a;">
      <div style="display:flex; align-items:center; justify-content:center; gap:15px; margin-bottom:10px;">
        <div style="background:#ff6600; color:white; padding:8px 22px; border-radius:6px; font-size:32px; font-weight:bold; display:inline-flex; align-items:center; box-shadow:0 2px 8px rgba(0,0,0,0.15);">
          B<span style="color:#ffcc00;">I</span>PL
        </div>
        <h1 style="margin:0; color:#003087; font-size:24px; letter-spacing:2px; font-weight:700;">BELLARY INFRASTRUCTURE PRIVATE LIMITED</h1>
      </div>
      <p style="margin:8px 0 4px; font-size:13px; color:#333; line-height:1.4;">
        No.122/B, Ashwini Nilaya, Southalliganna Colony, Near MBSL School,<br>
        Gandhi Nagar Bellary - 583 103.
      </p>
      <p style="margin:0; font-size:12px; color:#333;">
        CIN: U45309KA2019PTC127399 &nbsp;&nbsp;|&nbsp;&nbsp; 
        Email: info@bellaryinfrastructure.com &nbsp;&nbsp;|&nbsp;&nbsp; 
        Ph: +91-90352 99266 / 90085 43794
      </p>
    </div>
<h2 style="text-align:center;margin:15px 0 5px;">ESTIMATION QUOTATION</h2>
<p style="text-align:center;margin-bottom:20px;"><b>Client:</b> ${formClient?.name||"—"} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Project:</b> ${formProjectText||"—"} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Location:</b> ${formLocation||"—"}</p>
<table><thead><tr><th>#</th><th>Description</th><th>UOM</th><th>QTY</th><th>Unit Price</th><th>Amount</th></tr></thead>
<tbody>${rows_html}</tbody>
<tfoot>
<tr><td colspan="5" align="right" class="total">Subtotal</td><td class="total">Rs.${subtotal.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">GST @ ${gstRate}%</td><td class="total">Rs.${gstAmount.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Statutory Expenses (EPF & ESI)</td><td class="total">Rs.${statutory.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Profit (${profitPercent}%)</td><td class="total">Rs.${profitAmount.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Miscellaneous</td><td class="total">Rs.${misc.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total" style="font-size:16px;">GRAND TOTAL</td><td class="total" style="font-size:16px;">Rs.${grandTotal.toFixed(2)}</td></tr>
</tfoot>
</table></body></html>`;
    const url = URL.createObjectURL(new Blob([html], { type:"application/msword" }));
    const a = Object.assign(document.createElement("a"), { href:url, download:`Estimation_${Date.now()}.doc` });
    a.click(); URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const rows_html = rows.map((r,i) => {
      const q=parseFloat(r.qty)||0, p=parseFloat(r.price)||0;
      return `<tr><td>${i+1}</td><td>${r.description||"—"}</td><td>${r.uom||"—"}</td><td style="text-align:right">${q}</td><td style="text-align:right">Rs.${p.toFixed(2)}</td><td style="text-align:right">Rs.${(q*p).toFixed(2)}</td></tr>`;
    }).join("");
    const win = window.open("","_blank");
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Estimation PDF</title>
<style>body{font-family:Arial,sans-serif;margin:28px;color:#0f172a}h2{color:#0d1b2a;margin:0 0 4px}p{margin:4px 0 18px;font-size:13px;color:#475569}table{width:100%;border-collapse:collapse;font-size:12.5px}th{background:#0d1b2a;color:white;padding:9px 10px;text-align:left}td{padding:8px 10px;border-bottom:1px solid #e2e8f0}tr:nth-child(even) td{background:#f8fafc}.total{font-weight:700;font-size:14px;padding:10px;background:#eff6ff;text-align:right}@media print{body{margin:10px}}</style>
</head><body>
<div style="text-align:center; margin-bottom:25px; padding-bottom:20px; border-bottom:3px solid #0d1b2a;">
      <div style="display:flex; align-items:center; justify-content:center; gap:15px; margin-bottom:10px;">
        <div style="background:#ff6600; color:white; padding:8px 22px; border-radius:6px; font-size:32px; font-weight:bold; display:inline-flex; align-items:center; box-shadow:0 2px 8px rgba(0,0,0,0.15);">
          B<span style="color:#ffcc00;">I</span>PL
        </div>
        <h1 style="margin:0; color:#003087; font-size:24px; letter-spacing:2px; font-weight:700;">BELLARY INFRASTRUCTURE PRIVATE LIMITED</h1>
      </div>
      <p style="margin:8px 0 4px; font-size:13px; color:#333; line-height:1.4;">
        No.122/B, Ashwini Nilaya, Southalliganna Colony, Near MBSL School,<br>
        Gandhi Nagar Bellary - 583 103.
      </p>
      <p style="margin:0; font-size:12px; color:#333;">
        CIN: U45309KA2019PTC127399 &nbsp;&nbsp;|&nbsp;&nbsp; 
        Email: info@bellaryinfrastructure.com &nbsp;&nbsp;|&nbsp;&nbsp; 
        Ph: +91-90352 99266 / 90085 43794
      </p>
    </div>
<h2 style="text-align:center;margin:15px 0 5px;">ESTIMATION QUOTATION</h2>
<p style="text-align:center;margin-bottom:20px;"><b>Client:</b> ${formClient?.name||"—"} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Project:</b> ${formProjectText||"—"} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Location:</b> ${formLocation||"—"}</p>
<table><thead><tr><th>#</th><th>Description</th><th>UOM</th><th>QTY</th><th>Unit Price</th><th>Amount</th></tr></thead>
<tbody>${rows_html}</tbody>
<tfoot>
<tr><td colspan="5" align="right" class="total">Subtotal</td><td class="total">Rs.${subtotal.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">GST @ ${gstRate}%</td><td class="total">Rs.${gstAmount.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Statutory Expenses (EPF & ESI)</td><td class="total">Rs.${statutory.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Profit (${profitPercent}%)</td><td class="total">Rs.${profitAmount.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Miscellaneous</td><td class="total">Rs.${misc.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total" style="font-size:16px;">GRAND TOTAL</td><td class="total" style="font-size:16px;">Rs.${grandTotal.toFixed(2)}</td></tr>
</tfoot>
</table>
<script>window.onload=()=>window.print()<\/script></body></html>`);
    win.document.close();
  };

  const handlePreview = () => {
    const rows_html = rows.map((r,i) => {
      const q=parseFloat(r.qty)||0, p=parseFloat(r.price)||0;
      return `<tr><td>${i+1}</td><td>${r.description||"—"}</td><td>${r.uom||"—"}</td><td style="text-align:right">${q}</td><td style="text-align:right">Rs.${p.toFixed(2)}</td><td style="text-align:right">Rs.${(q*p).toFixed(2)}</td></tr>`;
    }).join("");
    const win = window.open("","_blank");
    win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview - Estimation</title>
<style>body{font-family:Arial,sans-serif;margin:28px;color:#0f172a}h2{color:#0d1b2a;margin:0 0 4px}p{margin:4px 0 18px;font-size:13px;color:#475569}table{width:100%;border-collapse:collapse;font-size:12.5px}th{background:#0d1b2a;color:white;padding:9px 10px;text-align:left}td{padding:8px 10px;border-bottom:1px solid #e2e8f0}tr:nth-child(even) td{background:#f8fafc}.total{font-weight:700;font-size:14px;padding:10px;background:#eff6ff;text-align:right}</style>
</head><body>
<div style="text-align:center; margin-bottom:25px; padding-bottom:20px; border-bottom:3px solid #0d1b2a;">
      <div style="display:flex; align-items:center; justify-content:center; gap:15px; margin-bottom:10px;">
        <div style="background:#ff6600; color:white; padding:8px 22px; border-radius:6px; font-size:32px; font-weight:bold; display:inline-flex; align-items:center; box-shadow:0 2px 8px rgba(0,0,0,0.15);">
          B<span style="color:#ffcc00;">I</span>PL
        </div>
        <h1 style="margin:0; color:#003087; font-size:24px; letter-spacing:2px; font-weight:700;">BELLARY INFRASTRUCTURE PRIVATE LIMITED</h1>
      </div>
      <p style="margin:8px 0 4px; font-size:13px; color:#333; line-height:1.4;">
        No.122/B, Ashwini Nilaya, Southalliganna Colony, Near MBSL School,<br>
        Gandhi Nagar Bellary - 583 103.
      </p>
      <p style="margin:0; font-size:12px; color:#333;">
        CIN: U45309KA2019PTC127399 &nbsp;&nbsp;|&nbsp;&nbsp; 
        Email: info@bellaryinfrastructure.com &nbsp;&nbsp;|&nbsp;&nbsp; 
        Ph: +91-90352 99266 / 90085 43794
      </p>
    </div>
<h2 style="text-align:center;margin:15px 0 5px;">ESTIMATION QUOTATION</h2>
<p style="text-align:center;margin-bottom:20px;"><b>Client:</b> ${formClient?.name||"—"} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Project:</b> ${formProjectText||"—"} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Location:</b> ${formLocation||"—"} &nbsp;&nbsp;|&nbsp;&nbsp; <b>Status:</b> ${saveAs}</p>
<table><thead><tr><th>#</th><th>Description</th><th>UOM</th><th>QTY</th><th>Unit Price</th><th>Amount</th></tr></thead>
<tbody>${rows_html}</tbody>
<tfoot>
<tr><td colspan="5" align="right" class="total">Subtotal</td><td class="total">Rs.${subtotal.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">GST @ ${gstRate}%</td><td class="total">Rs.${gstAmount.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Statutory Expenses (EPF & ESI)</td><td class="total">Rs.${statutory.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Profit (${profitPercent}%)</td><td class="total">Rs.${profitAmount.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total">Miscellaneous</td><td class="total">Rs.${misc.toFixed(2)}</td></tr>
<tr><td colspan="5" align="right" class="total" style="font-size:16px;">GRAND TOTAL</td><td class="total" style="font-size:16px;">Rs.${grandTotal.toFixed(2)}</td></tr>
</tfoot>
</table>
</body></html>`);
    win.document.close();
  };

  return (
    <div className="eq-falcon-wrapper">

      <div className="eq-falcon-topbar">
        <div className="eq-falcon-brand">
          <div className="eq-falcon-brand-dot"/>
          <div>
            <div className="eq-falcon-brand-text">Project Estimation</div>
            <div className="eq-falcon-brand-sub">Project Estimation System</div>
          </div>
        </div>
        <div className="eq-falcon-breadcrumb">
          <span className="eq-falcon-breadcrumb-sep">›</span>
          <span>Estimation &amp; Quotations</span>
        </div>
      </div>

      <div className="eq-falcon-content">

        <div className="eq-rose-filter-card">
          <div className="eq-rose-filter-header">
            <h2>Estimation &amp; Quotations</h2>
          </div>
          <div className="eq-rose-filter-body">
            <div className="eq-rose-filter-field">
              <label>Client Name</label>
              <SearchDropdown 
                options={estimationClientOptions} 
                value={filterClient}
                onChange={setFilterClient} 
                placeholder="Select Client" 
              />
            </div>
            <div className="eq-rose-filter-field">
              <label>Project Name</label>
              <SearchDropdown 
                options={projectOptions} 
                value={filterProject}
                onChange={setFilterProject} 
                placeholder="Select Project" 
              />
            </div>
            <div className="eq-rose-filter-actions">
              <button className="eq-cedar-btn eq-cedar-search" onClick={handleSearch}>
                <Ico.Search /> Search
              </button>
              <button className="eq-cedar-btn eq-cedar-gold" onClick={handleNewEst}>
                <Ico.DocFile /> New Estimation
              </button>
            </div>
          </div>
        </div>

        {searchDone && (searchedClient || searchedProject) && (
          <div className="eq-search-result-panel">
            <div style={{ display:"flex", alignItems:"center", gap:7, color:"#1d4ed8", fontWeight:700, fontSize:13 }}>
              <Ico.Search /> Search Results
            </div>
            <div className="eq-search-result-divider"/>
            {searchedClient && (
              <div className="eq-search-result-item">
                <div className="eq-search-result-label">Client</div>
                <div className="eq-search-result-value">{searchedClient.name}</div>
              </div>
            )}
            {searchedClient && searchedProject && <div className="eq-search-result-divider"/>}
            {searchedProject && (
              <div className="eq-search-result-item">
                <div className="eq-search-result-label">Project</div>
                <div className="eq-search-result-value">{searchedProject.name}</div>
              </div>
            )}
            <button
              onClick={() => { setSearchDone(false); setFilterClient(null); setFilterProject(null); }}
              style={{ marginLeft:"auto", background:"none", border:"none", cursor:"pointer", color:"#94a3b8", padding:4 }}
              title="Clear search">
              <Ico.Close />
            </button>
          </div>
        )}

        <div id="eq-form-anchor"/>

        {showForm && (
          <>
            <div className="eq-hawk-form-card">
              <div className="eq-hawk-form-header">
                <div className="eq-hawk-form-header-left">
                  <div>
                    <div className="eq-hawk-form-title">{isEditingExisting ? "Update Estimation" : "New Estimation"}</div>
                    <div className="eq-hawk-form-subtitle">Fill all details to generate a quotation</div>
                  </div>
                  <span className={`eq-hawk-form-badge ${saveAs==="Draft"?"eq-badge-draft":"eq-badge-final"}`}>
                    {saveAs}
                  </span>
                </div>
                <div className="eq-hawk-form-header-actions">
                   
                  <button className="eq-cedar-btn eq-cedar-primary" style={{ height:33, fontSize:12 }} onClick={handleSaveQuotation} disabled={isLoading}>
                    <Ico.Save /> {isLoading ? "Saving..." : (isEditingExisting ? "Update Estimation" : "Save Quotation")}
                  </button>
                  <button className="eq-cedar-btn eq-cedar-ghost" style={{ height:33, fontSize:12 }} onClick={handleClose}>
                    <Ico.Close /> Close
                  </button>
                </div>
              </div>

              <div className="eq-hawk-form-body">

                <div className="eq-refer-panel">
                  <div className="eq-refer-label">
                    <Ico.Refer /> Refer Previous Estimation
                  </div>
                  <SearchDropdown
                    options={[]}
                    value={null}
                    onChange={() => {}}
                    placeholder="Select previous estimate to import…"
                  />
                </div>

                <div className="eq-hawk-section-label">Basic Information</div>
                <div className="eq-hawk-form-grid">
                  <div className="eq-hawk-form-field">
                    <label>Client Name <span className="eq-req">*</span></label>
                    <SearchDropdown 
                      options={clientOptions} 
                      value={formClient}
                      onChange={setFormClient} 
                      placeholder="Select Client" 
                    />
                  </div>
                  <div className="eq-hawk-form-field">
                    <label>Project Name <span className="eq-req">*</span></label>
                    <input 
                      className="eq-hawk-input" 
                      placeholder="Enter Project Name"
                      value={formProjectText}
                      onChange={(e) => setFormProjectText(e.target.value)}
                    />
                  </div>
                  <div className="eq-hawk-form-field">
                    <label>Location</label>
                    <input className="eq-hawk-input" placeholder="Enter project location"
                      value={formLocation} onChange={(e) => setFormLocation(e.target.value)} />
                  </div>
                </div>

                <div className="eq-hawk-section-label">Options &amp; Actions</div>
                <div className="eq-hawk-form-grid-2">
                  <div className="eq-hawk-form-field">
                    <label>Save As</label>
                    <div className="eq-maple-toggle-group">
                      <button className={`eq-maple-toggle-btn ${saveAs==="Draft"?"eq-maple-active-draft":""}`}
                        onClick={() => setSaveAs("Draft")}>
                        <Ico.Draft /> Draft
                      </button>
                      <button className={`eq-maple-toggle-btn ${saveAs==="Final"?"eq-maple-active-final":""}`}
                        onClick={() => setSaveAs("Final")}>
                        <Ico.CheckCircle /> Final
                      </button>
                    </div>
                  </div>
                  <div className="eq-hawk-form-field">
                    <label>Share via</label>
                    <div className="eq-hawk-action-row">
                      <a className="eq-app-btn eq-btn-whatsapp"
                        href="https://wa.me/918688349726"
                        target="_blank" rel="noreferrer">
                        WhatsApp
                      </a>
                      <a className="eq-app-btn eq-btn-gmail"
                        href="mailto:bellaryinfotechsolutions@gmail.com"
                        target="_blank" rel="noreferrer">
                        Email
                      </a>
                      <a className="eq-app-btn eq-btn-drive"
                        href="https://drive.google.com"
                        target="_blank" rel="noreferrer">
                        Drive
                      </a>
                    </div>
                  </div>
                </div>

                <div className="eq-hawk-form-field" style={{ marginBottom:4 }}>
                  <label>Export &amp; Preview</label>
                  <div className="eq-hawk-action-row">
                  <RestrictedRoles>
                    <button className="eq-io-btn eq-io-excel" onClick={exportExcel}>
                      <Ico.Excel /> Export Excel
                    </button>
                    <button className="eq-io-btn eq-io-word" onClick={exportWord}>
                      <Ico.Word /> Export Word
                    </button>
                    <button className="eq-io-btn eq-io-pdf" onClick={exportPDF}>
                      <Ico.PDF /> Export PDF
                    </button>
                    </RestrictedRoles>
                    <button className="eq-io-btn eq-io-preview" onClick={handlePreview} style={{background:"#10b981", color:"#fff"}}>
                      Preview Quotation
                    </button>
                  </div>
                </div>

              </div>
            </div>

            <div className="eq-hawk-table-card">
              <div className="eq-hawk-table-header">
                <div className="eq-hawk-table-title">
                  Service Order
                  <span className="eq-hawk-table-count">
                    {rows.length} item{rows.length!==1?"s":""}
                  </span>
                </div>
                <div className="eq-hawk-table-header-right">
                  <div className="eq-hawk-table-hint">
                    Press <kbd>Enter</kbd> on QTY to add row
                  </div>
                  <button className="eq-cedar-add-row-header" onClick={addRow}>
                    <Ico.Plus /> Add New Row
                  </button>
                </div>
              </div>

              <div className="eq-hawk-table-scroll">
                <table className="eq-hawk-table">
                  <thead>
                    <tr>
                      <th>S.No</th>
                      <th className="eq-desc-col">Description <span style={{ color:"#f87171" }}>*</span></th>
                      <th className="eq-uom-col">UOM <span style={{ color:"#f87171" }}>*</span></th>
                      <th className="eq-qty-col">QTY <span style={{ color:"#f87171" }}>*</span></th>
                      <th className="eq-price-col">Price (₹) <span style={{ color:"#f87171" }}>*</span></th>
                      <th className="eq-amt-col">Amount (₹)</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, index) => {
                      const q = parseFloat(row.qty)||0;
                      const p = parseFloat(row.price)||0;
                      const amount = q * p;
                      return (
                        <tr key={row.id}>
                          <td><span className="eq-sno-badge">{index+1}</span></td>
                          <td className="eq-desc-col">
                            <DescriptionCombobox
                              value={row.description}
                              onChange={(v) => updateRow(row.id, "description", v)}
                            />
                          </td>
                          <td className="eq-uom-col">
                            <CellDropdown options={UOM_OPTIONS} value={row.uom}
                              onChange={(v) => updateRow(row.id, "uom", v)}
                              placeholder="Select UOM" />
                          </td>
                          <td className="eq-qty-col">
                            <input className="eq-hawk-table-input"
                              type="number" min="0" step="0.01" placeholder="0.00"
                              value={row.qty}
                              onChange={(e) => { const v=e.target.value; if(v===""||Number(v)>=0) updateRow(row.id,"qty",v); }}
                              onKeyDown={handleQtyKeyDown}
                            />
                          </td>
                          <td className="eq-price-col">
                            <input className="eq-hawk-table-input"
                              type="number" min="0" step="0.01" placeholder="0.00"
                              value={row.price}
                              onChange={(e) => { const v=e.target.value; if(v===""||Number(v)>=0) updateRow(row.id,"price",v); }}
                            />
                          </td>
                          <td className="eq-amount-cell">
                            {amount>0 ? `₹${fmt(amount)}` : <span style={{ color:"#cbd5e1" }}>—</span>}
                          </td>
                          <td>
                            <button className="eq-cedar-danger-sm"
                              onClick={() => removeRow(row.id)}
                              disabled={rows.length===1} title="Remove row">
                              <Ico.Trash />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="eq-hawk-totals">
                <div className="eq-hawk-totals-box">
                  <div className="eq-totals-row">
                    <span className="eq-totals-label">Subtotal ({rows.length} items)</span>
                    <span className="eq-totals-value">₹{fmt(subtotal)}</span>
                  </div>
                  <div className="eq-totals-row">
                    <span className="eq-totals-label">GST @ {gstRate}%</span>
                    <span className="eq-totals-value">₹{fmt(gstAmount)}</span>
                  </div>
                  <div className="eq-totals-row">
                    <span className="eq-totals-label">Statutory Expenses (EPF &amp; ESI)</span>
                    <input 
                      type="number" 
                      className="eq-totals-input"
                      value={statutory}
                      onChange={(e) => setStatutory(Number(e.target.value) || 0)}
                      style={{width:"120px", textAlign:"right"}}
                    />
                  </div>
                  <div className="eq-totals-row">
                    <span className="eq-totals-label">Profit (%)</span>
                    <div style={{display:"flex", alignItems:"center", gap:6}}>
                      <input 
                        type="number" 
                        className="eq-totals-input"
                        value={profitPercent}
                        onChange={(e) => setProfitPercent(Number(e.target.value) || 0)}
                        style={{width:"70px"}}
                      />
                      <span className="eq-totals-value">₹{fmt(profitAmount)}</span>
                    </div>
                  </div>
                  <div className="eq-totals-row">
                    <span className="eq-totals-label">Miscellaneous</span>
                    <input 
                      type="number" 
                      className="eq-totals-input"
                      value={misc}
                      onChange={(e) => setMisc(Number(e.target.value) || 0)}
                      style={{width:"120px", textAlign:"right"}}
                    />
                  </div>
                  <div className="eq-totals-row eq-grand-total">
                    <span className="eq-totals-label">GRAND TOTAL</span>
                    <span className="eq-totals-value">₹{fmt(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {!showForm && (
          <div className="eq-empty-state">
            <div className="eq-empty-icon">📋</div>
            <div className="eq-empty-title">No Estimation Open</div>
            <div className="eq-empty-sub">
              Search existing quotations or click{" "}
              <strong style={{ color:"#f59e0b" }}>New Estimation</strong> to create one.
            </div>
          </div>
        )}

      </div>

      {toast.show && (
        <div style={{
          position: "fixed",
          bottom: "20px",
          right: "20px",
          background: toast.type === "success" ? "#10b981" : "#ef4444",
          color: "#fff",
          padding: "16px 24px",
          borderRadius: "8px",
          boxShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1)",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontWeight: 600
        }}>
          {toast.message}
        </div>
      )}
    </div>
  );
};

export default EstimationQuotations;