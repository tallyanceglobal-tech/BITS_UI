import { useState, useEffect, useRef } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { IoMdOpen } from "react-icons/io";
import Decimal from "decimal.js";
import "../ErectionNewComponent/erection-database-search.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const erection_api = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ErectionDatabaseSearch = ({ onClear, selectedFilters = {} }) => {
  const [loading, setLoading] = useState(false);
  const [submitEnabled, setSubmitEnabled] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [buildingNames, setBuildingNames] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [selectedWorkOrders, setSelectedWorkOrders] = useState([]);
  const [selectedBuildingNames, setSelectedBuildingNames] = useState([]);
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [workOrderSearchTerm, setWorkOrderSearchTerm] = useState("");
  const [submitting, setSubmitting] = useState(false);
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
  const [currentFilters, setCurrentFilters] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 100;
  const { poLineId = null, serviceDescription = "" } = selectedFilters;

  const dropdownRefs = {
    workOrder: useRef(null),
    buildingName: useRef(null),
    department: useRef(null),
  };

  const toggleDropdown = (name) => {
    setDropdownStates((prev) => ({
      ...prev,
      [name]: !prev[name],
      ...(name !== "workOrder" && { workOrder: false }),
      ...(name !== "buildingName" && { buildingName: false }),
      ...(name !== "department" && { department: false }),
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

  // ========== FIXED: Promise.allSettled so one API failure doesn't kill the other ==========
  const fetchWorkOrders = async () => {
    try {
      const results = await Promise.allSettled([
        api.get(`${erection_api}/erection-only/work-orders`),
        api.get(`${erection_api}/erection-assigned-ra-no/distinct-work-orders`),
      ]);

      const prefabWos = results[0].status === "fulfilled" ? (results[0].value?.data || []) : [];
      const normalWos = results[1].status === "fulfilled" ? (results[1].value?.data || []) : [];

      if (results[0].status === "rejected") console.warn("erection-only/work-orders failed");
      if (results[1].status === "rejected") console.warn("erection-assigned-ra-no/distinct-work-orders failed");

      const combined = [...new Set([...prefabWos, ...normalWos])].sort();
      setWorkOrders(combined);

      if (combined.length === 0) toast.error("Failed to load work orders");
    } catch (error) {
      console.error(error);
      toast.error("Failed to load work orders");
    }
  };

  const fetchBuildings = async (workOrdersList) => {
    if (!workOrdersList?.length) {
      setBuildingNames([]);
      return;
    }
    try {
      const woParam = workOrdersList.join(",");
      const results = await Promise.allSettled([
        api.get(`${erection_api}/erection-only/distinct-buildings?workOrders=${woParam}`),
        api.get(`${erection_api}/erection-assigned-ra-no/distinct-buildings?workOrders=${woParam}`),
      ]);

      const prefabB = results[0].status === "fulfilled" ? (results[0].value?.data || []) : [];
      const normalB = results[1].status === "fulfilled" ? (results[1].value?.data || []) : [];

      if (results[0].status === "rejected") console.warn("erection-only/distinct-buildings failed");
      if (results[1].status === "rejected") console.warn("erection-assigned-ra-no/distinct-buildings failed");

      const combined = [...new Set([...prefabB, ...normalB])].sort();
      setBuildingNames(combined);

      if (combined.length === 0) toast.error("Failed to load buildings");
    } catch (error) {
      console.error(error);
      toast.error("Failed to load buildings");
    }
  };

  const fetchDepartments = async (workOrdersList, buildingsList) => {
    if (!workOrdersList.length || !buildingsList.length) {
      setDepartments([]);
      return;
    }
    try {
      const woParam = workOrdersList.join(",");
      const bParam = buildingsList.join(",");
      const results = await Promise.allSettled([
        api.get(`${erection_api}/erection-only/distinct-projects?workOrders=${woParam}`),
        api.get(
          `${erection_api}/erection-assigned-ra-no/distinct-projects?workOrders=${woParam}&buildings=${bParam}`
        ),
      ]);

      const prefabP = results[0].status === "fulfilled" ? (results[0].value?.data || []) : [];
      const normalP = results[1].status === "fulfilled" ? (results[1].value?.data || []) : [];

      if (results[0].status === "rejected") console.warn("erection-only/distinct-projects failed");
      if (results[1].status === "rejected") console.warn("erection-assigned-ra-no/distinct-projects failed");

      const combined = [...new Set([...prefabP, ...normalP])].sort();
      setDepartments(combined);

      if (combined.length === 0) toast.error("Failed to load projects");
    } catch (error) {
      console.error(error);
      toast.error("Failed to load projects");
    }
  };

  useEffect(() => {
    fetchWorkOrders();
  }, []);

  useEffect(() => {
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
      setDepartments([]);
      setSelectedDepartments([]);
    }
  }, [selectedWorkOrders]);

  useEffect(() => {
    if (selectedWorkOrders.length > 0 && selectedBuildingNames.length > 0) {
      fetchDepartments(selectedWorkOrders, selectedBuildingNames);
    } else {
      setDepartments([]);
      setSelectedDepartments([]);
    }
  }, [selectedWorkOrders, selectedBuildingNames]);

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

  useEffect(() => {
    if (
      selectedWorkOrders.length > 0 &&
      selectedBuildingNames.length > 0 &&
      selectedDepartments.length > 0
    ) {
      const filters = {
        workOrders: selectedWorkOrders,
        buildings: selectedBuildingNames,
        projects: selectedDepartments,
      };
      setCurrentFilters(filters);
      performSearch(filters, true);
    } else {
      setShowSearchResults(false);
      setFilteredData([]);
    }
  }, [selectedWorkOrders, selectedBuildingNames, selectedDepartments]);

  const performSearch = async (filters = {}, includeRaNo = false) => {
    setLoading(true);
    try {
      const wos = filters.workOrders || selectedWorkOrders;
      const bns = filters.buildings || selectedBuildingNames;
      const prs = filters.projects || selectedDepartments;

      // ==================== NORMAL (erection-assigned-ra-no) ====================
      let normalGroups = [];
      if (wos.length > 0) {
        const params = new URLSearchParams();
        wos.forEach((wo) => params.append("workOrders", wo));
        bns.forEach((b) => params.append("buildings", b));
        prs.forEach((p) => params.append("projects", p));
        if (includeRaNo && filterRaNo.trim()) params.append("raNo", filterRaNo.trim());

        const normalRes = await api.get(
          `${erection_api}/erection-assigned-ra-no/search-by-filters?${params}`
        );
        if (normalRes?.data) {
          const raw = normalRes.data;
          normalGroups = raw.map((g) => ({
            ...g,
            source: "erect",
            raNoGroups: (g.raNoGroups || []).map((rg) => {
              const originalRaNo = rg.raNo;
              const displayRaNo =
                originalRaNo === "RA.NO" && rg.lotNumber ? rg.lotNumber : originalRaNo;

              return {
                ...rg,
                raNoDisplay: displayRaNo,
                originalRaNo: originalRaNo,
                tag: "erect",
                markWeight: new Decimal(rg.markWeight || 0),
                masterQty: new Decimal(rg.markQty || 0),
                assignedQty: new Decimal(rg.assignedQty || 0),
                remainingQty: new Decimal(rg.markQty || 0).minus(new Decimal(rg.assignedQty || 0)),
                remainingTotalWeight: new Decimal(rg.markQty || 0)
                  .minus(new Decimal(rg.assignedQty || 0))
                  .mul(new Decimal(rg.markWeight || 0)),
              };
            }),
          }));
        }
      }

      // ==================== PREFAB (made resilient) ====================
      let prefabGroups = [];
      const erectedPrefabMap = {};

      if (wos.length > 0) {
        // 1. Already erected prefab qty  (FIXED PATH)
        try {
          const res = await api.get(
            `${erection_api}/erection-production/prefabricated-erected?workOrders=${wos.join(",")}`
          );
          if (res?.data) {
            res.data.forEach((item) => {
              const key = `${item.drawingNo}|${item.markNo}|${item.plotNumber || "N/A"}`;
              if (!erectedPrefabMap[key]) erectedPrefabMap[key] = new Decimal(0);
              erectedPrefabMap[key] = erectedPrefabMap[key].plus(item.markQty || 0);
            });
          }
        } catch (err) {
          console.warn("Failed to load erected prefab data (skipping):", err?.response?.status || err.message);
        }

        // 2. Prefab source data  (wrapped so 404 never kills the search)
        try {
          const sourceRes = await api.get(
            `${erection_api}/erection-only/data?workOrders=${wos.join(",")}`
          );
          const sourceEntries = sourceRes?.data || [];

          const grouped = {};
          sourceEntries.forEach((e) => {
            const key = `${e.drawingNo}|${e.markNo}|${e.plotNumber || "N/A"}`;
            if (!grouped[key]) {
              grouped[key] = {
                drawingNo: e.drawingNo,
                markNo: e.markNo,
                workOrder: e.workOrder,
                buildingName: e.buildingName,
                projectName: e.department,
                orderId: e.orderId,
                plotNumber: e.plotNumber || "N/A",
                markWeight: new Decimal(e.markWeight || 0),
                originalQty: new Decimal(0),
              };
            }
            grouped[key].originalQty = grouped[key].originalQty.plus(e.markQty || 0);
          });

          prefabGroups = Object.values(grouped).map((g) => {
            const key = `${g.drawingNo}|${g.markNo}|${g.plotNumber || "N/A"}`;
            const erected = erectedPrefabMap[key] || new Decimal(0);
            const remaining = g.originalQty.minus(erected);

            return {
              ...g,
              source: "prefab",
              originalQty: g.originalQty,
              raNoGroups: [
                {
                  raNoDisplay: g.plotNumber,
                  tag: "prefab",
                  plotNumber: g.plotNumber,
                  markWeight: g.markWeight,
                  sourceQty: g.originalQty,
                  remainingQty: remaining.greaterThan(0) ? remaining : new Decimal(0),
                  remainingTotalWeight: remaining.greaterThan(0)
                    ? remaining.mul(g.markWeight)
                    : new Decimal(0),
                },
              ],
            };
          });
        } catch (err) {
          console.warn("Failed to load erection-only/data (prefab skipped):", err?.response?.status || err.message);
          // prefabGroups stays empty → only normal data will show
        }
      }

      // ==================== COMBINE ====================
      const combined = [...normalGroups, ...prefabGroups]
        .map((group) => ({
          ...group,
          raNoGroups: group.raNoGroups.filter((rg) => rg.remainingQty.gt(0)),
        }))
        .filter((group) => group.raNoGroups.length > 0)
        .sort((a, b) => a.drawingNo.localeCompare(b.drawingNo));

      setTableData(combined);
      setFilteredData(combined);
      setShowSearchResults(true);
      setRaNoFieldEnabled(true);
      setCurrentPage(1);

      const qtyObj = {};
      const errObj = {};
      combined.forEach((g, gi) => {
        g.raNoGroups.forEach((_, ri) => {
          const key = `row_${gi}_${ri}`;
          qtyObj[key] = "";
          errObj[key] = "";
        });
      });
      setErectedQty(qtyObj);
      setErectedQtyErrors(errObj);
      setSubmitEnabled(false);

      if (combined.length === 0) {
        toast.info("No remaining data found please check!!.");
      } else {
        toast.success(
          `Found ${combined.flatMap((g) => g.raNoGroups.filter((r) => r.remainingQty.gt(0))).length} rows`
        );
      }
    } catch (err) {
      console.error(err);
      toast.error("Search failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const filters = {
      workOrders: selectedWorkOrders,
      buildings: selectedBuildingNames,
      projects: selectedDepartments,
    };
    setCurrentFilters(filters);
    performSearch(filters, true);
  };

  const formatNumber = (v) => {
    if (v == null || v === "") return "-";
    const num = v instanceof Decimal ? v : new Decimal(v);
    return num.isNaN() ? "-" : num.toFixed(2);
  };

  const handleErectedQtyChange = (key, value, remainingQty) => {
    const num = value === "" ? new Decimal(0) : new Decimal(value);
    setErectedQty((prev) => ({ ...prev, [key]: value }));

    if (value === "" || (num.gte(0) && num.lte(remainingQty))) {
      setErectedQtyErrors((prev) => ({ ...prev, [key]: "" }));
    } else {
      setErectedQtyErrors((prev) => ({ ...prev, [key]: "Exceeds remaining" }));
    }

    const hasQty = Object.values({ ...erectedQty, [key]: value }).some((q) => q && Number(q) > 0);
    const noErrors = Object.values(erectedQtyErrors).every((err) => !err);
    setSubmitEnabled(hasQty && noErrors && filterRaNo.trim() !== "");
  };

  const handleMoveToAlignment = async () => {
    if (!filterRaNo.trim()) {
      toast.warning("Enter target RA NO");
      return;
    }

    setSubmitting(true);
    try {
      const normalList = [];
      const prefabList = [];

      const updatedData = filteredData.map((mg, mi) => ({
        ...mg,
        raNoGroups: mg.raNoGroups.map((rg, ri) => {
          const key = `row_${mi}_${ri}`;
          const enteredQty = Number(erectedQty[key] || 0);
          if (enteredQty > 0) {
            const commonPayload = {
              drawingNo: mg.drawingNo,
              markNo: mg.markNo,
              qty: enteredQty,
              markWeight: rg.markWeight.toNumber(),
              workOrder: mg.workOrder || "",
              orderId: mg.orderId || null,
              buildingName: mg.buildingName || "",
              projectName: mg.projectName || "",
              sourceRaNo: rg.originalRaNo || rg.raNoDisplay || "N/A",
              targetRaNo: filterRaNo.trim().toUpperCase(),
              sourcemodule: serviceDescription || null,
              parentlineId: poLineId || null,
            };
            if (mg.source === "prefab") {
              prefabList.push({
                ...commonPayload,
                originalQty: mg.originalQty?.toNumber() || mg.raNoGroups[0].sourceQty.toNumber(),
              });
            } else {
              normalList.push(commonPayload);
            }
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

      if (normalList.length === 0 && prefabList.length === 0) {
        toast.warning("No quantity entered");
        return;
      }

      if (normalList.length > 0) {
        await api.post(`${erection_api}/erection-production/submit`, normalList);
      }
      if (prefabList.length > 0) {
        await api.post(
          `${erection_api}/erection-production/submit-prefabricated-erection`,
          prefabList
        );
      }

      toast.success("Submitted successfully! Remaining qty updated.");

      const cleaned = updatedData
        .map((g) => ({
          ...g,
          raNoGroups: g.raNoGroups.filter((rg) => rg.remainingQty.gt(0)),
        }))
        .filter((g) => g.raNoGroups.length > 0);

      setFilteredData(cleaned);
      setTableData(cleaned);
      setErectedQty({});
      setErectedQtyErrors({});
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
    setErectedQty({});
    setErectedQtyErrors({});
    setSubmitEnabled(false);
    setFilterRaNo("");
    setSelectedWorkOrders([]);
    setSelectedBuildingNames([]);
    setSelectedDepartments([]);
    setWorkOrderSearchTerm("");
    setCurrentFilters({});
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

  const totalRows = filteredData.reduce(
    (sum, mg) => sum + mg.raNoGroups.filter((rg) => rg.remainingQty.gt(0)).length,
    0
  );
  const totalPages = Math.ceil(totalRows / rowsPerPage);

  const getPaginatedRows = () => {
    let rowIndex = 0;
    const start = (currentPage - 1) * rowsPerPage;
    const end = start + rowsPerPage;
    const result = [];

    for (let mg of filteredData) {
      const groupRows = mg.raNoGroups
        .filter((rg) => rg.remainingQty.gt(0))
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
        .tag-erect { background:#3182ce; color:white; padding:2px 8px; border-radius:4px; font-size:10px; }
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
        .erected-qty-input { width: 90px; padding: 6px 8px; border: 1px solid #cbd5e0; border-radius: 4px; font-size: 13px; }
        .erected-qty-input.error { border-color: #e53e3e; }
        .error-message { color: #e53e3e; font-size: 11px; }
        .loading-full { position: fixed; inset: 0; background: rgba(255,255,255,0.95); display: flex; justify-content: center; align-items: center; z-index: 9999; }
      `}</style>

      <div className="full-screen-app">
        <div className="header-bar">
          <h1>Search for Erection Entries</h1>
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
              onClick={handleMoveToAlignment}
              disabled={!submitEnabled || loading || submitting}
            >
              {submitting ? "Submitting..." : "Submit"}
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
              "department",
              departments,
              selectedDepartments,
              setSelectedDepartments,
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
                    const hasQty = Object.values(erectedQty).some((q) => q && Number(q) > 0);
                    const noErrors = Object.values(erectedQtyErrors).every((err) => !err);
                    setSubmitEnabled(hasQty && noErrors && e.target.value.trim() !== "");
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
                        <th>Erected Qty</th>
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
                                  <IoMdOpen style={{ color: "#3182ce", fontSize: "18px" }} />
                                </td>
                                <td>{showDrawing ? mg.drawingNo : ""}</td>
                                <td>
                                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                                    {rg.raNoDisplay}
                                    <span className={`tag-${rg.tag}`}>{rg.tag.toUpperCase()}</span>
                                  </div>
                                </td>
                                <td>{showMark ? mg.markNo : ""}</td>
                                <td>{formatNumber(rg.markWeight)}</td>
                                <td>{formatNumber(rg.remainingQty)}</td>
                                <td>{formatNumber(rg.remainingTotalWeight)}</td>
                                <td>
                                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                                    <input
                                      type="text"
                                      value={erectedQty[key] || ""}
                                      onChange={(e) =>
                                        handleErectedQtyChange(key, e.target.value, rg.remainingQty)
                                      }
                                      className={`erected-qty-input ${
                                        erectedQtyErrors[key] ? "error" : ""
                                      }`}
                                      placeholder="0"
                                    />
                                    {erectedQtyErrors[key] && (
                                      <span className="error-message">{erectedQtyErrors[key]}</span>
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
                                    (s, g) => s.plus(g.remainingTotalWeight || new Decimal(0)),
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
                        <td colSpan="6" style={{ textAlign: "right", paddingRight: "20px" }}>
                          <strong>GRAND TOTAL:</strong>
                        </td>
                        <td colSpan="1">
                          <strong>{formatNumber(calculateTotalMarkWeight())}</strong>
                        </td>
                        <td></td>
                      </tr>
                      <tr className="total-row" style={{ backgroundColor: "#e6f0ff" }}>
                        <td colSpan="6" style={{ textAlign: "right", paddingRight: "20px" }}>
                          <strong>TOTAL WEIGHT:</strong>
                        </td>
                        <td colSpan="2" style={{ textAlign: "left", fontWeight: "700" }}>
                          {(() => {
                            const totalKG = calculateTotalMarkWeight();
                            const totalMT = totalKG.div(1000);
                            return (
                              <>
                                <span style={{ marginRight: "30px" }}>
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
                      Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> (
                      {totalRows} rows)
                    </span>
                    <button
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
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
      </div>

      <ToastContainer position="bottom-right" theme="colored" />
    </>
  );
};

export default ErectionDatabaseSearch;