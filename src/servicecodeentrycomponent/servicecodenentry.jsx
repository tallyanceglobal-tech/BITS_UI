import { useState, useEffect } from "react";
import { FiRefreshCw, FiPlus, FiX, FiChevronLeft, FiChevronRight, FiInfo, FiUpload, FiDownload, FiSearch } from "react-icons/fi";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import ServiceImport from "../servicecodeentrycomponent/importservicecodeentry";
import "../servicecodeentrycomponent/serviceEntry.css";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const ServiceEntry = () => {
  const API_SERVICE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

  const [searchTerm, setSearchTerm] = useState("");
  const [serviceCodes, setServiceCodes] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [showUomPopup, setShowUomPopup] = useState(false);
  const [showImportPopup, setShowImportPopup] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [newServiceCode, setNewServiceCode] = useState({ code: "", name: "", wgt: "", area: "" });
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 50;

  const loadServiceCodes = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const response = await api.get(`${API_SERVICE_URL}/service_code_entry/all`);
      setServiceCodes(response.data);
      setError("");
      setCurrentPage(1);
      if (isRefresh) toast.success("Refreshed!", { autoClose: 1500 });
    } catch (err) {
      setError("Failed to load data");
      toast.error("Network error", { autoClose: 3000 });
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadServiceCodes();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewServiceCode((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddServiceCode = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post(`${API_SERVICE_URL}/service_code_entry`, {
        code: newServiceCode.code,
        name: newServiceCode.name,
        wgt: parseFloat(newServiceCode.wgt) || 0,
        area: parseFloat(newServiceCode.area) || 0,
      });
      setServiceCodes([...serviceCodes, response.data]);
      setShowPopup(false);
      setNewServiceCode({ code: "", name: "", wgt: "", area: "" });
      toast.success("Added successfully!", { autoClose: 2000 });
    } catch (err) {
      toast.error("Save error", { autoClose: 3000 });
    }
  };

  const handleExportToExcel = () => {
    const wb = XLSX.utils.book_new();
    const data = [["Code", "Name", "WGT", "Area"]];
    for (let i = 0; i < 200; i++) data.push(["", "", "", ""]);
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws["!cols"] = [{ wch: 20 }, { wch: 50 }, { wch: 20 }, { wch: 20 }];
    ["A1", "B1", "C1", "D1"].forEach((cell) => {
      if (ws[cell]) {
        ws[cell].s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "1E40AF" } },
          alignment: { horizontal: "center", vertical: "center" },
        };
      }
    });
    XLSX.utils.book_append_sheet(wb, ws, "Service Code Entry Sheet");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array", cellStyles: true });
    saveAs(new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `Service_Code_Template_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success("Template downloaded!", { autoClose: 3000 });
  };

  const handleDownloadServiceCodes = () => {
    if (filteredServiceCodes.length === 0) { toast.warn("No data to download!", { autoClose: 3000 }); return; }
    const wb = XLSX.utils.book_new();
    const data = [["Code", "Name", "WGT", "Area"]];
    filteredServiceCodes.forEach((item) => data.push([item.code, item.name, item.wgt, item.area]));
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws["!cols"] = [{ wch: 20 }, { wch: 50 }, { wch: 20 }, { wch: 20 }];
    XLSX.utils.book_append_sheet(wb, ws, "Service Codes Data");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array", cellStyles: true });
    saveAs(new Blob([excelBuffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `Service_Codes_Data_${new Date().toISOString().slice(0, 10)}.xlsx`);
    toast.success(`${filteredServiceCodes.length} records downloaded!`, { autoClose: 3000 });
  };

  const filteredServiceCodes = serviceCodes
    .filter((code) => searchTerm ? code.code.toLowerCase().includes(searchTerm.toLowerCase()) || code.name.toLowerCase().includes(searchTerm.toLowerCase()) : true)
    .sort((a, b) => {
      if (!searchTerm) return 0;
      const aM = a.code.toLowerCase().includes(searchTerm.toLowerCase());
      const bM = b.code.toLowerCase().includes(searchTerm.toLowerCase());
      return aM && !bM ? -1 : !aM && bM ? 1 : 0;
    });

  const totalPages = Math.ceil(filteredServiceCodes.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filteredServiceCodes.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => currentPage > 1 && setCurrentPage(currentPage - 1);
  const handleNextPage = () => currentPage < totalPages && setCurrentPage(currentPage + 1);

  const uomList = [
    "MT — Metric Tons", "KG — Kilogram", "MTR — Meter", "RM — Running Meter",
    "INM — Inch Meter", "SQM — Square Meter", "CUM — Cubic Meter",
    "NOS — Numbers", "EA — Each", "DAY — Days", "MNT — Months",
  ];

  return (
    <section className="se-root">
      <ToastContainer position="top-right" autoClose={2000} hideProgressBar />

      <div className="se-wrap">

        {/* ── Toolbar ── */}
        <div className="se-toolbar">
          <div className="se-toolbar-left">
            <span className="se-title">Section Codes</span>
            {serviceCodes.length > 0 && (
              <span className="se-count-badge">{filteredServiceCodes.length} entries</span>
            )}
          </div>

          <div className="se-search-wrap">
            <FiSearch className="se-search-ico" />
            <input
              className="se-search"
              type="text"
              placeholder="Filter codes..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
            />
            {searchTerm && (
              <button className="se-search-clear" onClick={() => setSearchTerm("")}>
                <FiX size={13} />
              </button>
            )}
          </div>

          <div className="se-toolbar-actions">
            <button className="se-btn se-btn-ghost" onClick={() => loadServiceCodes(true)} title="Refresh">
              <FiRefreshCw size={14} className={refreshing ? "se-spin" : ""} />
              <span>Refresh</span>
            </button>
            <button className="se-btn se-btn-ghost" onClick={() => setShowUomPopup(true)}>
              <FiInfo size={14} />
              <span>UOM</span>
            </button>
            <button className="se-btn se-btn-ghost" onClick={() => setShowImportPopup(true)}>
              <FiUpload size={14} />
              <span>Import</span>
            </button>
            <button className="se-btn se-btn-ghost" onClick={handleExportToExcel}>
              <FiDownload size={14} />
              <span>Template</span>
            </button>
            {serviceCodes.length > 0 && (
              <button className="se-btn se-btn-ghost se-btn-indigo" onClick={handleDownloadServiceCodes}>
                <FiDownload size={14} />
                <span>Download</span>
              </button>
            )}
          </div>
        </div>

        {error && <div className="se-error">{error}</div>}

        {/* ── Table ── */}
        <div className="se-table-wrap">
          <div className="se-table">
            <div className="se-thead">
              <div className="se-tr">
                <div className="se-th se-th-code">Section Code</div>
                <div className="se-th se-th-name">Section Name</div>
                <div className="se-th se-th-wgt">Weight (KG)</div>
                <div className="se-th se-th-area">Area (SQM)</div>
              </div>
            </div>
            <div className="se-tbody">
              {currentItems.length > 0 ? currentItems.map((code, i) => (
                <div
                  key={code.code}
                  className={`se-tr se-tr-body ${i % 2 === 1 ? "se-tr-alt" : ""} ${searchTerm && (code.code.toLowerCase().includes(searchTerm.toLowerCase()) || code.name.toLowerCase().includes(searchTerm.toLowerCase())) ? "se-tr-hl" : ""}`}
                >
                  <div className="se-td">
                    <span className="se-code-pill">{code.code}</span>
                  </div>
                  <div className="se-td se-td-name">{code.name}</div>
                  <div className="se-td se-td-num">{code.wgt}</div>
                  <div className="se-td se-td-num">{code.area}</div>
                </div>
              )) : (
                <div className="se-empty">
                  <FiRefreshCw size={28} className={refreshing ? "se-spin" : ""} />
                  <span>{refreshing ? "Loading..." : "No records found"}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Pagination ── */}
        {totalPages > 1 && (
          <div className="se-pagination">
            <span className="se-page-info">
              {startIndex + 1}–{Math.min(startIndex + itemsPerPage, filteredServiceCodes.length)} of {filteredServiceCodes.length}
            </span>
            <div className="se-page-controls">
              <button className="se-page-btn" onClick={handlePrevPage} disabled={currentPage === 1}>
                <FiChevronLeft size={15} />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let p = totalPages <= 5 ? i + 1 : currentPage <= 3 ? i + 1 : currentPage >= totalPages - 2 ? totalPages - 4 + i : currentPage - 2 + i;
                return (
                  <button key={p} className={`se-page-num ${currentPage === p ? "se-page-active" : ""}`} onClick={() => setCurrentPage(p)}>
                    {p}
                  </button>
                );
              })}
              <button className="se-page-btn" onClick={handleNextPage} disabled={currentPage === totalPages}>
                <FiChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── FAB ── */}
      <RestrictedRoles>
        <button className="se-fab" onClick={() => setShowPopup(true)} title="Add Service Code">
          <FiPlus size={20} />
        </button>
      </RestrictedRoles>

      {/* ── Add Popup ── */}
      {showPopup && (
        <div className="se-overlay" onClick={() => setShowPopup(false)}>
          <div className="se-popup" onClick={(e) => e.stopPropagation()}>
            <div className="se-popup-head">
              <span>Add Section Code</span>
              <button className="se-popup-close" onClick={() => setShowPopup(false)}><FiX /></button>
            </div>
            <form className="se-popup-form" onSubmit={handleAddServiceCode}>
              <div className="se-form-grid">
                <div className="se-field">
                  <label>Section Code</label>
                  <input type="text" name="code" value={newServiceCode.code} onChange={handleInputChange} placeholder="e.g. A36" required />
                </div>
                <div className="se-field">
                  <label>Section Name</label>
                  <input type="text" name="name" value={newServiceCode.name} onChange={handleInputChange} placeholder="e.g. PL 36" required />
                </div>
                <div className="se-field">
                  <label>Weight</label>
                  <input type="number" name="wgt" value={newServiceCode.wgt} onChange={handleInputChange} placeholder="0.0000" step="0.0001" required />
                </div>
                <div className="se-field">
                  <label>Area</label>
                  <input type="number" name="area" value={newServiceCode.area} onChange={handleInputChange} placeholder="0.0000" step="0.0001" required />
                </div>
              </div>
              <div className="se-popup-actions">
                <button type="button" className="se-btn-cancel" onClick={() => setShowPopup(false)}>Cancel</button>
                <button type="submit" className="se-btn-submit"><FiPlus size={14} /> Add</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── UOM Popup ── */}
      {showUomPopup && (
        <div className="se-overlay" onClick={() => setShowUomPopup(false)}>
          <div className="se-popup" onClick={(e) => e.stopPropagation()}>
            <div className="se-popup-head">
              <span>Units of Measurement</span>
              <button className="se-popup-close" onClick={() => setShowUomPopup(false)}><FiX /></button>
            </div>
            <div className="se-uom-grid">
              {uomList.map((uom, i) => (
                <div key={i} className="se-uom-item">{uom}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      <ServiceImport isOpen={showImportPopup} onClose={() => setShowImportPopup(false)} />
    </section>
  );
};

export default ServiceEntry;