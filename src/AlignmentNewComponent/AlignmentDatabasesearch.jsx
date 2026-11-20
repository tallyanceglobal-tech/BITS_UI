import { useState, useEffect, useRef } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IoMdOpen } from "react-icons/io";
import Decimal from "decimal.js";
import "../ErectionNewComponent/erection-database-search.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const alignment_api = `${API_NATURAL.MAIN_API}/api/V2.0`;
const user_role = `${API_NATURAL.MAIN_API}/api`;

const ADMIN_ROLES = ["admin", "super admin", "security admin"];

const AlignmentDatabasesearch = ({ onClear, selectedFilters = {} }) => {
  const [loading, setLoading] = useState(false);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [buildingNames, setBuildingNames] = useState([]);
  const [projectNames, setProjectNames] = useState([]);
  const [selectedWorkOrders, setSelectedWorkOrders] = useState([]);
  const [selectedBuildingNames, setSelectedBuildingNames] = useState([]);
  const [selectedProjectNames, setSelectedProjectNames] = useState([]);
  const [workOrderSearchTerm, setWorkOrderSearchTerm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dropdownStates, setDropdownStates] = useState({
    workOrder: false,
    buildingName: false,
    projectName: false,
  });
  const [filterRaNo, setFilterRaNo] = useState("");
  const [raNoFieldEnabled, setRaNoFieldEnabled] = useState(false);
  const [alignmentQty, setAlignmentQty] = useState({});
  const [alignmentQtyErrors, setAlignmentQtyErrors] = useState({});
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 100;
  const [userRole, setUserRole] = useState("");
  const [canSubmitAlignment, setCanSubmitAlignment] = useState(false);
  const [roleLoaded, setRoleLoaded] = useState(false);
  const [showAccessPopup, setShowAccessPopup] = useState(false);

  const { poLineId = null, serviceDescription = "" } = selectedFilters;

  const dropdownRefs = {
    workOrder: useRef(null),
    buildingName: useRef(null),
    projectName: useRef(null),
  };

  // ========== FIXED ROLE LOGIC ==========
  const fetchUserRole = async () => {
    try {
      const res = await api.get(`${user_role}/user/role`);
      const rawRole = res.data?.role || res.data?.Role || "";
      const role = rawRole.toString().trim().toLowerCase().replace(/_/g, " ");

      setUserRole(role || "read-only");

      // Admin / Super Admin / Security Admin → full access
      const hasAccess = ADMIN_ROLES.includes(role);
      setCanSubmitAlignment(hasAccess);
    } catch (err) {
      console.error("Role fetch failed:", err);
      setUserRole("read-only");
      setCanSubmitAlignment(false);
    } finally {
      setRoleLoaded(true);
    }
  };

  const toggleDropdown = (name) => {
    setDropdownStates((prev) => ({
      ...prev,
      [name]: !prev[name],
      ...(name !== "workOrder" && { workOrder: false }),
      ...(name !== "buildingName" && { buildingName: false }),
      ...(name !== "projectName" && { projectName: false }),
    }));
  };

  const handleCheckboxChange = (val, cur, set) => {
    const next = cur.includes(val) ? cur.filter((v) => v !== val) : [...cur, val];
    set(next);
  };

  const handleSelectAll = (opts, cur, set) => {
    if (cur.length === opts.length && opts.length > 0) set([]);
    else set([...opts]);
  };

  const fetchWorkOrders = async () => {
    try {
      const res = await api.get(`${alignment_api}/alignment-assigned-ra-no/work-orders`);
      if (res) {
        setWorkOrders((res.data || []).sort());
      } else {
        toast.error("Failed to load work orders");
      }
    } catch (error) {
      toast.error("Failed to load work orders");
    }
  };

  const fetchBuildings = async (workOrdersList) => {
    if (!workOrdersList?.length) {
      setBuildingNames([]);
      return;
    }
    try {
      const woParam = workOrdersList.map((wo) => `workOrders=${encodeURIComponent(wo)}`).join("&");
      const res = await api.get(`${alignment_api}/alignment-assigned-ra-no/buildings?${woParam}`);
      if (res) {
        setBuildingNames((res.data || []).sort());
      } else {
        toast.error("Failed to load buildings");
      }
    } catch (error) {
      toast.error("Failed to load buildings");
    }
  };

  const fetchProjects = async (workOrdersList, buildingsList) => {
    if (!workOrdersList.length || !buildingsList.length) {
      setProjectNames([]);
      return;
    }
    try {
      const woParam = workOrdersList.map((wo) => `workOrders=${encodeURIComponent(wo)}`).join("&");
      const bParam = buildingsList.map((b) => `buildings=${encodeURIComponent(b)}`).join("&");
      const res = await api.get(
        `${alignment_api}/alignment-assigned-ra-no/projects?${woParam}&${bParam}`
      );
      if (res) {
        setProjectNames((res.data || []).sort());
      } else {
        toast.error("Failed to load projects");
      }
    } catch (error) {
      toast.error("Failed to load projects");
    }
  };

  useEffect(() => {
    fetchUserRole();
    fetchWorkOrders();

    if (selectedFilters.workOrder) {
      setSelectedWorkOrders([selectedFilters.workOrder]);
    }
  }, [selectedFilters.workOrder]);

  useEffect(() => {
    if (selectedWorkOrders.length > 0) {
      fetchBuildings(selectedWorkOrders);
    } else {
      setBuildingNames([]);
      setSelectedBuildingNames([]);
      setProjectNames([]);
      setSelectedProjectNames([]);
    }
  }, [selectedWorkOrders]);

  useEffect(() => {
    if (selectedWorkOrders.length > 0 && selectedBuildingNames.length > 0) {
      fetchProjects(selectedWorkOrders, selectedBuildingNames);
    } else {
      setProjectNames([]);
      setSelectedProjectNames([]);
    }
  }, [selectedWorkOrders, selectedBuildingNames]);

  useEffect(() => {
    if (
      selectedWorkOrders.length > 0 &&
      selectedBuildingNames.length > 0 &&
      selectedProjectNames.length > 0
    ) {
      performSearch();
    } else {
      setShowSearchResults(false);
      setFilteredData([]);
    }
  }, [selectedWorkOrders, selectedBuildingNames, selectedProjectNames]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      Object.keys(dropdownRefs).forEach((key) => {
        if (dropdownRefs[key]?.current && !dropdownRefs[key].current.contains(event.target)) {
          setDropdownStates((prev) => ({ ...prev, [key]: false }));
        }
      });
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const performSearch = async () => {
    if (selectedWorkOrders.length === 0) {
      toast.warning("Please select at least one Work Order");
      return;
    }
    if (selectedBuildingNames.length === 0) {
      toast.warning("Please select at least one Building");
      return;
    }

    setLoading(true);
    try {
      const workOrder = selectedWorkOrders[0];
      const buildingName = selectedBuildingNames[0];
      const projectName = selectedProjectNames.length > 0 ? selectedProjectNames[0] : null;

      let url = `${alignment_api}/alignment-assigned-ra-no/getalignmentassignedrano/details?workOrder=${encodeURIComponent(
        workOrder
      )}&buildingName=${encodeURIComponent(buildingName)}`;
      if (projectName) {
        url += `&projectName=${encodeURIComponent(projectName)}`;
      }

      const res = await api.get(url);
      if (!res) throw new Error("API error");

      const apiResponse = res.data;
      const rawGroups = apiResponse.data || [];

      const processed = rawGroups
        .map((group) => ({
          drawingNo: group.drawingNo,
          markNo: group.markNo,
          raNoGroups: (group.raNoGroups || []).map((rg) => {
            const originalRaNo = rg.raNo;
            const displayRaNo =
              originalRaNo === "RA.NO" && rg.lotNumber ? rg.lotNumber : originalRaNo;

            return {
              raNoDisplay: displayRaNo,
              originalRaNo: originalRaNo,
              tag: originalRaNo === "RA.NO" ? "prefab" : "align",
              markWeight: new Decimal(rg.markWeight || 0),
              remainingQty: new Decimal(rg.displayMarkQty || 0),
              remainingTotalWeight: new Decimal(rg.displayTotalWeight || 0),
            };
          }),
        }))
        .filter((g) => g.raNoGroups.length > 0);

      setTableData(processed);
      setFilteredData(processed);
      setShowSearchResults(true);
      setRaNoFieldEnabled(true);
      setCurrentPage(1);

      const qtyObj = {};
      const errObj = {};
      processed.forEach((g, gi) => {
        g.raNoGroups.forEach((_, ri) => {
          const key = `row_${gi}_${ri}`;
          qtyObj[key] = "";
          errObj[key] = "";
        });
      });
      setAlignmentQty(qtyObj);
      setAlignmentQtyErrors(errObj);
      setSubmitEnabled(false);

      processed.length === 0
        ? toast.info("No remaining items found")
        : toast.success(`Found ${processed.length} items`);
    } catch (err) {
      toast.error("Search failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    performSearch();
  };

  const formatNumber = (v) => {
    if (v == null || v === "") return "-";
    const num = v instanceof Decimal ? v : new Decimal(v);
    return num.isNaN() ? "-" : num.toFixed(2);
  };

  const handleAlignmentQtyChange = (key, value, remainingQty) => {
    const num = value === "" ? new Decimal(0) : new Decimal(value);
    setAlignmentQty((prev) => ({ ...prev, [key]: value }));

    if (value === "" || (num.gte(0) && num.lte(remainingQty))) {
      setAlignmentQtyErrors((prev) => ({ ...prev, [key]: "" }));
    } else {
      setAlignmentQtyErrors((prev) => ({ ...prev, [key]: "Exceeds remaining" }));
    }

    const hasQty = Object.values({ ...alignmentQty, [key]: value }).some(
      (q) => q && Number(q) > 0
    );
    const noErrors = Object.values(alignmentQtyErrors).every((err) => !err);
    setSubmitEnabled(hasQty && noErrors && filterRaNo.trim() !== "");
  };

  const handleSubmit = async () => {
    if (!canSubmitAlignment) {
      setShowAccessPopup(true);
      return;
    }
    if (!filterRaNo.trim()) {
      toast.warning("Enter target RA NO");
      return;
    }

    setSubmitting(true);
    try {
      const payload = [];
      const updatedData = filteredData.map((mg, mi) => ({
        ...mg,
        raNoGroups: mg.raNoGroups.map((rg, ri) => {
          const key = `row_${mi}_${ri}`;
          const enteredQty = Number(alignmentQty[key] || 0);
          if (enteredQty > 0) {
            payload.push({
              drawingNo: mg.drawingNo,
              markNo: mg.markNo,
              sourceRaNo: rg.originalRaNo,
              targetRaNo: filterRaNo.trim().toUpperCase(),
              qty: enteredQty,
              lineId: poLineId,
              orderId: selectedFilters.orderId || null,
              markWeight: rg.markWeight.toNumber(),
              workOrder: selectedWorkOrders[0],
              buildingName: selectedBuildingNames[0],
              projectName: selectedProjectNames[0],
              sourcemodule: serviceDescription || null,
              parentlineId: poLineId || null,
            });
            const newRemaining = rg.remainingQty.minus(enteredQty);
            return {
              ...rg,
              remainingQty: newRemaining,
              remainingTotalWeight: newRemaining.mul(rg.markWeight),
            };
          }
          return rg;
        }),
      }));

      if (payload.length === 0) {
        toast.warning("No quantity entered");
        return;
      }

      await api.post(`${alignment_api}/alignment-production/submit`, payload);
      toast.success("Submitted successfully!");

      const cleaned = updatedData
        .map((g) => ({
          ...g,
          raNoGroups: g.raNoGroups.filter((rg) => rg.remainingQty.gt(0)),
        }))
        .filter((g) => g.raNoGroups.length > 0);

      setFilteredData(cleaned);
      setTableData(cleaned);
      setAlignmentQty({});
      setAlignmentQtyErrors({});
      setFilterRaNo("");
      setSubmitEnabled(false);
    } catch (err) {
      toast.error("Submit failed: " + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = () => {
    onClear?.();
    setFilteredData([]);
    setTableData([]);
    setShowSearchResults(false);
    setRaNoFieldEnabled(false);
    setAlignmentQty({});
    setAlignmentQtyErrors({});
    setSubmitEnabled(false);
    setFilterRaNo("");
    setSelectedWorkOrders([]);
    setSelectedBuildingNames([]);
    setSelectedProjectNames([]);
    setWorkOrderSearchTerm("");
    setCurrentPage(1);
    toast.info("Cleared");
  };

  const calculateTotalMarkWeight = () =>
    filteredData.reduce(
      (sum, mg) =>
        sum.plus(
          mg.raNoGroups.reduce(
            (raSum, rg) => raSum.plus(rg.remainingTotalWeight || new Decimal(0)),
            new Decimal(0)
          )
        ),
      new Decimal(0)
    );

  const totalRows = filteredData.reduce((sum, mg) => sum + mg.raNoGroups.length, 0);
  const totalPages = Math.ceil(totalRows / rowsPerPage);

  const getPaginatedRows = () => {
    let rowIndex = 0;
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const result = [];

    for (let mg of filteredData) {
      const groupRows = mg.raNoGroups
        .map((rg, ri) => {
          const globalIndex = rowIndex++;
          if (globalIndex >= start && globalIndex < end) {
            return {
              mg,
              rg,
              ri,
              showDrawing: ri === 0,
              showMark: ri === 0,
              mi: filteredData.indexOf(mg),
            };
          }
          return null;
        })
        .filter(Boolean);

      if (groupRows.length > 0) result.push({ mg, rows: groupRows });
    }
    return result;
  };

  const paginatedData = getPaginatedRows();

  const renderCustomDropdown = (name, opts, sel, setSel, placeholder) => {
    const open = dropdownStates[name];
    const all = sel.length === opts.length && opts.length > 0;
    return (
      <div className="dropdown-container" ref={dropdownRefs[name]}>
        <div
          className={`dropdown-select ${open ? "open" : ""}`}
          onClick={() => toggleDropdown(name)}
        >
          <span className="dropdown-text">
            {sel.length > 0 ? `${sel.length} selected` : placeholder}
          </span>
          <MdKeyboardArrowDown className={`dropdown-arrow ${open ? "rotated" : ""}`} />
        </div>
        {open && (
          <div className="dropdown-menu">
            {name === "workOrder" && (
              <div className="dropdown-search">
                <input
                  type="text"
                  value={workOrderSearchTerm}
                  onChange={(e) => setWorkOrderSearchTerm(e.target.value)}
                  placeholder="Search..."
                  className="dropdown-search-input"
                />
              </div>
            )}
            <div className="dropdown-option select-all">
              <label className="option-label">
                <input
                  type="checkbox"
                  checked={all}
                  onChange={() => handleSelectAll(opts, sel, setSel)}
                  className="option-checkbox"
                />
                <span className="option-text">{all ? "Deselect All" : "Select All"}</span>
              </label>
            </div>
            <div className="dropdown-separator" />
            <div className="options-list">
              {(name === "workOrder"
                ? opts.filter((w) =>
                    w.toLowerCase().includes(workOrderSearchTerm.toLowerCase())
                  )
                : opts
              ).map((opt, i) => (
                <div key={`${name}_${i}`} className="dropdown-option">
                  <label className="option-label">
                    <input
                      type="checkbox"
                      checked={sel.includes(opt)}
                      onChange={() => handleCheckboxChange(opt, sel, setSel)}
                      className="option-checkbox"
                    />
                    <span className="option-text">{opt}</span>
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
    <>
      <style>{`
        .tag-align { background:#9333ea; color:white; padding:2px 8px; border-radius:4px; font-size:10px; }
        .tag-prefab { background:#f59e0b; color:white; padding:2px 8px; border-radius:4px; font-size:10px; }
        * { box-sizing: border-box; }
        body, html { margin:0; padding:0; height:100%; font-family: 'Segoe UI', sans-serif; background:#f8fafc; }
        .full-screen-app { min-height: 100vh; display: flex; flex-direction: column; }
        .header-bar { background: #1a202c; color: white; padding: 16px 24px; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 1000; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header-bar h1 { margin:0; font-size: 22px; font-weight: 600; }
        .header-buttons button { padding: 10px 20px; border: none; border-radius: 6px; font-weight: 600; cursor: pointer; margin-left: 12px; }
        .clear-btn { background: #e53e3e; color: white; }
        .submit-btn { background: #3182ce; color: white; }
        .submit-btn:disabled { background: #a0aec0; cursor: not-allowed; }
        .filters-bar { background: white; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
        .filter-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 20px; margin-bottom: 20px; }
        .filter-actions { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px; }
        .search-btn { background: #3182ce; color: white; border: none; padding: 12px 32px; border-radius: 6px; font-weight: 600; cursor: pointer; }
        .table-fullscreen { flex: 1; overflow: hidden; display: flex; flex-direction: column; }
        .table-wrapper { flex: 1; overflow: auto; }
        .data-table { width: 100%; border-collapse: collapse; min-width: 1600px; }
        .data-table thead { position: sticky; top: 0; z-index: 10; background: #2d3748; }
        .data-table th { padding: 16px 12px; text-align: left; color: white; font-weight: 600; font-size: 13px; }
        .data-table td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
        .data-table tbody tr:hover { background: #f7fafc; }
        .table-footer { position: sticky; bottom: 0; background: white; border-top: 3px double #2d3748; z-index: 10; }
        .total-row { background: #edf2f7 !important; font-weight: 700; }
        .pagination-bar { padding: 16px 24px; background: white; border-top: 1px solid #e2e8f0; text-align: center; font-size: 14px; }
        .pagination-bar button { padding: 8px 16px; margin: 0 8px; border: 1px solid #e2e8f0; background: white; border-radius: 6px; cursor: pointer; }
        .pagination-bar button:hover { background: #edf2f7; }
        .pagination-bar button:disabled { opacity: 0.5; cursor: not-allowed; }
        .alignment-qty-input { width: 90px; padding: 6px 8px; border: 1px solid #cbd5e0; border-radius: 4px; font-size: 13px; }
        .alignment-qty-input.error { border-color: #e53e3e; }
        .error-message { color: #e53e3e; font-size: 11px; }
        .loading-full { position: fixed; inset: 0; background: rgba(255,255,255,0.95); display: flex; justify-content: center; align-items: center; z-index: 9999; }
      `}</style>

      <div className="full-screen-app">
        <div className="header-bar">
          <h1>Alignment Search</h1>
          <div className="header-buttons">
            <button className="search-btn" onClick={handleSearch} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            {onClear && (
              <button className="clear-btn" onClick={handleClear}>
                Clear All
              </button>
            )}
            <button
              className="submit-btn"
              onClick={handleSubmit}
              disabled={!submitEnabled || loading || submitting || !roleLoaded}
              style={{
                backgroundColor: roleLoaded && canSubmitAlignment ? "#3182ce" : "#a0aec0",
                cursor: roleLoaded && canSubmitAlignment ? "pointer" : "not-allowed",
              }}
            >
              {submitting ? "Submitting..." : roleLoaded ? "Submit" : "Loading..."}
            </button>
          </div>
        </div>

        <div className="filters-bar">
          <div className="filter-grid">
            {renderCustomDropdown(
              "workOrder",
              workOrders,
              selectedWorkOrders,
              setSelectedWorkOrders,
              "Select Work Order(s)"
            )}
            {renderCustomDropdown(
              "buildingName",
              buildingNames,
              selectedBuildingNames,
              setSelectedBuildingNames,
              "Select Building Name(s)"
            )}
            {renderCustomDropdown(
              "projectName",
              projectNames,
              selectedProjectNames,
              setSelectedProjectNames,
              "Select Project(s)"
            )}
          </div>
          <div className="filter-actions">
            <div className="fab-filter-item">
              <span className="fab-filter-label">Service Description:</span>
              <span className="fab-filter-value">
                {serviceDescription || "Not selected"}
              </span>
            </div>
            <button className="search-btn" onClick={handleSearch} disabled={loading}>
              {loading ? "Searching..." : "Search"}
            </button>
            {showSearchResults && (
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <strong>Target RA NO:</strong>
                <input
                  type="text"
                  value={filterRaNo}
                  onChange={(e) => {
                    setFilterRaNo(e.target.value);
                    const hasQty = Object.values(alignmentQty).some(
                      (q) => q && Number(q) > 0
                    );
                    const noErrors = Object.values(alignmentQtyErrors).every(
                      (err) => !err
                    );
                    setSubmitEnabled(
                      hasQty && noErrors && e.target.value.trim() !== ""
                    );
                  }}
                  placeholder="Enter target RA NO"
                  style={{
                    padding: "10px 14px",
                    border: "1px solid #cbd5e0",
                    borderRadius: "6px",
                    width: "220px",
                  }}
                  disabled={!raNoFieldEnabled}
                />
              </div>
            )}
          </div>
        </div>

        {showSearchResults && (
          <div className="table-fullscreen">
            {loading && (
              <div className="loading-full">
                <div style={{ fontSize: "20px", fontWeight: "600" }}>Loading data...</div>
              </div>
            )}

            {filteredData.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "80px",
                  color: "#718096",
                  fontSize: "18px",
                }}
              >
                No remaining items found.
              </div>
            ) : (
              <>
                <div className="table-wrapper">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Items</th>
                        <th>Drawing No</th>
                        <th>RA NO / LOT NO</th>
                        <th>Mark No</th>
                        <th>Mark Weight</th>
                        <th>Remaining Qty</th>
                        <th>Total Weight</th>
                        <th>Align Qty</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedData.map(({ mg, rows }) => (
                        <>
                          {rows.map(({ rg, ri, showDrawing, showMark, mi }) => {
                            const key = `row_${mi}_${ri}`;
                            return (
                              <tr key={key}>
                                <td>
                                  <IoMdOpen style={{ color: "#9333ea", fontSize: "18px" }} />
                                </td>
                                <td>{showDrawing ? mg.drawingNo : ""}</td>
                                <td>
                                  <div
                                    style={{
                                      display: "flex",
                                      alignItems: "center",
                                      gap: "8px",
                                    }}
                                  >
                                    {rg.raNoDisplay}
                                    <span className={`tag-${rg.tag}`}>
                                      {rg.tag.toUpperCase()}
                                    </span>
                                  </div>
                                </td>
                                <td>{showMark ? mg.markNo : ""}</td>
                                <td>{formatNumber(rg.markWeight)}</td>
                                <td>{formatNumber(rg.remainingQty)}</td>
                                <td>{formatNumber(rg.remainingTotalWeight)}</td>
                                <td>
                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "4px",
                                    }}
                                  >
                                    <input
                                      type="text"
                                      value={alignmentQty[key] || ""}
                                      onChange={(e) =>
                                        handleAlignmentQtyChange(
                                          key,
                                          e.target.value,
                                          rg.remainingQty
                                        )
                                      }
                                      className={`alignment-qty-input ${
                                        alignmentQtyErrors[key] ? "error" : ""
                                      }`}
                                      placeholder="0"
                                    />
                                    {alignmentQtyErrors[key] && (
                                      <span className="error-message">
                                        {alignmentQtyErrors[key]}
                                      </span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                          {rows.length > 0 && (
                            <tr className="total-row">
                              <td colSpan="3"></td>
                              <td>{mg.markNo} Sum</td>
                              <td colSpan="3">
                                {formatNumber(
                                  mg.raNoGroups.reduce(
                                    (s, g) =>
                                      s.plus(g.remainingTotalWeight || new Decimal(0)),
                                    new Decimal(0)
                                  )
                                )}
                              </td>
                              <td></td>
                            </tr>
                          )}
                        </>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="table-footer">
                  <table className="data-table" style={{ width: "100%" }}>
                    <tfoot>
                      <tr className="total-row">
                        <td
                          colSpan="6"
                          style={{ textAlign: "right", paddingRight: "20px" }}
                        >
                          <strong>GRAND TOTAL:</strong>
                        </td>
                        <td colSpan="1">
                          <strong>{formatNumber(calculateTotalMarkWeight())}</strong>
                        </td>
                        <td></td>
                      </tr>

                      <tr
                        className="total-row"
                        style={{ backgroundColor: "#e6f0ff", fontWeight: "700" }}
                      >
                        <td
                          colSpan="6"
                          style={{ textAlign: "right", paddingRight: "20px" }}
                        >
                          <strong>TOTAL WEIGHT:</strong>
                        </td>
                        <td colSpan="2" style={{ textAlign: "left" }}>
                          {(() => {
                            const totalKG = calculateTotalMarkWeight();
                            const totalMT = totalKG.div(1000);
                            return (
                              <>
                                <span style={{ marginRight: "40px" }}>
                                  {formatNumber(totalKG)} KG
                                </span>
                                <span>{formatNumber(totalMT)} MT</span>
                              </>
                            );
                          })()}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="pagination-bar">
                    <button
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                    <span>
                      Page <strong>{currentPage}</strong> of{" "}
                      <strong>{totalPages}</strong> ({totalRows} rows)
                    </span>
                    <button
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {showAccessPopup && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.6)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 9999,
            }}
          >
            <div
              style={{
                backgroundColor: "#fff",
                padding: "35px",
                borderRadius: "15px",
                boxShadow: "0 10px 25px rgba(0,0,0,0.3)",
                textAlign: "center",
                width: "350px",
              }}
            >
              <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
              <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
                Your role is <b>{userRole.toUpperCase()}</b>. <br />
                You don’t have permission to <b>submit alignment entries</b>.
              </p>
              <button
                onClick={() => setShowAccessPopup(false)}
                style={{
                  backgroundColor: "#2563eb",
                  color: "white",
                  padding: "10px 25px",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontWeight: "bold",
                }}
              >
                OK
              </button>
            </div>
          </div>
        )}
      </div>

      <ToastContainer position="bottom-right" theme="colored" />
    </>
  );
};

export default AlignmentDatabasesearch;