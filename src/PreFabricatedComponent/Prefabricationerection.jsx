import React ,{ useState, useEffect, useRef } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IoMdOpen } from "react-icons/io";
import Decimal from "decimal.js";
import API_NATURAL from "../config/api";

const prefabricated_api = `${API_NATURAL.MAIN_API}/api/V2.0`;

const PreFabricatedErection = ({ onClear, selectedFilters }) => {
  const [loading, setLoading] = useState(false);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const [filteredData, setFilteredData] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [buildingNames, setBuildingNames] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedWorkOrders, setSelectedWorkOrders] = useState([]);
  const [selectedBuildingNames, setSelectedBuildingNames] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [workOrderSearchTerm, setWorkOrderSearchTerm] = useState("");
  const [dropdownStates, setDropdownStates] = useState({
    workOrder: false,
    buildingName: false,
    department: false,
  });
  const [filterRaNo, setFilterRaNo] = useState("");
  const [raNoFieldEnabled, setRaNoFieldEnabled] = useState(false);
  const [erectedQty, setErectedQty] = useState({});
  const [erectedQtyErrors, setErectedQtyErrors] = useState({});
  const [showSearchResults, setShowSearchResults] = useState(false);
  const { poLineId = null, serviceDescription = "" } = selectedFilters;

  const dropdownRefs = {
    workOrder: useRef(null),
    buildingName: useRef(null),
    department: useRef(null),
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  useEffect(() => {
    if (selectedWorkOrders.length > 0) {
      fetchBuildingNames(selectedWorkOrders);
      fetchDepartmentsFromBitsHeader(selectedWorkOrders);
    } else {
      setBuildingNames([]);
      setSelectedBuildingNames([]);
      setDepartments([]);
      setSelectedDepartments([]);
    }
  }, [selectedWorkOrders]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      Object.keys(dropdownRefs).forEach((key) => {
        if (dropdownRefs[key]?.current && !dropdownRefs[key].current.contains(e.target)) {
          setDropdownStates((prev) => ({ ...prev, [key]: false }));
        }
      });
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchWorkOrders = async () => {
    try {
      const res = await fetch(`${prefabricated_api}/getDistinctWorkOrdersFromPreFabricatedModule/details`);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setWorkOrders(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load work orders");
    }
  };

  const fetchBuildingNames = async (wos) => {
    if (!wos.length) return;
    try {
      const promises = wos.map((wo) =>
        fetch(`${prefabricated_api}/getDistinctBuildingNamesByWorkOrderFromPreFabricatedModule/details?workOrder=${encodeURIComponent(wo)}`)
          .then((r) => (r.ok ? r.json() : []))
      );
      const results = await Promise.all(promises);
      const unique = [...new Set(results.flat())];
      setBuildingNames(unique);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load building names");
    }
  };

  const fetchDepartmentsFromBitsHeader = async (wos) => {
    if (!wos.length) return;
    try {
      const promises = wos.map(async (wo) => {
        const res = await fetch(`${prefabricated_api}/getOrderIdFromWorkOrder/details?workOrder=${encodeURIComponent(wo)}`);
        if (!res.ok) return null;
        const { orderId } = await res.json();
        if (!orderId) return null;
        const deptRes = await fetch(`${prefabricated_api}/getDepartmentFromBitsPoEntryHeader/details?orderId=${orderId}`);
        if (!deptRes.ok) return null;
        const deptData = await deptRes.json();
        return deptData.department;
      });
      const results = await Promise.all(promises);
      const unique = [...new Set(results.filter(Boolean))];
      setDepartments(unique);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load projects");
    }
  };

  const performSearch = async () => {
    if (!selectedWorkOrders.length) return toast.error("Select at least one Work Order");
    setLoading(true);
    try {
      const wo = selectedWorkOrders[0];
      let url = `${prefabricated_api}/getPreFabricatedEntriesByWorkOrder/details?workOrder=${encodeURIComponent(wo)}`;
      if (selectedBuildingNames.length > 0) {
        url = `${prefabricated_api}/getPreFabricatedEntriesByWorkOrderAndBuildingName/details?workOrder=${encodeURIComponent(wo)}&buildingName=${encodeURIComponent(selectedBuildingNames[0])}`;
      }

      const [preRes, postRes] = await Promise.all([
        fetch(url),
        fetch(`${prefabricated_api}/getPostFabricatedModulesByWorkOrder/details?workOrder=${encodeURIComponent(wo)}`)
      ]);

      if (!preRes.ok || !postRes.ok) throw new Error("Fetch failed");

      const preEntries = await preRes.json();
      const postEntries = await postRes.json();

      const erectedMap = {};
      postEntries.forEach(p => {
        const key = `${p.drawingNo}||${p.markNo}||${p.plotNumber}`;
        erectedMap[key] = (erectedMap[key] || 0) + p.markQty;
      });

      const grouped = {};
      preEntries.forEach((e) => {
        const key = `${e.drawingNo}||${e.markNo}`;
        if (!grouped[key]) {
          grouped[key] = {
            drawingNo: e.drawingNo,
            markNo: e.markNo,
            plots: [],
            originalQty: e.markQty,
          };
        }
        const erected = erectedMap[`${e.drawingNo}||${e.markNo}||${e.plotNumber}`] || 0;
        const remaining = e.markQty - erected;

        grouped[key].plots.push({
          id: e.id,
          plotNumber: e.plotNumber,
          markWeight: e.markWeight,
          markQty: e.markQty,
          totalMarkWeight: e.totalMarkWeight,
          remainingQty: remaining > 0 ? remaining : 0,
        });
      });

      const data = Object.values(grouped).filter(g => g.plots.some(p => p.remainingQty > 0));
      setFilteredData(data);
      setShowSearchResults(true);
      setRaNoFieldEnabled(true);

      const qtyObj = {};
      const errObj = {};
      data.forEach((g, gi) => {
        g.plots.forEach((p, ri) => {
          const k = `row_${gi}_${ri}`;
          qtyObj[k] = "";
          errObj[k] = "";
        });
      });
      setErectedQty(qtyObj);
      setErectedQtyErrors(errObj);
      setSubmitEnabled(false);
    } catch (err) {
      console.error(err);
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => performSearch();

  const handleMoveToAlignment = async () => {
    if (!filterRaNo.trim()) return toast.error("Enter RA NO");

    const wo = selectedWorkOrders[0];
    const payload = {
      workOrder: wo,
      buildingName: selectedBuildingNames[0] || "",
      raNumber: filterRaNo,
      clientName: "",
      serviceDescription: "",
      uom: "",
      dataModule: "",
      sourcemodule: serviceDescription || null,         
  parentlineId: poLineId ? Number(poLineId) : null,  
      entries: [],
    };

    let hasValid = false;
    filteredData.forEach((group, gi) => {
      group.plots.forEach((plot, ri) => {
        const key = `row_${gi}_${ri}`;
        const qty = parseFloat(erectedQty[key]) || 0;
        if (qty > 0 && qty <= plot.remainingQty) {
          hasValid = true;
          payload.entries.push({
            plotNumber: plot.plotNumber,
            drawingNo: group.drawingNo,
            markNo: group.markNo,
            markWeight: plot.markWeight,
            markQty: qty,
            totalMarkWeight: plot.markWeight * qty,
            originalQty: group.originalQty,
            remainingQty: plot.remainingQty - qty,
            remarks: "",
          });
        }
      });
    });

    if (!hasValid) return toast.error("Enter valid erected qty");

    try {
      const res = await fetch(`${prefabricated_api}/savePostFabricatedModule/details`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const error = await res.text();
        throw new Error(error || "Submit failed");
      }

      toast.success("Successfully saved to production!", { position: "top-right", autoClose: 3000 });

      await performSearch();
      setFilterRaNo("");
      setSubmitEnabled(false);
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Submit failed");
    }
  };

  const toggleDropdown = (name) => {
    setDropdownStates((prev) => ({
      ...prev,
      [name]: !prev[name],
      ...Object.keys(prev).reduce((acc, k) => (k !== name ? { ...acc, [k]: false } : acc), {}),
    }));
  };

  const handleCheckboxChange = (val, cur, set) => {
    set(cur.includes(val) ? cur.filter((v) => v !== val) : [...cur, val]);
  };

  const handleSelectAll = (opts, cur, set) => {
    set(cur.length === opts.length ? [] : [...opts]);
  };

  const formatNumber = (v) => (v == null ? "-" : Number(v).toFixed(2));

  const handleErectedQtyChange = (key, value, maxQty) => {
    const num = parseFloat(value) || 0;
    setErectedQty((prev) => ({ ...prev, [key]: value }));
    setErectedQtyErrors((prev) => ({
      ...prev,
      [key]: value === "" || (num >= 0 && num <= maxQty) ? "" : "Exceeds remaining",
    }));

    const hasQty = Object.values({ ...erectedQty, [key]: value }).some((q) => q && parseFloat(q) > 0);
    const noErrors = Object.values({ ...erectedQtyErrors, [key]: value === "" || (num >= 0 && num <= maxQty) ? "" : "Exceeds remaining" }).every((e) => !e);
    setSubmitEnabled(hasQty && noErrors && filterRaNo.trim() !== "");
  };

  const handleClear = () => {
    setFilteredData([]);
    setShowSearchResults(false);
    setRaNoFieldEnabled(false);
    setErectedQty({});
    setErectedQtyErrors({});
    setSubmitEnabled(false);
    setFilterRaNo("");
    setSelectedWorkOrders([]);
    setSelectedBuildingNames([]);
    setSelectedDepartments([]);
    setWorkOrderSearchTerm("");
    if (onClear) onClear();
  };

  const calculateGrandTotal = () =>
    filteredData.reduce((sum, group) => sum + group.plots.reduce((s, p) => s + (p.markWeight * p.remainingQty || 0), 0), 0);

  const renderCustomDropdown = (name, opts, sel, setSel, placeholder) => {
    const open = dropdownStates[name];
    const all = sel.length === opts.length && opts.length > 0;
    const hasSearch = name === "workOrder";

    return (
      <div className="tiger-dropdown-container" ref={dropdownRefs[name]}>
        <div
          className={`tiger-dropdown-select ${open ? "tiger-open" : ""}`}
          onClick={() => toggleDropdown(name)}
        >
          <span className="tiger-dropdown-text">
            {sel.length > 0 ? `${sel.length} selected` : placeholder}
          </span>
          <MdKeyboardArrowDown className={`tiger-dropdown-arrow ${open ? "tiger-rotated" : ""}`} />
        </div>
        {open && (
          <div className="tiger-dropdown-menu">
            {hasSearch && (
              <div className="tiger-dropdown-search">
                <input
                  type="text"
                  value={workOrderSearchTerm}
                  onChange={(e) => setWorkOrderSearchTerm(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Search work orders..."
                  className="tiger-dropdown-search-input"
                />
              </div>
            )}
            <div className="tiger-select-all tiger-dropdown-option">
              <label className="tiger-option-label">
                <input
                  type="checkbox"
                  checked={all}
                  onChange={() => handleSelectAll(opts, sel, setSel)}
                  className="tiger-option-checkbox"
                />
                <span className="tiger-option-text">{all ? "Deselect All" : "Select All"}</span>
              </label>
            </div>
            <div className="tiger-dropdown-separator" />
            <div className="tiger-options-list">
              {(hasSearch
                ? workOrders.filter((w) => w.toLowerCase().includes(workOrderSearchTerm.toLowerCase()))
                : opts
              ).map((opt, i) => (
                <div key={`${name}_${i}`} className="tiger-dropdown-option">
                  <label className="tiger-option-label">
                    <input
                      type="checkbox"
                      checked={sel.includes(opt)}
                      onChange={() => handleCheckboxChange(opt, sel, setSel)}
                      className="tiger-option-checkbox"
                    />
                    <span className="tiger-option-text">{opt}</span>
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="lion-full-screen-app">
      <br /><br /><br /><br /><br /><br /><br /><br /><br /><br /><br /><br /><br /><br />
      <div className="lion-header-bar">
        <h1>Search For Pre-Fabricated Erection Entries</h1>
        <div className="lion-header-buttons">
          <button className="lion-clear-btn" onClick={handleClear}>Clear All</button>
          <button
            className="lion-submit-btn"
            onClick={handleMoveToAlignment}
            disabled={!submitEnabled}
          >
            Submit
          </button>
        </div>
      </div>

      <div className="lion-filters-bar">
        <div className="lion-filter-grid">
          {renderCustomDropdown("workOrder", workOrders, selectedWorkOrders, setSelectedWorkOrders, "Select Work Order(s)")}
          {renderCustomDropdown("buildingName", buildingNames, selectedBuildingNames, setSelectedBuildingNames, "Select Building Name(s)")}
          
        </div>
        <div className="lion-filter-actions">
          <div className="fab-filter-item">
            <span className="fab-filter-label">Service Description:</span>
            <span className="fab-filter-value">
              {serviceDescription || "Not selected"}
            </span>
          </div>
          {/* <div className="fab-filter-item">
            <span className="fab-filter-label">PO Line ID (Parent):</span>
            <span className="fab-filter-value">
              {poLineId || "Not available"}
            </span>
          </div> */}
          <button className="lion-search-btn" onClick={handleSearch} disabled={loading}>
            {loading ? "Searching..." : "Search"}
          </button>
          {showSearchResults && (
            <div className="lion-ra-no-section">
              <strong>Target RA NO:</strong>
              <input
                type="text"
                value={filterRaNo}
                onChange={(e) => {
                  setFilterRaNo(e.target.value);
                  const hasQty = Object.values(erectedQty).some((q) => q && parseFloat(q) > 0);
                  const noErrors = Object.values(erectedQtyErrors).every((e) => !e);
                  setSubmitEnabled(hasQty && noErrors && e.target.value.trim() !== "");
                }}
                placeholder="Enter target RA NO"
                className="lion-ra-no-input"
                disabled={!raNoFieldEnabled}
              />
            </div>
          )}
        </div>
      </div>

      {showSearchResults && (
        <div className="elephant-table-container">
          {loading && (
            <div className="zebra-loading-full">
              <div>Loading...</div>
            </div>
          )}

          {filteredData.length === 0 ? (
            <div className="elephant-empty-message">No remaining items found.</div>
          ) : (
            <>
              <div className="elephant-table-scroll-wrapper">
                <table className="elephant-data-table">
                  <thead>
                    <tr>
                      <th className="col-items">Items</th>
                      <th className="col-drawing">Drawing No</th>
                      <th className="col-rano">Lot No</th>
                      <th className="col-mark">Mark No</th>
                      <th className="col-weight">Mark Weight</th>
                      <th className="col-qty">Original Qty</th>
                      <th className="col-remaining">Remaining Qty</th>
                      <th className="col-total">Total Weight</th>
                      <th className="col-erected">Erected Qty</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredData.map((group, groupIdx) => {
                      const markTotal = group.plots.reduce((s, p) => s + (p.markWeight * p.remainingQty || 0), 0);
                      return (
                        <React.Fragment key={groupIdx}>
                          {group.plots.map((plot, plotIdx) => {
                            const isFirst = plotIdx === 0;
                            const key = `row_${groupIdx}_${plotIdx}`;
                            return (
                              <tr key={key} className="data-row">
                                <td className="cell-items">
                                  {isFirst && <IoMdOpen className="icon-open" />}
                                </td>
                                <td className="cell-drawing">
                                  {isFirst ? group.drawingNo : ""}
                                </td>
                                <td className="cell-rano">{plot.plotNumber}</td>
                                <td className="cell-mark">
                                  {isFirst ? group.markNo : ""}
                                </td>
                                <td className="cell-weight">{formatNumber(plot.markWeight)}</td>
                                <td className="cell-original">{formatNumber(group.originalQty)}</td>
                                <td className="cell-remaining">{formatNumber(plot.remainingQty)}</td>
                                <td className="cell-total">{formatNumber(plot.markWeight * plot.remainingQty)}</td>
                                <td className="cell-erected">
                                  <input
                                    type="text"
                                    value={erectedQty[key] || ""}
                                    onChange={(e) => handleErectedQtyChange(key, e.target.value, plot.remainingQty)}
                                    className={`erected-input ${erectedQtyErrors[key] ? "error" : ""}`}
                                    placeholder="0"
                                  />
                                  {erectedQtyErrors[key] && (
                                    <div className="error-text">{erectedQtyErrors[key]}</div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                          <tr className="mark-sum-row">
                            <td colSpan="6"></td>
                            <td className="sum-label">{group.markNo} Sum</td>
                            <td className="sum-value">
                              {formatNumber(markTotal)}
                            </td>
                            <td></td>
                          </tr>
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="grand-total-footer">
                <div className="grand-total-label">GRAND TOTAL:</div>
                <div className="grand-total-value">{formatNumber(calculateGrandTotal())}</div>
              </div>
            </>
          )}
        </div>
      )}
      <ToastContainer 
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
      />
    </div>
  );
};

export default PreFabricatedErection;