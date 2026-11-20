import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, X, Calendar, Filter, ArrowLeft, Eye, Download } from "lucide-react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import "../ReportsNewComponent/designmeterialreconciliation.css";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const MaterialReconciliation = ({ onBack }) => {
  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const [openDropdown, setOpenDropdown] = useState(null);

  const [clientNameSearch, setClientNameSearch] = useState("");
  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [raNoSearch, setRaNoSearch] = useState("");

  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("");

  const [selectedClientName, setSelectedClientName] = useState([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [selectedProjectName, setSelectedProjectName] = useState([]);
  const [selectedRANo, setSelectedRANo] = useState([]);
  const [selectedContractor, setSelectedContractor] = useState([]);

  const [clientNameOptions, setClientNameOptions] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [projectNameOptions, setProjectNameOptions] = useState([]);
  const [raNoOptions, setRaNoOptions] = useState([]);
  const [contractorOptions, setContractorOptions] = useState([]);

  const [materialReconciliationData, setMaterialReconciliationData] = useState([]);
  const [materialReconciliationTotals, setMaterialReconciliationTotals] = useState({
    totalReceived: 0, totalTransferred: 0, totalNet: 0,
    previousConsumption: 0, presentConsumption: 0, cumulativeConsumption: 0,
    visibleScrap: 0, invisibleScrap: 0, totalConsumption: 0, balanceQty: 0,
  });

  const clientNameRef = useRef(null);
  const workOrderRef = useRef(null);
  const projectRef = useRef(null);
  const raNoRef = useRef(null);
  const contractorRef = useRef(null);

  useEffect(() => {
    fetchClientNames();
    fetchContractors();
  }, []);

  useEffect(() => { fetchWorkOrders(); }, [selectedClientName]);

  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      autoPopulateProjectName();
      fetchRANumbers();
    } else {
      setProjectNameOptions([]);
      setSelectedProjectName([]);
      setRaNoOptions([]);
      setSelectedRANo([]);
    }
  }, [selectedWorkOrder]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (clientNameRef.current && !clientNameRef.current.contains(e.target) &&
          workOrderRef.current && !workOrderRef.current.contains(e.target) &&
          projectRef.current && !projectRef.current.contains(e.target) &&
          raNoRef.current && !raNoRef.current.contains(e.target) &&
          contractorRef.current && !contractorRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeAllDropdowns = () => setOpenDropdown(null);

  const toggleDropdown = (name) => {
    setOpenDropdown(prev => prev === name ? null : name);
  };

  const fetchClientNames = async () => {
    try {
      let response = await api.get(`${API_BASE_URL}/getDistinctPlantLocationsAsClients/details`);
      if (!response.data || response.data.length === 0) {
        response = await api.get(`${API_BASE_URL}/getWorkOrdersByPlantLocation/details?plantLocation=ALL`);
      }
      const data = response.data;
      let locations = [];
      if (Array.isArray(data)) {
        locations = [...new Set(data.map(item => (typeof item === "string" ? item : item.plantLocation || item.workOrder)).filter(Boolean))].sort();
      }
      setClientNameOptions(locations.map(loc => ({ value: loc, label: loc })));
    } catch (error) {
      setClientNameOptions([]);
    }
  };

  const fetchWorkOrders = async () => {
    try {
      const allWorkOrders = new Set();
      const locations = selectedClientName.length > 0 ? selectedClientName : ['ALL'];
      for (const loc of locations) {
        const response = await api.get(`${API_BASE_URL}/distinctworkorderheader?plant_location=${encodeURIComponent(loc)}`);
        const data = response.data;
        if (Array.isArray(data)) data.forEach(wo => { if (wo && wo.trim()) allWorkOrders.add(wo.trim()); });
      }
      setWorkOrderOptions(Array.from(allWorkOrders).sort().map(wo => ({ value: wo, label: wo })));
    } catch (error) {
      setWorkOrderOptions([]);
    }
  };

  const fetchContractors = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/getCompanyNames/details`);
      const data = response.data;
      if (Array.isArray(data) && data.length > 0) {
        setContractorOptions(data.map(company => ({ value: company.companyName, label: company.companyName })));
      } else {
        setContractorOptions([]);
      }
    } catch (error) {
      setContractorOptions([]);
    }
  };

  const autoPopulateProjectName = async () => {
    try {
      const uniqueProjectNames = new Set();
      for (const workOrder of selectedWorkOrder) {
        const response = await api.get(`${API_BASE_URL}/department?work_order=${encodeURIComponent(workOrder)}`);
        if (response.data) uniqueProjectNames.add(response.data);
      }
      const projectOptions = Array.from(uniqueProjectNames).map(name => ({ value: name, label: name }));
      setProjectNameOptions(projectOptions);
      setSelectedProjectName(Array.from(uniqueProjectNames));
    } catch (error) {}
  };

  const fetchRANumbers = async () => {
    try {
      const allRANumbers = new Set();
      for (const workOrder of selectedWorkOrder) {
        const response = await api.get(`${API_BASE_URL}/distinctranofabrication?work_order=${encodeURIComponent(workOrder)}`);
        const raNos = response.data;
        if (Array.isArray(raNos)) {
          raNos.forEach(ra => { if (ra && ra.trim() !== "" && ra !== "Not assigned") allRANumbers.add(ra.trim()); });
        }
      }
      setRaNoOptions(Array.from(allRANumbers).map(raNo => ({ value: raNo, label: raNo })));
    } catch (error) {
      setRaNoOptions([]);
    }
  };

  const processMaterialReconciliationData = async () => {
    try {
      setTableLoading(true);
      const allMaterialData = [];
      const totals = {
        totalReceived: 0, totalTransferred: 0, totalNet: 0,
        previousConsumption: 0, presentConsumption: 0, cumulativeConsumption: 0,
        visibleScrap: 0, invisibleScrap: 0, totalConsumption: 0, balanceQty: 0,
      };
      const raNo = selectedRANo.length > 0 ? selectedRANo[0] : '';
      const attribute3V = selectedProjectName.length > 0 ? selectedProjectName[0] : '';
      for (const workOrder of selectedWorkOrder) {
        const response = await api.get(
          `${API_BASE_URL}/reportmaterialreconciliationperformance?work_order=${encodeURIComponent(workOrder)}&ra_no=${encodeURIComponent(raNo)}&attribute3_v=${encodeURIComponent(attribute3V)}`
        );
        const data = response.data;
        if (Array.isArray(data) && data.length > 0) {
          const details = data.filter(row => row["Section name"] !== 'Total');
          allMaterialData.push(...details.map(row => ({
            sectionName: row["Section name"], materialCode: row["Material code"],
            totalReceived: parseFloat(row["Total received"]) || 0,
            totalTransferred: parseFloat(row["Total transferred to other"]) || 0,
            totalNet: parseFloat(row["Total net"]) || 0,
            previousConsumption: parseFloat(row["Previous consumption"]) || 0,
            presentConsumption: parseFloat(row["Present consumption"]) || 0,
            cumulativeConsumption: parseFloat(row["Cumulative consumption"]) || 0,
            visibleScrap: parseFloat(row["Visible scrap"]) || 0,
            invisibleScrap: parseFloat(row["Invisible scrap"]) || 0,
            totalConsumption: parseFloat(row["Total consumption"]) || 0,
            balanceQty: parseFloat(row["Balance qty"]) || 0,
          })));
          const totalRow = data.find(row => row["Section name"] === 'Total');
          if (totalRow) {
            totals.totalReceived += parseFloat(totalRow["Total received"]) || 0;
            totals.totalTransferred += parseFloat(totalRow["Total transferred to other"]) || 0;
            totals.totalNet += parseFloat(totalRow["Total net"]) || 0;
            totals.previousConsumption += parseFloat(totalRow["Previous consumption"]) || 0;
            totals.presentConsumption += parseFloat(totalRow["Present consumption"]) || 0;
            totals.cumulativeConsumption += parseFloat(totalRow["Cumulative consumption"]) || 0;
            totals.visibleScrap += parseFloat(totalRow["Visible scrap"]) || 0;
            totals.invisibleScrap += parseFloat(totalRow["Invisible scrap"]) || 0;
            totals.totalConsumption += parseFloat(totalRow["Total consumption"]) || 0;
            totals.balanceQty += parseFloat(totalRow["Balance qty"]) || 0;
          }
        }
      }
      setMaterialReconciliationData(allMaterialData);
      setMaterialReconciliationTotals(totals);
    } catch (error) {
      setMaterialReconciliationData([]);
    } finally {
      setTableLoading(false);
    }
  };

  const handleDownload = async () => {
    const element = document.querySelector(".material_rose_preview_inner_lition");
    if (!element) return;
    try {
      element.style.height = "auto";
      element.style.overflow = "visible";
      const canvas = await html2canvas(element, { scale: 3, useCORS: true, logging: true, scrollX: 0, scrollY: 0, windowHeight: element.scrollHeight });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const imgWidth = 190;
      const pageHeight = 297;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 10;
      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= pageHeight - 20;
      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= pageHeight - 20;
      }
      pdf.save("Material_Reconciliation_Report.pdf");
    } catch (error) {
    } finally {
      element.style.height = "";
      element.style.overflow = "";
    }
  };

  const resetAllStates = () => {
    setSelectedClientName([]); setSelectedWorkOrder([]); setSelectedProjectName([]);
    setSelectedRANo([]); setSelectedContractor([]); setMaterialReconciliationData([]);
    setMaterialReconciliationTotals({ totalReceived: 0, totalTransferred: 0, totalNet: 0, previousConsumption: 0, presentConsumption: 0, cumulativeConsumption: 0, visibleScrap: 0, invisibleScrap: 0, totalConsumption: 0, balanceQty: 0 });
    setProjectNameOptions([]); setRaNoOptions([]);
    setReportDate(new Date().toISOString().split("T")[0]);
    setNameOfWork(""); setClientNameSearch(""); setWorkOrderSearch(""); setRaNoSearch("");
    setOpenDropdown(null);
  };

  const getOptionsForDropdown = (type) => {
    switch (type) {
      case "clientName": return clientNameOptions.filter(o => o.label.toLowerCase().includes(clientNameSearch.toLowerCase()));
      case "workOrder": return workOrderOptions.filter(o => o.label.toLowerCase().includes(workOrderSearch.toLowerCase()));
      case "project": return projectNameOptions;
      case "ra": return raNoOptions.filter(o => o.label.toLowerCase().includes(raNoSearch.toLowerCase()));
      case "contractor": return contractorOptions;
      default: return [];
    }
  };

  const handleMultiSelectChange = (value, currentValues, setter, type) => {
    const options = getOptionsForDropdown(type);
    if (value === "select-all") {
      setter(currentValues.length === options.length ? [] : options.map(opt => opt.value));
    } else {
      setter(currentValues.includes(value) ? currentValues.filter(v => v !== value) : [...currentValues, value]);
    }
    closeAllDropdowns();
  };

  const handleShowTable = () => {
    if (!selectedClientName.length || !selectedWorkOrder.length || !selectedProjectName.length || !selectedRANo.length) return;
    closeAllDropdowns();
    processMaterialReconciliationData();
    setShowTable(true);
  };

  const handleClearSearch = () => { setShowTable(false); resetAllStates(); setTableLoading(false); };
  const canShowSearchButton = () => selectedClientName.length > 0 && selectedWorkOrder.length > 0 && selectedProjectName.length > 0 && selectedRANo.length > 0;

  const getActiveFilters = () => {
    const filters = [];
    if (selectedClientName.length) filters.push({ label: "Client Name", value: selectedClientName.join(", ") });
    if (selectedWorkOrder.length) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    if (selectedProjectName.length) filters.push({ label: "Project Name", value: selectedProjectName.join(", ") });
    if (selectedRANo.length) filters.push({ label: "RA No", value: selectedRANo.join(", ") });
    if (selectedContractor.length) filters.push({ label: "Contractor", value: selectedContractor.join(", ") });
    return filters;
  };

  const formatPreviewValue = (value) => Number.parseFloat(value).toFixed(3);
  const formatPreviewModalValue = (value) => { const n = Number.parseFloat(value); return n === 0 ? "" : n.toFixed(3); };

  const DropdownMenu = ({ type, selected, setter, searchValue, onSearchChange, searchPlaceholder }) => {
    const options = getOptionsForDropdown(type);
    return (
      <div
        className="material_rose_leopard_lition"
        style={{ position: "absolute", top: "100%", left: 0, right: 0, zIndex: 9999, background: "white", border: "1px solid #e2e8f0", borderRadius: "8px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.12)", maxHeight: "280px", overflowY: "auto", marginTop: "4px" }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {onSearchChange && (
          <div style={{ padding: "8px", borderBottom: "1px solid #f0f0f0", position: "sticky", top: 0, background: "white" }}>
            <input
              type="text"
              className="material_rose_eagle_lition"
              placeholder={searchPlaceholder || "Search..."}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              autoFocus
              style={{ width: "100%", padding: "6px 10px", border: "1px solid #e2e8f0", borderRadius: "6px", fontSize: "13px", outline: "none" }}
            />
          </div>
        )}
        {options.length > 0 ? (
          <>
            <label
              className="material_rose_jaguar_lition"
              style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 12px", cursor: "pointer", borderBottom: "1px solid #f7f7f7", fontWeight: "600", color: "#374151", fontSize: "13px" }}
            >
              <input
                type="checkbox"
                checked={selected.length === options.length && options.length > 0}
                onChange={() => handleMultiSelectChange("select-all", selected, setter, type)}
                style={{ width: "15px", height: "15px", accentColor: "#4f46e5" }}
              />
              <span>Select All</span>
            </label>
            {options.map(option => (
              <label
                key={option.value}
                className="material_rose_jaguar_lition"
                style={{ display: "flex", alignItems: "center", gap: "8px", padding: "9px 12px", cursor: "pointer", borderBottom: "1px solid #f7f7f7", fontSize: "13px", color: "#374151", backgroundColor: selected.includes(option.value) ? "#eef2ff" : "transparent" }}
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option.value)}
                  onChange={() => handleMultiSelectChange(option.value, selected, setter, type)}
                  style={{ width: "15px", height: "15px", accentColor: "#4f46e5" }}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </>
        ) : (
          <div className="material_rose_owl_lition" style={{ padding: "16px", textAlign: "center", color: "#9ca3af", fontStyle: "italic", fontSize: "13px" }}>
            No options found
          </div>
        )}
      </div>
    );
  };

  const DropdownTrigger = ({ name, selectedValues, label }) => (
    <div
      className="material_rose_cheetah_lition"
      onClick={() => toggleDropdown(name)}
      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 14px", border: `1px solid ${openDropdown === name ? "#4f46e5" : "#e2e8f0"}`, borderRadius: "8px", cursor: "pointer", background: "white", boxShadow: openDropdown === name ? "0 0 0 3px rgba(79,70,229,0.15)" : "0 1px 3px rgba(0,0,0,0.06)", transition: "all 0.15s", userSelect: "none" }}
    >
      <span style={{ fontSize: "13px", color: selectedValues.length === 0 ? "#9ca3af" : "#1f2937", fontWeight: selectedValues.length > 0 ? "500" : "400" }}>
        {selectedValues.length === 0 ? label : `${selectedValues.length} selected`}
      </span>
      <ChevronDown
        className="material_rose_snake_lition"
        style={{ width: "16px", height: "16px", color: "#6b7280", transform: openDropdown === name ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
      />
    </div>
  );

  const PreviewModal = () => (
    <div className="material_rose_preview_lition">
      <div className="material_rose_preview_content_lition">
        <div className="material_rose_preview_header_lition">
          <h3 className="material_rose_preview_title_lition">Material Reconciliation Report - Preview</h3>
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <button className="material_rose_preview_download_lition" onClick={handleDownload}>
              <Download size={16} /> Download PDF
            </button>
            <button className="material_rose_preview_close_lition" onClick={() => setShowPreview(false)}>×</button>
          </div>
        </div>
        <div className="material_rose_preview_inner_lition">
          <div className="material_rose_preview_report_header_lition">
            <h1 className="material_rose_preview_report_title_lition">MATERIAL RECONCILIATION REPORT</h1>
            <p className="material_rose_preview_report_subtitle_lition">Bellary Infrastructure Pvt Ltd</p>
          </div>
          <div className="material_rose_preview_project_info_lition">
            <div className="material_rose_preview_info_row_lition"><span className="material_rose_preview_info_label_lition">Client Name:</span><span className="material_rose_preview_info_value_lition">{selectedClientName.join(", ") || "Not Selected"}</span></div>
            <div className="material_rose_preview_info_row_lition"><span className="material_rose_preview_info_label_lition">Name of Project:</span><span className="material_rose_preview_info_value_lition">{selectedProjectName.join(", ") || "SMS# - JVML Project"}</span></div>
            <div className="material_rose_preview_info_row_lition"><span className="material_rose_preview_info_label_lition">Name of Work:</span><span className="material_rose_preview_info_value_lition">{nameOfWork || "Fabrication and Erection of Auxiliary Buildings"}</span></div>
            <div className="material_rose_preview_info_row_lition"><span className="material_rose_preview_info_label_lition">Name of Contractor:</span><span className="material_rose_preview_info_value_lition">{selectedContractor.join(", ") || "Bellary Infrastructure Pvt Ltd"}</span></div>
            <div className="material_rose_preview_info_row_lition"><span className="material_rose_preview_info_label_lition">Work Order No & Date & RA.NO:</span><span className="material_rose_preview_info_value_lition">{selectedWorkOrder.join(", ")} Dt. {reportDate} - {selectedRANo.join(", ")}</span></div>
          </div>
          <div className="material_rose_preview_table_container_lition">
            <table className="material_rose_preview_table_lition">
              <thead>
                <tr>
                  <th rowSpan="2">Sl.no</th><th rowSpan="2">Section name</th><th rowSpan="2">Material code</th>
                  <th rowSpan="2">Total received</th><th rowSpan="2">Total transferred to other</th><th rowSpan="2">Total net</th>
                  <th colSpan="3">Consumption</th>
                  <th rowSpan="2">Visible scrap</th><th rowSpan="2">Invisible scrap</th><th rowSpan="2">Total consumption</th><th rowSpan="2">Balance qty</th>
                </tr>
                <tr><th>Previous consumption</th><th>Present consumption</th><th>Cumulative consumption</th></tr>
              </thead>
              <tbody>
                {materialReconciliationData.map((item, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td><td>{item.sectionName}</td><td>{item.materialCode}</td>
                    <td>{formatPreviewModalValue(item.totalReceived)}</td><td>{formatPreviewModalValue(item.totalTransferred)}</td>
                    <td style={{ fontWeight: "bold" }}>{formatPreviewModalValue(item.totalNet)}</td>
                    <td>{formatPreviewModalValue(item.previousConsumption)}</td><td>{formatPreviewModalValue(item.presentConsumption)}</td>
                    <td>{formatPreviewModalValue(item.cumulativeConsumption)}</td><td>{formatPreviewModalValue(item.visibleScrap)}</td>
                    <td>{formatPreviewModalValue(item.invisibleScrap)}</td><td>{formatPreviewModalValue(item.totalConsumption)}</td>
                    <td>{formatPreviewModalValue(item.balanceQty)}</td>
                  </tr>
                ))}
                <tr className="material_rose_total_lition">
                  <td colSpan="3"><strong>Total</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.totalReceived)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.totalTransferred)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.totalNet)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.previousConsumption)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.presentConsumption)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.cumulativeConsumption)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.visibleScrap)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.invisibleScrap)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.totalConsumption)}</strong></td>
                  <td><strong>{formatPreviewModalValue(materialReconciliationTotals.balanceQty)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="material_rose_preview_footer_lition">
            <div className="material_rose_preview_contractor_info_lition">
              <div className="material_rose_preview_contractor_label_lition">Selected Contractor:</div>
              <div className="material_rose_preview_contractor_value_lition">{selectedContractor.join(", ") || "Not Selected"}</div>
            </div>
            <div className="material_rose_preview_signature_lition">
              <div className="material_rose_preview_signature_company_lition">For Bellary Infrastructure Pvt Ltd</div>
              <div className="material_rose_preview_signature_line_lition"></div>
              <div className="material_rose_preview_signature_text_lition">Authorized Signature</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="material_rose_tiger_lition">
      <div className="material_rose_deer_lition">
        <div className="material_rose_panther_lition">
          <button className="material_rose_fox_lition" onClick={onBack}>
            <ArrowLeft size={20} style={{ color: "#000000" }} />
            <span style={{ color: "#000000" }}>Back to Reports</span>
          </button>
          <div className="material_rose_bear_lition">
            <div className="material_rose_wolf_lition purple"></div>
            <h2>Material Reconciliation</h2>
          </div>
        </div>
        <div className="material_rose_lion_lition">
          <div className="material_rose_zebra_lition">

            <div className="material_rose_giraffe_lition" ref={clientNameRef}>
              <label htmlFor="clientName">Select Client Name</label>
              <div className="material_rose_monkey_lition" style={{ position: "relative" }}>
                <DropdownTrigger name="clientName" selectedValues={selectedClientName} label="Choose client name..." />
                {openDropdown === "clientName" && (
                  <DropdownMenu type="clientName" selected={selectedClientName} setter={setSelectedClientName} searchValue={clientNameSearch} onSearchChange={setClientNameSearch} searchPlaceholder="Search client names..." />
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition" ref={workOrderRef}>
              <label htmlFor="workOrder">Select Work Order</label>
              <div className="material_rose_monkey_lition" style={{ position: "relative" }}>
                <DropdownTrigger name="workOrder" selectedValues={selectedWorkOrder} label="Choose work order..." />
                {openDropdown === "workOrder" && (
                  <DropdownMenu type="workOrder" selected={selectedWorkOrder} setter={setSelectedWorkOrder} searchValue={workOrderSearch} onSearchChange={setWorkOrderSearch} searchPlaceholder="Search work orders..." />
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition" ref={projectRef}>
              <label htmlFor="projectName">Select Project Name</label>
              <div className="material_rose_monkey_lition" style={{ position: "relative" }}>
                <DropdownTrigger name="project" selectedValues={selectedProjectName} label="Choose project..." />
                {openDropdown === "project" && (
                  <DropdownMenu type="project" selected={selectedProjectName} setter={setSelectedProjectName} />
                )}
              </div>
            </div>

            <div className="material_rose_giraffe_lition" ref={raNoRef}>
              <label htmlFor="raNo">Select RA No</label>
              <div className="material_rose_monkey_lition" style={{ position: "relative" }}>
                <DropdownTrigger name="ra" selectedValues={selectedRANo} label="Choose RA No..." />
                {openDropdown === "ra" && (
                  <DropdownMenu type="ra" selected={selectedRANo} setter={setSelectedRANo} searchValue={raNoSearch} onSearchChange={setRaNoSearch} searchPlaceholder="Search RA Nos..." />
                )}
              </div>
            </div>

            <div className="material_rose_crocodile_lition">
              {canShowSearchButton() && (
                <button className="material_rose_rhino_lition" onClick={handleShowTable}>
                  <Search size={14} /> Search
                </button>
              )}
              {showTable && (
                <button className="material_rose_hippo_lition" onClick={handleClearSearch}>
                  <X size={14} /> Clear
                </button>
              )}
              {showTable && materialReconciliationData.length > 0 && (
                <button className="material_rose_kangaroo_lition" onClick={() => setShowPreview(true)}>
                  <Eye size={14} /> Preview
                </button>
              )}
            </div>
          </div>

          {showTable && getActiveFilters().length > 0 && (
            <div className="material_rose_wolverine_lition">
              <div className="material_rose_eagle_lition_filters"><Filter size={16} /><span>Active Filters</span></div>
              <div className="material_rose_hawk_lition_filters">
                {getActiveFilters().map((filter, index) => (
                  <div key={index} className="material_rose_lynx_lition">
                    <span className="material_rose_cheetah_lition_filter">{filter.label}:</span>
                    <span className="material_rose_jaguar_lition_filter">{filter.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showTable && (
            <div className="material_rose_koala_lition">
              {tableLoading ? (
                <div className="material_rose_octopus_lition">
                  <div className="material_rose_jellyfish_lition"></div>
                  <span>Loading data...</span>
                </div>
              ) : (
                <>
                  <div className="material_rose_kangaroo_lition_table">
                    <table className="material_rose_koala_lition_table">
                      <thead>
                        <tr>
                          <th rowSpan="2">Sl.no</th><th rowSpan="2">Section name</th><th rowSpan="2">Material code</th>
                          <th rowSpan="2">Total received</th><th rowSpan="2">Total transferred to other</th><th rowSpan="2">Total net</th>
                          <th colSpan="3">Consumption</th>
                          <th rowSpan="2">Visible scrap</th><th rowSpan="2">Invisible scrap</th><th rowSpan="2">Total consumption</th><th rowSpan="2">Balance qty</th>
                        </tr>
                        <tr><th>Previous consumption</th><th>Present consumption</th><th>Cumulative consumption</th></tr>
                      </thead>
                      <tbody>
                        {materialReconciliationData.length > 0 ? (
                          <>
                            {materialReconciliationData.map((row, index) => (
                              <tr key={index}>
                                <td>{index + 1}</td><td>{row.sectionName}</td><td>{row.materialCode}</td>
                                <td>{formatPreviewValue(row.totalReceived)}</td><td>{formatPreviewValue(row.totalTransferred)}</td>
                                <td>{formatPreviewValue(row.totalNet)}</td><td>{formatPreviewValue(row.previousConsumption)}</td>
                                <td>{formatPreviewValue(row.presentConsumption)}</td><td>{formatPreviewValue(row.cumulativeConsumption)}</td>
                                <td>{formatPreviewValue(row.visibleScrap)}</td><td>{formatPreviewValue(row.invisibleScrap)}</td>
                                <td>{formatPreviewValue(row.totalConsumption)}</td><td>{formatPreviewValue(row.balanceQty)}</td>
                              </tr>
                            ))}
                            <tr className="material_rose_total_lition" style={{ fontWeight: "bold", backgroundColor: "#f8f9fa" }}>
                              <td colSpan="3">Total</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.totalReceived)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.totalTransferred)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.totalNet)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.previousConsumption)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.presentConsumption)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.cumulativeConsumption)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.visibleScrap)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.invisibleScrap)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.totalConsumption)}</td>
                              <td>{formatPreviewValue(materialReconciliationTotals.balanceQty)}</td>
                            </tr>
                          </>
                        ) : (
                          <tr>
                            <td colSpan="13" className="material_rose_panda_lition">
                              <div className="material_rose_flamingo_lition">
                                <Calendar className="material_rose_peacock_lition" />
                                <span>No data available. Please check your selections.</span>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div className="material_rose_additional_lition">
                    <div className="material_rose_form_lition">
                      <div className="material_rose_input_lition">
                        <label htmlFor="reportDate">Report Date</label>
                        <input type="date" id="reportDate" className="material_rose_date_lition" value={reportDate} onChange={(e) => setReportDate(e.target.value)} />
                      </div>
                      <div className="material_rose_input_lition">
                        <label htmlFor="nameOfWork">Name of Work</label>
                        <input type="text" id="nameOfWork" className="material_rose_text_lition" value={nameOfWork} onChange={(e) => setNameOfWork(e.target.value)} placeholder="Enter name of work" />
                      </div>
                      <div className="material_rose_input_lition" ref={contractorRef}>
                        <label htmlFor="contractor">Select Contractor</label>
                        <div className="material_rose_monkey_lition" style={{ position: "relative" }}>
                          <DropdownTrigger name="contractor" selectedValues={selectedContractor} label="Choose contractor..." />
                          {openDropdown === "contractor" && (
                            <DropdownMenu type="contractor" selected={selectedContractor} setter={setSelectedContractor} />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      {showPreview && <PreviewModal />}
      <ToastContainer />
    </div>
  );
};

export default MaterialReconciliation;