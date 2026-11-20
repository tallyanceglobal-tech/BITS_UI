import { useState, useEffect, useRef } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IoMdOpen } from "react-icons/io";
import Decimal from "decimal.js";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const painting_assigned_api = `${API_NATURAL.MAIN_API}/api/V2.0/painting-assigned`;
const painting_production_api = `${API_NATURAL.MAIN_API}/api/V2.0/painting-production`;
const user_role = `${API_NATURAL.MAIN_API}/api`;

const ADMIN_ROLES = ["admin", "super admin", "security admin"];

const PaintingDatabasesearch = ({ onClear, selectedFilters = {} }) => {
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
  const [assignRaNo, setAssignRaNo] = useState("");
  const [paintingQty, setPaintingQty] = useState({});
  const [paintingQtyErrors, setPaintingQtyErrors] = useState({});
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 100;
  const [userRole, setUserRole] = useState("");
  const [canSubmit, setCanSubmit] = useState(false);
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
      setCanSubmit(hasAccess);
    } catch (err) {
      console.error("Role fetch failed:", err);
      setUserRole("read-only");
      setCanSubmit(false);
    } finally {
      setRoleLoaded(true);
    }
  };

  useEffect(() => {
    fetchUserRole();
    fetchWorkOrders();

    if (selectedFilters.workOrder) {
      setSelectedWorkOrders([selectedFilters.workOrder]);
    }
  }, [selectedFilters.workOrder]);

  const fetchWorkOrders = async () => {
    try {
      const res = await api.get(`${painting_assigned_api}/report/work-orders`);
      if (res) {
        setWorkOrders((res.data || []).sort());
      } else {
        toast.error("Failed to load Work Orders");
      }
    } catch (err) {
      toast.error("Failed to load Work Orders");
    }
  };

  useEffect(() => {
    if (selectedWorkOrders.length > 0) {
      const fetchBuildings = async () => {
        try {
          const params = new URLSearchParams();
          selectedWorkOrders.forEach((wo) => params.append("workOrders", wo));
          const res = await api.get(`${painting_assigned_api}/report/buildings?${params}`);
          if (res) {
            setBuildingNames((res.data || []).sort());
          } else {
            toast.error("Failed to load Buildings");
          }
        } catch (err) {
          toast.error("Failed to load Buildings");
        }
      };
      fetchBuildings();
    } else {
      setBuildingNames([]);
      setSelectedBuildingNames([]);
      setProjectNames([]);
      setSelectedProjectNames([]);
    }
  }, [selectedWorkOrders]);

  useEffect(() => {
    if (selectedWorkOrders.length > 0 && selectedBuildingNames.length > 0) {
      const fetchProjects = async () => {
        try {
          const params = new URLSearchParams();
          selectedWorkOrders.forEach((wo) => params.append("workOrders", wo));
          selectedBuildingNames.forEach((b) => params.append("buildings", b));
          const res = await api.get(`${painting_assigned_api}/report/projects?${params}`);
          if (res) {
            setProjectNames((res.data || []).sort());
          } else {
            toast.error("Failed to load Projects");
          }
        } catch (err) {
          toast.error("Failed to load Projects");
        }
      };
      fetchProjects();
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
        if (dropdownRefs[key].current && !dropdownRefs[key].current.contains(event.target)) {
          setDropdownStates((prev) => ({ ...prev, [key]: false }));
        }
      });
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleDropdown = (name) => {
    setDropdownStates((prev) => {
      const newState = { ...prev };
      Object.keys(newState).forEach((k) => (newState[k] = k === name ? !prev[name] : false));
      return newState;
    });
  };

  const handleCheckboxChange = (value, selected, setSelected) => {
    setSelected((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const handleSelectAll = (options, selected, setSelected) => {
    setSelected(selected.length === options.length ? [] : [...options]);
  };

  const performSearch = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      selectedWorkOrders.forEach((wo) => params.append("workOrders", wo));
      selectedBuildingNames.forEach((b) => params.append("buildings", b));
      if (selectedProjectNames.length > 0) {
        selectedProjectNames.forEach((p) => params.append("projects", p));
      }

      const res = await api.get(`${painting_assigned_api}/search-by-filters?${params}`);
      if (!res) throw new Error("API error");
      const { data } = res.data;

      const processed = data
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
              tag: originalRaNo === "RA.NO" ? "prefab" : "painting",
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
      setPaintingQty(qtyObj);
      setPaintingQtyErrors(errObj);
      setSubmitEnabled(false);

      toast.success(`Found ${processed.flatMap((g) => g.raNoGroups).length} items`);
    } catch (err) {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    performSearch();
  };

  const handlePaintingQtyChange = (key, value, remainingQty) => {
    const num = value === "" ? new Decimal(0) : new Decimal(value);
    setPaintingQty((prev) => ({ ...prev, [key]: value }));

    if (value === "" || (num.gte(0) && num.lte(remainingQty))) {
      setPaintingQtyErrors((prev) => ({ ...prev, [key]: "" }));
    } else {
      setPaintingQtyErrors((prev) => ({ ...prev, [key]: "Exceeds remaining" }));
    }

    const hasQty = Object.values({ ...paintingQty, [key]: value }).some(
      (q) => q && Number(q) > 0
    );
    const noErrors = Object.values(paintingQtyErrors).every((err) => !err);
    setSubmitEnabled(hasQty && noErrors && assignRaNo.trim() !== "");
  };

  const handleSubmitProduction = async () => {
    if (!canSubmit) {
      setShowAccessPopup(true);
      return;
    }
    if (!assignRaNo.trim()) {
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
          const enteredQty = Number(paintingQty[key] || 0);
          if (enteredQty > 0) {
            payload.push({
              drawingNo: mg.drawingNo,
              markNo: mg.markNo,
              sourceRaNo: rg.originalRaNo,
              targetRaNo: assignRaNo.trim().toUpperCase(),
              qty: enteredQty,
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

      await api.post(`${painting_production_api}/submit`, payload);
      toast.success("Submitted successfully!");

      const cleaned = updatedData
        .map((g) => ({
          ...g,
          raNoGroups: g.raNoGroups.filter((rg) => rg.remainingQty.gt(0)),
        }))
        .filter((g) => g.raNoGroups.length > 0);

      setFilteredData(cleaned);
      setTableData(cleaned);
      setPaintingQty({});
      setPaintingQtyErrors({});
      setAssignRaNo("");
      setSubmitEnabled(false);
    } catch (err) {
      toast.error("Submit failed: " + (err.response?.data?.message || err.message));
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = () => {
    setSelectedWorkOrders([]);
    setSelectedBuildingNames([]);
    setSelectedProjectNames([]);
    setWorkOrderSearchTerm("");
    setTableData([]);
    setFilteredData([]);
    setShowSearchResults(false);
    setCurrentPage(1);
    setAssignRaNo("");
    setPaintingQty({});
    setPaintingQtyErrors({});
    if (onClear) onClear();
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

  const formatNumber = (v) => {
    if (v == null || v === "") return "0.000";
    const num = v instanceof Decimal ? v : new Decimal(v);
    return num.toFixed(3);
  };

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
            {sel.length ? `${sel.length} selected` : placeholder}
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
              <label>
                <input
                  type="checkbox"
                  checked={all}
                  onChange={() => handleSelectAll(opts, sel, setSel)}
                />
                {all ? "Deselect All" : "Select All"}
              </label>
            </div>
            <div className="dropdown-separator" />
            <div className="options-list">
              {(name === "workOrder"
                ? opts.filter((o) =>
                    o.toLowerCase().includes(workOrderSearchTerm.toLowerCase())
                  )
                : opts
              ).map((opt, i) => (
                <div key={`${name}_${i}`} className="dropdown-option">
                  <label>
                    <input
                      type="checkbox"
                      checked={sel.includes(opt)}
                      onChange={() => handleCheckboxChange(opt, sel, setSel)}
                    />
                    {opt}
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
        .tag-painting { background:#10b981; color:white; padding:2px 8px; border-radius:4px; font-size:10px; }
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
          <h1>Painting Search</h1>
          <div className="header-buttons">
            <button className="search-btn" onClick={handleSearch} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <button className="clear-btn" onClick={handleClear}>
              Clear All
            </button>
            <button
              className="submit-btn"
              onClick={handleSubmitProduction}
              disabled={!submitEnabled || loading || submitting || !roleLoaded}
              style={{
                backgroundColor: roleLoaded && canSubmit ? "#3182ce" : "#a0aec0",
                cursor: roleLoaded && canSubmit ? "pointer" : "not-allowed",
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
              "Select Building(s)"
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
                  value={assignRaNo}
                  onChange={(e) => {
                    setAssignRaNo(e.target.value);
                    const hasQty = Object.values(paintingQty).some(
                      (q) => q && Number(q) > 0
                    );
                    const noErrors = Object.values(paintingQtyErrors).every(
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
                        <th>Painting Qty</th>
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
                                  {showDrawing ? (
                                    <IoMdOpen style={{ color: "#10b981", fontSize: "18px" }} />
                                  ) : (
                                    ""
                                  )}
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
                                      {rg.tag === "prefab" ? "PREFAB" : "PAINT"}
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
                                      value={paintingQty[key] || ""}
                                      onChange={(e) =>
                                        handlePaintingQtyChange(
                                          key,
                                          e.target.value,
                                          rg.remainingQty
                                        )
                                      }
                                      className={`alignment-qty-input ${
                                        paintingQtyErrors[key] ? "error" : ""
                                      }`}
                                      placeholder="0"
                                    />
                                    {paintingQtyErrors[key] && (
                                      <span className="error-message">
                                        {paintingQtyErrors[key]}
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
                        style={{ backgroundColor: "#d4f4e2", fontWeight: "700" }}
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
                You don’t have permission to <b>submit painting entries</b>.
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

export default PaintingDatabasesearch;