import { useState, useEffect, useRef, useMemo } from "react";
import { IoMdOpen } from "react-icons/io";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave, MdEdit, MdDelete, MdCheck, MdClose } from "react-icons/md";
import { FaChevronDown, FaChevronUp, FaSearch } from "react-icons/fa";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../Fabrication Design/FabricationDatabasesearch.css"
import API_NATURAL from "../config/api"
import axios from "axios";
import api from "../config/apiinstance"
import ServiceCodeSelector from "../Drawing Entry Component/servicecodehandler";
import { FaFilePdf } from "react-icons/fa";
import AttachedFilesProduction from "../FabricationNewComponent/attachedfileproduction";

const MeterFabrication = ({ onClear, selectedFilters = {} }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingFinishAll, setSavingFinishAll] = useState(false);
  const [showMoveToast, setShowMoveToast] = useState(false);
  const [showSubmitToast, setShowSubmitToast] = useState(false);
  const [tableData, setTableData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [buildingNames, setBuildingNames] = useState([]);
  const [drawingNumbers, setDrawingNumbers] = useState([]);
  const [markNumbers, setMarkNumbers] = useState([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [selectedBuildingName, setSelectedBuildingName] = useState([]);
  const [selectedDrawingNo, setSelectedDrawingNo] = useState([]);
  const [selectedMarkNo, setSelectedMarkNo] = useState([]);
  const [selectedFiltersDisplay, setSelectedFiltersDisplay] = useState({
    workOrder: [],
    buildingName: [],
    drawingNo: [],
    markNo: [],
    eachMarkLength: 0,
    markQty: 0,
    totalMarkLength: 0,
    raNo: "Not assigned yet",
    subAgencyName: "Not available",
    subAgencyWorkOrderName: "Not available",
    remainingQty: 0,
    serviceDescription: selectedFilters.serviceDescription || "",
    uom: selectedFilters.uom || "",
    dataModule: selectedFilters.dataModule || "",
    clientName: selectedFilters.clientName || "",
    orderId: selectedFilters.orderId || null,
    parentlineId: selectedFilters.poLineId || null,
  });
  const [editingMarkQty, setEditingMarkQty] = useState(false);
  const [editMarkQtyValue, setEditMarkQtyValue] = useState("");
  const [savingMarkQty, setSavingMarkQty] = useState(false);
  const [showAssignRaNoInput, setShowAssignRaNoInput] = useState(false);
  const [assignRaNoValue, setAssignRaNoValue] = useState("");
  const [savingAssignRaNo, setSavingAssignRaNo] = useState(false);
  const [raNoAssigned, setRaNoAssigned] = useState(false);
  const [fabricationStages, setFabricationStages] = useState({});
  const [remarksValues, setRemarksValues] = useState({});
  const [fabricationEntryIds, setFabricationEntryIds] = useState({});
  const [showMoveToErectionPopup, setShowMoveToErectionPopup] = useState(false);
  const [selectedMarkNosForErection, setSelectedMarkNosForErection] = useState([]);
  const [availableMarkNosForErection, setAvailableMarkNosForErection] = useState([]);
  const [subAgencyNames] = useState(["SubAgency1", "SubAgency2"]);
  const [subAgencyWorkOrders] = useState(["SubWO-001", "SubWO-002"]);
  const [selectedSubAgencyName, setSelectedSubAgencyName] = useState([]);
  const [selectedSubAgencyWorkOrder, setSelectedSubAgencyWorkOrder] = useState([]);
  const [loadingSubAgency] = useState(false);
  const [subAgencyNameSearch, setSubAgencyNameSearch] = useState("");
  const [subAgencyWorkOrderSearch, setSubAgencyWorkOrderSearch] = useState("");
  const [searchPerformed, setSearchPerformed] = useState(false);
  const [hasPersistedData, setHasPersistedData] = useState(false);
  const [persistedRaNo, setPersistedRaNo] = useState("");
  const [autoSelectedWorkOrder, setAutoSelectedWorkOrder] = useState(false);
  const [originalValues, setOriginalValues] = useState({});
  const [userRole, setUserRole] = useState("");
  const [canSubmitFabrication, setCanSubmitFabrication] = useState(true);
  const [roleLoaded, setRoleLoaded] = useState(false);
  const [showAccessPopup, setShowAccessPopup] = useState(false);
  const { poLineId = null, serviceDescription = "" } = selectedFilters; 
  const inputRefs = useRef({});
  const [currentFocusedCell, setCurrentFocusedCell] = useState({ row: -1, col: -1 });
  const [displayUom, setDisplayUom] = useState("");
  const [displayDrawingEntryFlag, setDisplayDrawingEntryFlag] = useState("");
  const [validatingParentId, setValidatingParentId] = useState(false);
  const [poLineDetails, setPoLineDetails] = useState(null); 
  const [isAlignmentMove, setIsAlignmentMove] = useState(false);
  const [isPaintingMove, setIsPaintingMove] = useState(false);
  const fieldOrder = ["itemNo", "sectionCode", "section", "lengthMm", "diaMm", "itemQty", "remarks"];
  const EDITABLE_COLUMNS = [
    "itemNo",
    "section",
    "lengthMm",
    "diaMm",
    "widthMm",
    "heightMm",
    "itemQty",
  ];
  const FABRICATION_STAGES = ["cutting", "fitUp", "welding", "finishing"];
  const STAGE_LABELS = { cutting: "Cutting", fitUp: "Fit Up", welding: "Welding", finishing: "Finishing" };

  const STORAGE_KEYS = {
    RA_NO: "meter_fabrication_assigned_ra_no",
    EDITED_ROWS: "meter_fabrication_edited_rows",
    FABRICATION_STAGES: "meter_fabrication_stages",
    REMARKS: "meter_fabrication_remarks",
    ORIGINAL_VALUES: "meter_fabrication_original_values",
    SUB_AGENCY_DATA: "meter_fabrication_sub_agency_data",
    SUBMITTED_FLAG: "meter_fabrication_has_submitted",
  };
  const [baselineMarkQty, setBaselineMarkQty] = useState(null);
  const [selectAllStages, setSelectAllStages] = useState({
    cutting: false,
    fitUp: false,
    welding: false,
    finishing: false,
  });
  const isQtyInvalid = useMemo(() => {
    if (!editingMarkQty) return false;
    const cur = Number.parseFloat(editMarkQtyValue) || 0;
    const base = baselineMarkQty != null ? Number.parseFloat(baselineMarkQty) : null;
    if (isNaN(cur) || base == null) return false;
    return cur > base;
  }, [editingMarkQty, editMarkQtyValue, baselineMarkQty]);
  const getStorageKey = (baseKey) => {
    const criteria = `${selectedWorkOrder.join(",")}_${selectedBuildingName.join(",")}_${selectedDrawingNo.join(",")}_${selectedMarkNo.join(",")}`;
    return `${baseKey}_${criteria}`;
  };
  const keyFor = (drawingNo, markNo) => `${drawingNo}|${markNo}`;

  const [poLineMapping, setPoLineMapping] = useState({});

  const fetchUserRole = async () => {
    try {
      const token = localStorage.getItem("authToken") || localStorage.getItem("token");
      if (!token) {
        setRoleLoaded(true);
        return;
      }
      let parsedToken = token;
      if (token.startsWith('"')) parsedToken = JSON.parse(token);
  
      const res = await axios.get(`${API_NATURAL.API_URL}/user/role`, {
        headers: { Authorization: `Bearer ${parsedToken}` },
      });
  
      const role = res.data.role?.toLowerCase();
      setUserRole(role || "");
      const allowed = [].includes(role);
      setCanSubmitFabrication(allowed);
    } catch (err) {
      console.error("Role fetch error:", err);
      setUserRole("read-only");
      setCanSubmitFabrication(false);
    } finally {
      setRoleLoaded(true);
    }
  };

  useEffect(() => {
    fetchDropdownData();
    loadInitialPersistedData();
    fetchUserRole();
  }, []);

  useEffect(() => {
    if (searchPerformed && selectedWorkOrder.length > 0) {
      loadPersistedData();
    }
  }, [searchPerformed, selectedWorkOrder, selectedBuildingName, selectedDrawingNo, selectedMarkNo]);

  useEffect(() => {
    if (selectedWorkOrder.length > 0) {
      fetchPoLineMappings(selectedWorkOrder).then((map) => {
        setPoLineMapping(map);
      });
    } else {
      setPoLineMapping({});
      setSelectedSubAgencyName([]);
      setSelectedSubAgencyWorkOrder([]);
    }
  }, [selectedWorkOrder]);

  useEffect(() => {
    if (editingMarkQty && editMarkQtyValue) {
      const newMarkQty = Number.parseFloat(editMarkQtyValue) || 0;
      const eachLength = calculateLiveEachMarkLength();
      const newTotalMarkLength = eachLength * newMarkQty;
      setSelectedFiltersDisplay((prev) => ({ ...prev, markQty: newMarkQty, totalMarkLength: newTotalMarkLength }));
    }
  }, [editMarkQtyValue, filteredData, editingMarkQty]);

  useEffect(() => {
    if (searchPerformed && filteredData.length > 0) {
      updateLiveCalculations();
    }
  }, [filteredData, searchPerformed]);

  useEffect(() => {
    if (selectedFilters.workOrder && !autoSelectedWorkOrder) {
      const workOrderArray = [selectedFilters.workOrder];
      setSelectedWorkOrder(workOrderArray);
      handleWorkOrderChange(workOrderArray, true);
      setAutoSelectedWorkOrder(true);
    }
  }, [selectedFilters.workOrder, autoSelectedWorkOrder]);

  const loadInitialPersistedData = () => {
    setHasPersistedData(false);
  };

  const calculateLiveEachMarkLength = () => {
    let total = 0;
    filteredData.forEach((row) => {
      total += Number.parseFloat(row.totalLengthMtr || 0);
    });
    return total;
  };

  const updateLiveCalculations = () => {
    const eachMarkLength = calculateLiveEachMarkLength();
    const markQty = selectedFiltersDisplay.markQty || 0;
    setSelectedFiltersDisplay((prev) => ({ ...prev, eachMarkLength, totalMarkLength: eachMarkLength * markQty }));
  };

  const calculateRowTotal = (row) => {
    const length = Number.parseFloat(row.lengthMm) || 0;
    const dia = Number.parseFloat(row.diaMm) || 0;
    const width = Number.parseFloat(row.widthMm) || 0;
    const height = Number.parseFloat(row.heightMm) || 0;
    const qty = Number.parseFloat(row.itemQtyNew) || 0;

    if (displayUom === "MTR" || displayUom === "RM") {
      return { totalLengthMtr: ((length / 1000) * qty).toFixed(3) };
    } else if (displayUom === "INM") {
      const lengthM = length / 1000;
      const diaInch = dia / 25.4;
      return { totalLengthMtr: (lengthM * diaInch * qty).toFixed(3) };
    } else if (displayUom === "SQM") {
      const lengthM = length / 1000;
      const widthM = width / 1000;
      return { totalLengthMtr: (lengthM * widthM * qty).toFixed(3) };
    } else if (displayUom === "CUM") {
      const lengthM = length / 1000;
      const widthM = width / 1000;
      const heightM = height / 1000;
      return { totalLengthMtr: (lengthM * widthM * heightM * qty).toFixed(3) };
    } else if (
      displayDrawingEntryFlag.includes("NOS-Y") ||
      displayDrawingEntryFlag.includes("EA-Y") ||
      displayDrawingEntryFlag.includes("EACH-Y")
    ) {
      const nosQty = Number.parseFloat(row.qty) || 0;
      return { totalLengthMtr: (qty * nosQty).toFixed(3) };
    }
    return {};
  };

  const savePersistedData = (key, data) => {
    try {
      localStorage.setItem(getStorageKey(key), JSON.stringify(data));
    } catch {}
  };

  const loadPersistedData = () => {
  };

  const applyEditedRowsToTableData = (editedRows) => {
  };

  const fetchDropdownData = async () => {
    try {
      setLoading(true);
      const res = await api.get(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctWorkOrdersFromDrawingEntry/details`);
      if (res) {
        const data = res.data
        setWorkOrders(data || []);
      } else {
        toast.error(`Error fetching work orders: ${res.statusText}`);
      }
    } catch (e) {
      toast.error(`Error fetching dropdown data: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const getWorkOrderFromRow = (row) => {
    if (row.attribute1V) return row.attribute1V.trim();
    if (selectedWorkOrder && selectedWorkOrder.length > 0) return selectedWorkOrder[0];
    return null;
  };

  const fetchPoLineMappings = async (workOrders) => {
    if (!workOrders || workOrders.length === 0) return {};

    const mapping = {};

    try {
      const promises = workOrders.map(async (wo) => {
        try {
          const res = await api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getPoLinesByWorkOrder/details?workOrder=${encodeURIComponent(wo)}`
          );
          if (res) {
            const data = res.data;
            const poLines = data.data || [];
            if (poLines.length > 0) {
              const first = poLines[0];
              mapping[wo] = {
                sourcemodule: first.serviceDesc || null,
                assignlevelmovetostage: first.assignlevelmovetostage || null,
                targetLineId: first.targetlineid || null,
                targetlinenumber: first.targetlinenumber || null,
                parentlineId: first.lineId || null,
              };
            }
          }
        } catch (err) {
          console.warn(`Failed to search PO lines for WO: ${wo}`, err);
        }
      });

      await Promise.all(promises);
    } catch (e) {
      console.error("Error fetching PO line mappings", e);
    }

    return mapping;
  };

  const getPoMappingForRow = (workOrder) => {
    if (!workOrder) return {
      sourcemodule: null,
      assignlevelmovetostage: null,
      targetLineId: null,
      targetlinenumber: null,
      parentlineId: null,
    };

    const keys = Object.keys(poLineMapping);
    const key = keys.find(k => k === workOrder) || keys[0];
    const map = poLineMapping[key] || {};

    return {
      sourcemodule: map.sourcemodule || null,
      assignlevelmovetostage: map.assignlevelmovetostage || null,
      targetLineId: map.targetLineId || null,
      targetlinenumber: map.targetlinenumber || null,
      parentlineId: map.parentlineId || null,
    };
  };

 const handleWorkOrderChange = async (workOrdersNext, isAutoSelected = false) => {
  setSelectedWorkOrder(workOrdersNext);
  setSelectedBuildingName([]);
  setSelectedDrawingNo([]);
  setSelectedMarkNo([]);
  setBuildingNames([]);
  setDrawingNumbers([]);
  setMarkNumbers([]);

  if (workOrdersNext.length === 0) return;

   
  if (selectedFilters.poLineId) {
    try {
      console.log("MeterFabrication: Fetching buildings using parentLineId =", selectedFilters.poLineId);

      const response = await api.get(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctBuildingNamesByParentLineId/details?parentLineId=${selectedFilters.poLineId}`
      );

      if (response?.data) {
        const buildings = response.data || [];
        const uniqueBuildings = [...new Set(buildings)].filter(Boolean);
        setBuildingNames(uniqueBuildings);

        if (isAutoSelected && uniqueBuildings.length > 0) {
           
        } else if (uniqueBuildings.length === 0) {
          toast.info("No buildings linked to this PO line (parentLineId).");
        }
      }
    } catch (err) {
      console.error("Failed to fetch buildings by parentLineId:", err);
      toast.error("Could not load buildings for selected PO line");
      setBuildingNames([]);
    }
  } 
   
  else {
    try {
      const buildingPromises = workOrdersNext.map((workOrder) =>
        api.get(
          `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctBuildingNamesByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`
        )
      );

      const buildingResponses = await Promise.all(buildingPromises);
      const buildingData = await Promise.all(buildingResponses.map((r) => r?.data || []));
      const uniqueBuildingNames = [...new Set(buildingData.flat())];
      setBuildingNames(uniqueBuildingNames || []);

      if (isAutoSelected && uniqueBuildingNames.length > 0) {
        toast.success(
          `Auto-selected work order: ${workOrdersNext[0]} with ${uniqueBuildingNames.length} building locations`
        );
      }
    } catch (e) {
      setBuildingNames([]);
      if (isAutoSelected) {
        toast.error("Auto-selected work order but failed to load building names.");
      }
    }
  }
};

 const handleBuildingNameChange = async (buildingsNext) => {
  setSelectedBuildingName(buildingsNext);
  setSelectedDrawingNo([]);
  setSelectedMarkNo([]);
  setDrawingNumbers([]);
  setMarkNumbers([]);
  if (selectedWorkOrder.length === 0 || buildingsNext.length === 0) return;

  try {
    const drawingPromises = [];
    const markPromises = [];
    selectedWorkOrder.forEach((workOrder) => {
      buildingsNext.forEach((buildingName) => {
        drawingPromises.push(
          api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctDrawingNumbersByAttributes/details?workOrder=${encodeURIComponent(workOrder)}&buildingName=${encodeURIComponent(buildingName)}`
          )
        );
        markPromises.push(
          api.get(
            `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getDistinctMarkNumbersByAttributes/details?workOrder=${encodeURIComponent(workOrder)}&buildingName=${encodeURIComponent(buildingName)}`
          )
        );
      });
    });

    const [drawingResponses, markResponses] = await Promise.all([
      Promise.all(drawingPromises),
      Promise.all(markPromises),
    ]);

    const drawingData = await Promise.all(drawingResponses.map((r) => r?.data || []));
    const markData = await Promise.all(markResponses.map((r) => r?.data || []));

    const uniqueDrawingNumbers = [...new Set(drawingData.flat())];
    let uniqueMarkNumbers = [...new Set(markData.flat())];

    // ✅ NEW: filter out marks already fully moved/submitted
    uniqueMarkNumbers = await filterMarksWithZeroDifference(uniqueMarkNumbers, uniqueDrawingNumbers);

    setDrawingNumbers(uniqueDrawingNumbers || []);
    setMarkNumbers(uniqueMarkNumbers || []);
    setAvailableMarkNosForErection(uniqueMarkNumbers || []);
  } catch {
    setDrawingNumbers([]);
    setMarkNumbers([]);
    setAvailableMarkNosForErection([]);
  }
};

 const handleDrawingNoChange = async (drawingNos) => {
  setSelectedDrawingNo(drawingNos);
  setSelectedMarkNo([]);
  if (selectedWorkOrder.length === 0 || selectedBuildingName.length === 0 || drawingNos.length === 0) {
    setMarkNumbers([]);
    return;
  }

  try {
    const searchReqs = drawingNos.map((drawingNo) =>
      api.get(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?drawingNo=${encodeURIComponent(drawingNo)}&page=0&size=1000&sortBy=creationDate&sortDir=asc`
      )
    );

    const responses = await Promise.all(searchReqs);
    const results = await Promise.all(responses.map((r) => r?.data || { content: [] }));
    const mergedMarks = results
      .flatMap((r) => r.content || r || [])
      .map((item) => item.markNo)
      .filter(Boolean);
    let uniqueMarkNumbers = [...new Set(mergedMarks)];
    uniqueMarkNumbers = await filterMarksWithZeroDifference(uniqueMarkNumbers, drawingNos);

    setMarkNumbers(uniqueMarkNumbers || []);
  } catch {
    setMarkNumbers([]);
  }
};

  const getBitsQtyMapFor = async (drawingNos, marks) => {
    const bitsQtyMap = {};
    try {
      const reqs = (drawingNos && drawingNos.length > 0 ? drawingNos : [null]).map((d) => {
        const params = new URLSearchParams();
        if (d) params.append("drawingNo", d);
        params.append("page", "0");
        params.append("size", "1000");
        params.append("sortBy", "creationDate");
        params.append("sortDir", "asc");
        return api.get(
          `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`,
        ).then((r) => (r ? r.data : { content: [] }));
      });
      const results = await Promise.all(reqs);
      const rows = results.flatMap((r) => r.content || r || []);
      rows.forEach((item) => {
        if (
          (selectedWorkOrder.length === 0 || selectedWorkOrder.includes(item.attribute1V)) &&
          (selectedBuildingName.length === 0 || selectedBuildingName.includes(item.attribute2V))
        ) {
          if (!marks || marks.length === 0 || marks.includes(item.markNo)) {
            const k = keyFor(item.drawingNo, item.markNo);
            const qty = Number.parseFloat(item.markedQty || 0) || 0;
            bitsQtyMap[k] = Math.max(bitsQtyMap[k] ?? 0, qty);
          }
        }
      });
    } catch {}
    return bitsQtyMap;
  };

  const getRaQtyMapsFor = async (drawingNos, marks) => {
    const updatedMap = {};
    const diffMap = {};
    if (!marks || marks.length === 0) return { updatedMap, diffMap };
    try {
      const workOrderParam = selectedWorkOrder.join(",");
      const requests = [];
      const dn = drawingNos && drawingNos.length > 0 ? drawingNos : [null];
      dn.forEach((d) => {
        marks.forEach((m) => {
          const params = new URLSearchParams();
          if (workOrderParam) params.append("workOrder", workOrderParam);
          if (d) params.append("drawingNo", d);
          params.append("markNo", m);
          requests.push(
            api.get(
              `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getRaNoAssignedDetailsByFilters/details?${params.toString()}`,
            )
              .then((r) => (r ? r.data : null))
              .then((json) => ({ drawingNo: d, markNo: m, json })),
          );
        });
      });
      const results = await Promise.allSettled(requests);
      results.forEach((res) => {
        if (res.status !== "fulfilled") return;
        const { drawingNo, markNo, json } = res.value;
        if (!json || !json.success || !Array.isArray(json.data) || json.data.length === 0) return;
        const latest = json.data[0];

        const k = keyFor(drawingNo || latest.drawingNo, markNo || latest.markNo);

        const updated =
          latest.updatedMarkedQty != null
            ? Number(latest.updatedMarkedQty)
            : latest.updated_marked_qty != null
              ? Number(latest.updated_marked_qty)
              : latest.originalMarkedQty != null && latest.differenceQty != null
                ? Number(latest.originalMarkedQty) - Number(latest.differenceQty)
                : latest.markedQty != null
                  ? Number(latest.markedQty)
                  : 0;
        updatedMap[k] = updated >= 0 ? updated : 0;

        const diff =
          latest.diffDrawingMarkedQty != null
            ? Number(latest.diffDrawingMarkedQty)
            : latest.diff_drawing_marked_qty != null
              ? Number(latest.diff_drawing_marked_qty)
              : null;
        if (diff != null && !Number.isNaN(diff)) {
          diffMap[k] = Math.max(diff, 0);
        }
      });
    } catch {}
    return { updatedMap, diffMap };
  };

  const computeRemainingMap = (bitsMap, maps) => {
    const { updatedMap, diffMap } = maps;
    const remaining = {};
    const allKeys = new Set([...Object.keys(bitsMap || {}), ...Object.keys(updatedMap || {}), ...Object.keys(diffMap)]);
    allKeys.forEach((k) => {
      if (diffMap && diffMap[k] != null) {
        remaining[k] = Math.max(Number(diffMap[k]) || 0, 0);
      } else {
        const bits = Number(bitsMap?.[k] ?? 0);
        const upd = Number(updatedMap?.[k] ?? 0);
        const rem = Math.max(bits - upd, 0);
        remaining[k] = rem;
      }
    });
    return remaining;
  };

  const filterMarksWithZeroDifference = async (marks, drawingNos) => {
    if (!marks || marks.length === 0) return [];
    try {
      const bitsMap = await getBitsQtyMapFor(drawingNos, marks);
      const maps = await getRaQtyMapsFor(drawingNos, marks);
      const remaining = computeRemainingMap(bitsMap, maps);
      return marks.filter((m) => {
        const keep = (drawingNos && drawingNos.length > 0 ? drawingNos : [null]).some((d) => {
          const k = keyFor(d, m);
          if (!(k in remaining)) {
            const bitsOnly = bitsMap[k];
            return (bitsOnly == null ? 0 : Number(bitsOnly)) > 0;
          }
          return Number(remaining[k]) > 0;
        });
        return keep;
      });
    } catch {
      return marks;
    }
  };

 const handleSearch = async () => {
  if (selectedDrawingNo.length === 0 && selectedMarkNo.length === 0) {
    toast.warning("Please select at least Drawing No or Mark No to search");
    return;
  }
  try {
    setLoading(true);
    const params = new URLSearchParams();
    if (selectedWorkOrder.length > 0) params.append("attribute1V", selectedWorkOrder.join(","));
    if (selectedBuildingName.length > 0) params.append("attribute2V", selectedBuildingName.join(","));
    if (selectedDrawingNo.length > 0) params.append("drawingNo", selectedDrawingNo.join(","));
    if (selectedMarkNo.length > 0) params.append("markNo", selectedMarkNo.join(","));
    params.append("page", "0");
    params.append("size", "1000");
    params.append("sortBy", "attribute1N");
    params.append("sortDir", "asc");
    const res = await api.get(
      `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/searchBitsDrawingEntries/details?${params.toString()}`
    );
    if (res?.data) {
      let rows = res.data.content || [];
      rows = rows.sort((a, b) => Number(a.attribute1N || 0) - Number(b.attribute1N || 0));

      rows = rows.filter(row => {
        const flag = (row.drawingentryFlag || "").trim().toUpperCase();
        return flag.includes("MTR-Y") || flag.includes("INM-Y") || flag.includes("SQM-Y") || flag.includes("CUM-Y") || flag.includes("NOS-Y") || flag.includes("EA-Y") || flag.includes("EACH-Y");
      });

      setTableData(rows);
      setFilteredData(rows);
      const originalValuesMap = {};
      rows.forEach((row) => {
        originalValuesMap[row.lineId] = { ...row };
        const stages = { 
          cutting: row.cuttingStage === "Y", 
          fitUp: row.fitUpStage === "Y", 
          welding: row.weldingStage === "Y", 
          finishing: row.finishingStage === "Y" 
        };
        setFabricationStages((prev) => ({ ...prev, [row.lineId]: stages }));
      });
      setOriginalValues(originalValuesMap);

      rows.forEach(row => {
        const flag = (row.drawingentryFlag || "").trim().toUpperCase();
        if (flag.includes("NOS-Y") || flag.includes("EA-Y") || flag.includes("EACH-Y")) {
          row.itemQtyNew = row.itemQtyNew || row.qty || 0;
          row.qty = row.qty || row.itemQtyNew || 0;
        }
      });
      savePersistedData(STORAGE_KEYS.ORIGINAL_VALUES, originalValuesMap);

      let firstRowQty = 0;
      let newUom = "";
      let newFlag = "";
      if (rows.length > 0) {
        const firstRow = rows[0];
        firstRowQty = Number.parseFloat(firstRow.markedQty || 0);
        newUom = firstRow.uom?.trim() || "";
        newFlag = firstRow.drawingentryFlag?.trim() || "";
        setDisplayUom(newUom);
        setDisplayDrawingEntryFlag(newFlag);
      }
      const eachMarkLength = rows.reduce((sum, row) => sum + Number.parseFloat(row.totalLengthMtr || 0), 0);
      const totalMarkLength = eachMarkLength * firstRowQty;
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        workOrder: selectedWorkOrder,
        buildingName: selectedBuildingName,
        drawingNo: selectedDrawingNo,
        markNo: selectedMarkNo,
        eachMarkLength,
        markQty: firstRowQty,
        totalMarkLength,
        remainingQty: firstRowQty,
        raNo: "Not assigned yet",
        uom: newUom,
        drawingEntryFlag: newFlag,
        orderId: rows[0]?.orderId || null,
        parentlineId: rows[0]?.parentLineId || null,
        serviceDescription: rows[0]?.serviceDescAssigned || "",
        dataModule: rows[0]?.dataModuleAssigned || "",
      }));

      setBaselineMarkQty(firstRowQty);

      await loadRaNoAssignedDeltas(rows);

      setSearchPerformed(true);
      setRaNoAssigned(false);
      setRemarksValues({});
    } else {
      toast.error(`Error searching data: ${res.statusText}`);
      setTableData([]);
      setFilteredData([]);
    }
  } catch (e) {
    toast.error(`Error searching data: ${e.message}`);
    setTableData([]);
    setFilteredData([]);
  } finally {
    setLoading(false);
  }
};

  const loadRaNoAssignedDeltas = async (rows) => {
    try {
      const marks = Array.from(new Set(rows.map((r) => r.markNo).filter(Boolean)));
      const drawings = Array.from(new Set(rows.map((r) => r.drawingNo).filter(Boolean)));

      const bitsMap = await getBitsQtyMapFor(drawings, marks);
      const maps = await getRaQtyMapsFor(drawings, marks);
      const remaining = computeRemainingMap(bitsMap, maps);
      const updatedRows = rows.map((r) => {
        const k = keyFor(r.drawingNo, r.markNo);
        const rem = remaining[k] != null ? Number(remaining[k]) : Number(r.markedQty || 0);
        return { ...r, markedQty: rem };
      });
      setTableData(updatedRows);
      setFilteredData(updatedRows);
      let newMarkQty = 0;
      if (selectedDrawingNo.length === 1 && selectedMarkNo.length === 1) {
        const k = keyFor(selectedDrawingNo[0], selectedMarkNo[0]);
        newMarkQty = Number(remaining[k] ?? 0);
      } else if (updatedRows.length > 0) {
        const k = keyFor(updatedRows[0].drawingNo, updatedRows[0].markNo);
        newMarkQty = Number(remaining[k] ?? updatedRows[0].markedQty ?? 0);
      }

      const markWgt = updatedRows.reduce((acc, row) => acc + Number.parseFloat(row.totalLengthMtr || 0), 0);
      const totalMarkLength = markWgt * newMarkQty;
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: newMarkQty,
        eachMarkLength: markWgt,
        totalMarkLength,
        remainingQty: newMarkQty,
      }));
      setBaselineMarkQty(newMarkQty);
    } catch {}
  };

  const handleInputChange = (lineId, field, value) => {
  const row = filteredData.find((r) => r.lineId === lineId);
  const updatedRow = row ? { ...row, [field]: value } : null;
  const calculations = updatedRow ? calculateRowTotal(updatedRow) : {};

  const newFilteredData = filteredData.map((r) =>
    r.lineId === lineId ? { ...r, [field]: value, ...calculations } : r
  );

  setFilteredData(newFilteredData);
  setTableData((prev) =>
    prev.map((r) => (r.lineId === lineId ? { ...r, [field]: value, ...calculations } : r))
  );

  // Directly compute eachMarkLength from the newly updated rows
  const eachMarkLength = newFilteredData.reduce(
    (sum, r) => sum + Number.parseFloat(r.totalLengthMtr || 0),
    0
  );
  const markQty = selectedFiltersDisplay.markQty || 0;
  setSelectedFiltersDisplay((prev) => ({
    ...prev,
    eachMarkLength,
    totalMarkLength: eachMarkLength * markQty,
  }));
};

  const handleSectionChange = (lineId, value) => {
    const row = filteredData.find((r) => r.lineId === lineId);
    if (row) {
      const oldSection = row.sessionName || "";
      if (oldSection && oldSection !== value) {
        const currentRemarks = remarksValues[lineId] || "";
        const newRemarks = currentRemarks ? currentRemarks + " " + oldSection : oldSection;
        updateRemarks(lineId, newRemarks);
      }
      handleInputChange(lineId, "sessionName", value);
    }
  };

 const handleSectionCodeSelect = (lineId, code, name) => {
  setTableData((prev) =>
    prev.map((r) => {
      if (r.lineId === lineId) {
        const oldSection = r.sessionName || "";
        const currentRemarks = remarksValues[lineId] || r.remarks || "";
        const newRemarks = oldSection 
          ? (currentRemarks ? currentRemarks + " " + oldSection : oldSection) 
          : currentRemarks;

        updateRemarks(lineId, newRemarks);   // Auto append previous section to remarks

        return { ...r, sessionCode: code, sessionName: name };
      }
      return r;
    })
  );

  setFilteredData((prev) =>
    prev.map((r) => (r.lineId === lineId ? { ...r, sessionCode: code, sessionName: name } : r))
  );
};


  const handleSaveMarkQty = () => {
    if (isQtyInvalid) return;
    if (!editMarkQtyValue.trim()) {
      toast.warning("Please enter a valid Mark Qty value");
      return;
    }
    const newMarkQty = Number.parseFloat(editMarkQtyValue) || 0;
    if (newMarkQty <= 0) {
      toast.warning("Please enter a positive number");
      return;
    }
    setSavingMarkQty(true);
    setTimeout(() => {
      const eachLength = calculateLiveEachMarkLength();
      const newTotal = eachLength * newMarkQty;
      setSelectedFiltersDisplay((prev) => ({
        ...prev,
        markQty: newMarkQty,
        totalMarkLength: newTotal,
        remainingQty: newMarkQty,
      }));
      setFilteredData((prev) => prev.map((row) => ({ ...row, markedQty: newMarkQty })));
      setTableData((prev) => prev.map((row) => ({ ...row, markedQty: newMarkQty })));
      setEditingMarkQty(false);
      setEditMarkQtyValue("");
       
      setSavingMarkQty(false);
    }, 300);
  };

  const handleCancelEditMarkQty = () => {
    setEditingMarkQty(false);
    setEditMarkQtyValue("");
  };

  const handleAssignRaNoClick = () => {
    setShowAssignRaNoInput(true);
    setAssignRaNoValue(selectedFiltersDisplay.raNo !== "Not assigned yet" ? selectedFiltersDisplay.raNo : "");
  };

  const handleAssignRaNoSave = () => {
    if (!assignRaNoValue.trim()) {
      toast.warning("Please enter RA NO");
      return;
    }
    setSavingAssignRaNo(true);
    setTimeout(() => {
      const trimmed = assignRaNoValue.trim();
      setSelectedFiltersDisplay((prev) => ({ ...prev, raNo: trimmed }));
      localStorage.setItem(getStorageKey(STORAGE_KEYS.RA_NO), trimmed);
      setRaNoAssigned(true);
      setShowAssignRaNoInput(false);
      setAssignRaNoValue("");
       
      setSavingAssignRaNo(false);
    }, 300);
  };

  const handleAssignRaNoCancel = () => {
    setShowAssignRaNoInput(false);
    setAssignRaNoValue("");
  };

  const shouldMoveToErection = (level) => level === "Erection";
  const shouldMoveToAlignment = (level) => level === "Alignment" || level === "Painting";



const validateParentLineId = async (parentLineId, workOrder) => {
  try {
    setValidatingParentId(true);
    const res = await api.get(
      `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/getPoLinesByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`
    );
    if (res) {
      const data = res.data;
      const poLines = data.data || [];
      const matchingLine = poLines.find(line => line.lineId === parentLineId);
      if (matchingLine) {
        const moveStage = matchingLine.assignlevelmovetostage?.trim() || null;
        setPoLineDetails({  
          assignLevelMoveToStage: moveStage,
          targetLineId: matchingLine.targetlineid || null,
          targetLineNumber: matchingLine.targetlinenumber || null,
        });
        return {
          valid: true,
          assignLevelMoveToStage: moveStage,
        };
      } else {
        setPoLineDetails(null);
        return { valid: false };
      }
    } else {
      throw new Error("API error");
    }
  } catch (e) {
    toast.error("Failed to validate Parent Line ID: " + e.message);
    setPoLineDetails(null);
    return { valid: false };
  } finally {
    setValidatingParentId(false);
  }
};

 const handleFinishAllClick = async () => {
  if (!confirm(`Submit ${filteredData.length} items with RA No: ${selectedFiltersDisplay.raNo}?`)) return;

  if (!roleLoaded) {
    toast.warning("Checking permissions...");
    return;
  }
  if (!canSubmitFabrication) {
    setShowAccessPopup(true);
    return;
  }

  if (isQtyInvalid) return;
  if (filteredData.length === 0) {
    toast.warning("No data to process");
    return;
  }
  if (!raNoAssigned) {
    toast.warning("Please assign RA NO first before finishing all");
    return;
  }

  setSavingFinishAll(true);

  try {
    const firstRow = filteredData[0];
    const parentLineId = selectedFiltersDisplay.parentlineId || firstRow?.parentLineId || null;
    const workOrder = getWorkOrderFromRow(firstRow);

    let moveStage = null;

    // ───────────────────────────────────────────────
    // 1. Validate parent line if exists → get move stage
    // ───────────────────────────────────────────────
    if (parentLineId) {
      const validation = await validateParentLineId(Number(parentLineId), workOrder);
      if (!validation.valid) {
        toast.error("Parent Line ID does not match in bits_po_entry_lines. Cannot proceed.");
        return;
      }
      moveStage = validation.assignLevelMoveToStage?.trim() || null;
    }

    // ───────────────────────────────────────────────
    // 2. Always save fabrication entries + RA assigned details
    // ───────────────────────────────────────────────
    await updateFabricationDrawingEntries();
    await saveRaNoAssignedDetailsAll();

    // ───────────────────────────────────────────────
    // 3. Depending on moveStage → save to target assigned_ra_no table
    // ───────────────────────────────────────────────
    if (!moveStage || moveStage === "" || moveStage.toLowerCase() === "fabrication") {
      // do nothing extra — already saved in fabrication
      toast.info("Saved in Fabrication (no further move configured)");
    }
    else if (moveStage.toLowerCase() === "erection") {
      await storeInErectionAssignedRaNo();
      
    }
    else if (moveStage.toLowerCase() === "alignment") {
      await storeInAlignmentAssignedRaNo();
      toast.success("Moved summary to Alignment Assigned RA No");
    }
    else if (moveStage.toLowerCase() === "painting") {
      await storeInPaintingAssignedRaNo();
      toast.success("Moved summary to Painting Assigned RA No");
    }
    else {
      toast.warning(`Unknown move stage: ${moveStage} — saved only in Fabrication`);
    }

    // ───────────────────────────────────────────────
    // 4. Cleanup
    // ───────────────────────────────────────────────
    localStorage.setItem(getStorageKey(STORAGE_KEYS.SUBMITTED_FLAG), "1");
    [
      getStorageKey(STORAGE_KEYS.RA_NO),
      getStorageKey(STORAGE_KEYS.EDITED_ROWS),
      getStorageKey(STORAGE_KEYS.FABRICATION_STAGES),
      getStorageKey(STORAGE_KEYS.REMARKS),
      getStorageKey(STORAGE_KEYS.ORIGINAL_VALUES),
      getStorageKey(STORAGE_KEYS.SUB_AGENCY_DATA),
    ].forEach((k) => localStorage.removeItem(k));

    setShowSubmitToast(true);
    setTimeout(() => setShowSubmitToast(false), 2500);

     
  } catch (e) {
    toast.error("Submit failed: " + (e.message || "Unknown error"));
    console.error("Submit error:", e);
  } finally {
    setSavingFinishAll(false);
  }
};

  const updateFabricationDrawingEntries = async () => {
    try {
      const markQtyHeader = Number(selectedFiltersDisplay.markQty || 0);
      const eachMarkLengthSum = calculateLiveEachMarkLength();
      const totalMarkLengthHeader = eachMarkLengthSum * markQtyHeader;
      const rowCount = filteredData.length;
      const distributedTotalMarkLength = rowCount > 0 ? totalMarkLengthHeader / rowCount : 0;
      const distributedEachMarkLength = rowCount > 0 ? eachMarkLengthSum / rowCount : 0;

     const fabricationEntries = filteredData.map((row) => {
  const actualWorkOrder = getWorkOrderFromRow(row);
  const poMap = getPoMappingForRow(actualWorkOrder);

  return {
          workOrder: selectedWorkOrder.join(",") || actualWorkOrder,
          buildingName: selectedBuildingName.join(","),
          drawingNo: row.drawingNo,
          markNo: row.markNo,
          raNo: selectedFiltersDisplay.raNo || "Not assigned",
          orderId: row.orderId,
          lineId: row.lineId,
          drawingEntryId: row.lineId,
          sessionCode: row.sessionCode || "",
          sessionName: row.sessionName,
          markedQty: markQtyHeader,
          totalMarkedWgt: distributedTotalMarkLength.toFixed(3),
          totalItemWeight: distributedEachMarkLength.toFixed(3),
          lengthMm: row.lengthMm,  
          diaMm: row.diaMm,
          widthMm: row.widthMm,
          heightMm: row.heightMm,
          itemQtyNew: row.itemQtyNew, 
          qty: Number(row.qty || 0),
          totalLengthMtr: row.totalLengthMtr,
          remarks: remarksValues[row.lineId] || "",
          uom: displayUom,
          drawingentryFlag: displayDrawingEntryFlag,
          itemNo: row.attribute1N,
          cuttingStage: fabricationStages[row.lineId]?.cutting ? "Y" : "N",
          fitUpStage: fabricationStages[row.lineId]?.fitUp ? "Y" : "N",
          weldingStage: fabricationStages[row.lineId]?.welding ? "Y" : "N",
          finishingStage: fabricationStages[row.lineId]?.finishing ? "Y" : "N",
          subAgencyName: selectedSubAgencyName.length > 0 ? selectedSubAgencyName.join(", ") : "Not assigned",
          subAgencyWorkOrderNumber: selectedSubAgencyWorkOrder.length > 0 ? selectedSubAgencyWorkOrder.join(", ") : "Not assigned",
          createdBy: "system",
          lastUpdatedBy: "system",
           assignlevelmovetostage: poLineDetails?.assignLevelMoveToStage || poMap.assignlevelmovetostage || null,
        targetLineId: poLineDetails?.targetLineId || poMap.targetLineId || null,
        targetlinenumber: poLineDetails?.targetLineNumber || poMap.targetlinenumber || null,
        parentlineId: poLineId || row.parentLineId || null,
        sourcemodule: serviceDescription || null,
        };
      });

      const res = await api.post(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/createFabricationDrawingEntries/details`, fabricationEntries);

 
return res.data;

       
    } catch (e) {
      console.error("Error saving fabrication entries:", e);
      throw e;
    }
  };

  const saveRaNoAssignedDetailsAll = async () => {
    try {
      const originalQty = baselineMarkQty != null ? Number(baselineMarkQty) : Number(selectedFiltersDisplay.markQty || 0);
      const updatedQty = Number(selectedFiltersDisplay.markQty || 0);
      const differenceQty = Math.max(originalQty - updatedQty, 0);

      const payload = filteredData.map((row) => ({
        workOrder: selectedWorkOrder.join(","),
        buildingName: selectedBuildingName.join(","),
        orderId: row.orderId || null,
        drawingNo: row.drawingNo || "",
        markNo: row.markNo || "",
        raNo: selectedFiltersDisplay.raNo.trim(),
        lineId: row.lineId,
        drawingEntryId: row.lineId,
        originalMarkedQty: originalQty,
        updatedMarkedQty: updatedQty,
        differenceQty: differenceQty,
        diffDrawingMarkedQty: differenceQty,
        createdBy: "system",
        lastUpdatedBy: "system",
      }));

      const res = await api.post(`${API_NATURAL.API_FABRICATION_DATABASESEARCH}/saveRaNoAssignedDetailsAll/details`, payload);

return res.data;
    } catch (e) {
      console.warn("Warning: ra_no_assigned_detais_all persistence failed:", e);
    }
  };


const storeInErectionAssignedRaNo = async () => {
  try {
    if (filteredData.length === 0) return;

    // Group rows by unique (drawingNo + markNo) - case insensitive
    const groups = {};
    filteredData.forEach((row) => {
      const drawing = row.drawingNo?.trim().toLowerCase() || '';
      const mark = row.markNo?.trim().toLowerCase() || '';
      const key = `${drawing}|${mark}`;
      if (!groups[key]) groups[key] = { rows: [], drawingNo: row.drawingNo?.trim() || '', markNo: row.markNo?.trim() || '' };
      groups[key].rows.push(row);
    });

    const firstRow = filteredData[0];
    const workOrder = getWorkOrderFromRow(firstRow);
    const raNo = selectedFiltersDisplay.raNo?.trim() || '';
    const projectName = firstRow.attribute3V || '';

    // Process EACH group separately - no need for search, backend handles merge
    for (const key in groups) {
      const group = groups[key];
      const rows = group.rows;

      // Calculate for THIS group only
      const aggregatedMarkWeight = rows.reduce(
        (sum, row) => sum + Number.parseFloat(row.totalLengthMtr || 0),
        0
      );
      const markQty = Number(selectedFiltersDisplay.markQty) || 0;
      const totalMarkWeight = aggregatedMarkWeight * markQty;

      const drawingNo = group.drawingNo;
      const markNo = group.markNo;
      const buildingName = rows[0].attribute2V || selectedBuildingName[0] || '';

      // Always POST the NEW amounts only - backend will sum if exists
      const payload = {
        drawingNo,
        markNo,
        raNo,
        markWeight: Number(aggregatedMarkWeight.toFixed(3)),
        markQty,
        totalMarkWeight: Number(totalMarkWeight.toFixed(3)),
        assignedQty: 0,
        workOrder: workOrder || "",
        buildingName,
        projectName,
        serviceDesc: serviceDescription || "Fabrication",
        dataModule: "Erection",
        orderId: rows[0].orderId || null,
        lineId: selectedFiltersDisplay.parentlineId || rows[0].parentLineId || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await api.post(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/erection-assigned-ra-no/createerectionassigned`,
        payload
      );

       
    }
  } catch (e) {
    console.error("Erection store error:", e);
    toast.error("Failed to store/update erection_assigned_ra_no");
    throw e;
  }
};


// NEW: storeInAlignmentAssignedRaNo (similar to Erection, aggregated ONE row)
const storeInAlignmentAssignedRaNo = async () => {
  try {
    if (filteredData.length === 0) return;

    const groups = {};
    filteredData.forEach((row) => {
      const drawing = row.drawingNo?.trim().toLowerCase() || '';
      const mark = row.markNo?.trim().toLowerCase() || '';
      const key = `${drawing}|${mark}`;
      if (!groups[key]) groups[key] = { rows: [], drawingNo: row.drawingNo?.trim() || '', markNo: row.markNo?.trim() || '' };
      groups[key].rows.push(row);
    });

    const firstRow = filteredData[0];
    const workOrder = getWorkOrderFromRow(firstRow);
    const raNo = selectedFiltersDisplay.raNo?.trim() || '';
    const projectName = firstRow.attribute3V || '';

    for (const key in groups) {
      const group = groups[key];
      const rows = group.rows;

      const aggregatedMarkWeight = rows.reduce(
        (sum, row) => sum + Number.parseFloat(row.totalLengthMtr || 0),
        0
      );
      const markQty = Number(selectedFiltersDisplay.markQty) || 0;
      const totalMarkWeight = aggregatedMarkWeight * markQty;

      const drawingNo = group.drawingNo;
      const markNo = group.markNo;
      const buildingName = rows[0].attribute2V || selectedBuildingName[0] || '';

      const payload = {
        drawingNo,
        markNo,
        raNo,
        markWeight: Number(aggregatedMarkWeight.toFixed(3)),
        markQty,
        totalMarkWeight: Number(totalMarkWeight.toFixed(3)),
        originalMarkQty: markQty,
        remainingQty: markQty,
        assignedQty: 0,
        workOrder: workOrder || "",
        buildingName,
        projectName,
        subAgencyName: selectedSubAgencyName.length > 0 ? selectedSubAgencyName.join(", ") : null,
        subAgencyWorkOrder: selectedSubAgencyWorkOrder.length > 0 ? selectedSubAgencyWorkOrder.join(", ") : null,
        serviceDesc: serviceDescription || null,
        dataModule: "Alignment",
        orderId: rows[0].orderId || null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await api.post(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/alignment-assigned-ra-no/alignmentassignedrano/details`,
        payload
      );

      toast.success(`Saved/Updated Alignment Assigned RA for ${drawingNo}/${markNo}`);
    }
  } catch (e) {
    console.error("Alignment store error:", e);
    toast.error("Failed to store/update alignment_assigned_ra_no");
    throw e;
  }
};



// NEW: storeInPaintingAssignedRaNo (aggregated ONE row, but API is bulk → send array of 1)
const storeInPaintingAssignedRaNo = async () => {
  try {
    if (filteredData.length === 0) return;

    const groups = {};
    filteredData.forEach((row) => {
      const drawing = row.drawingNo?.trim().toLowerCase() || '';
      const mark = row.markNo?.trim().toLowerCase() || '';
      const key = `${drawing}|${mark}`;
      if (!groups[key]) groups[key] = { rows: [], drawingNo: row.drawingNo?.trim() || '', markNo: row.markNo?.trim() || '' };
      groups[key].rows.push(row);
    });

    const firstRow = filteredData[0];
    const workOrder = getWorkOrderFromRow(firstRow);
    const raNo = selectedFiltersDisplay.raNo?.trim() || '';
    const projectName = firstRow.attribute3V || '';

    for (const key in groups) {
      const group = groups[key];
      const rows = group.rows;

      const aggregatedMarkWeight = rows.reduce(
        (sum, row) => sum + Number.parseFloat(row.totalLengthMtr || 0),
        0
      );
      const markQty = Number(selectedFiltersDisplay.markQty) || 0;
      const totalMarkWeight = aggregatedMarkWeight * markQty;

      const drawingNo = group.drawingNo;
      const markNo = group.markNo;
      const buildingName = rows[0].attribute2V || selectedBuildingName[0] || '';

      const payload = {
        drawingNo,
        markNo,
        raNo,                    // ← use "raNo" (matches entity field)
        markQty,                 // ← changed from "qty" to "markQty" (matches entity)
        markWeight: Number(aggregatedMarkWeight.toFixed(3)),
        totalMarkWeight: Number(totalMarkWeight.toFixed(3)),
        originalMarkQty: markQty,
        remainingQty: markQty,
        assignedQty: 0,
        lineId: selectedFiltersDisplay.parentlineId || rows[0].parentLineId || null,
        orderId: rows[0].orderId || null,
        workOrder: workOrder || "",
        buildingName,
        projectName,
        subAgencyName: selectedSubAgencyName.join(", ") || null,
        subAgencyWorkOrder: selectedSubAgencyWorkOrder.join(", ") || null,
        paintingContinued: "yes",
        serviceDesc: serviceDescription || "Fabrication",
        dataModule: "Painting",
        vehicleNumber: null,
        loadNumber: null,
        lotNumber: null,
      };

      await api.post(
        `${API_NATURAL.API_FABRICATION_DATABASESEARCH}/painting-assigned/paintingassignedrano/details`,
        payload
      );

      toast.success(`Saved/Updated Painting Assigned RA for ${drawingNo}/${markNo}`);
    }
  } catch (e) {
    console.error("Painting store error:", e);
    toast.error("Failed to store/update painting_assigned_ra_no");
    throw e;
  }
};
  const handleSaveChanges = () => {
    setSaving(true);
    setTimeout(() => {
       
      setSaving(false);
    }, 500);
  };

  const handleStageChange = (lineId, stage, checked) => {
    setFabricationStages((prev) => {
      const current = prev[lineId] || { cutting: false, fitUp: false, welding: false, finishing: false };
      const idx = FABRICATION_STAGES.indexOf(stage);
      const next = { ...current };
      if (checked) {
        for (let i = 0; i <= idx; i++) next[FABRICATION_STAGES[i]] = true;
      } else {
        for (let i = idx; i < FABRICATION_STAGES.length; i++) next[FABRICATION_STAGES[i]] = false;
      }
      const updated = { ...prev, [lineId]: next };
      savePersistedData(STORAGE_KEYS.FABRICATION_STAGES, updated);
      return updated;
    });
  };

  const handleHeaderStageChange = (stage, checked) => {
    const idx = FABRICATION_STAGES.indexOf(stage);
    const nextAll = { ...selectAllStages };
    nextAll[stage] = checked;
    if (checked) for (let i = 0; i <= idx; i++) nextAll[FABRICATION_STAGES[i]] = true;
    else for (let i = idx; i < FABRICATION_STAGES.length; i++) nextAll[FABRICATION_STAGES[i]] = false;
    setSelectAllStages(nextAll);
    setFabricationStages((prev) => {
      const updated = { ...prev };
      filteredData.forEach((row) => {
        const current = updated[row.lineId] || { cutting: false, fitUp: false, welding: false, finishing: false };
        const rowNext = { ...current };
        if (checked) for (let i = 0; i <= idx; i++) rowNext[FABRICATION_STAGES[i]] = true;
        else for (let i = idx; i < FABRICATION_STAGES.length; i++) rowNext[FABRICATION_STAGES[i]] = false;
        updated[row.lineId] = rowNext;
      });
      savePersistedData(STORAGE_KEYS.FABRICATION_STAGES, updated);
      return updated;
    });
  };

  const updateRemarks = (lineId, remarks) => {
  const newRemarks = { ...remarksValues, [lineId]: remarks };
  setRemarksValues(newRemarks);
  savePersistedData(STORAGE_KEYS.REMARKS, newRemarks);
};

  const handleKeyDown = (e, rowIndex, colIndex) => {
    const totalRows = filteredData.length;
    const totalCols = EDITABLE_COLUMNS.length;
    switch (e.key) {
      case "ArrowRight":
      case "Tab":
        e.preventDefault();
        {
          const nextCol = colIndex < totalCols - 1 ? colIndex + 1 : 0;
          const nextRow = nextCol === 0 ? (rowIndex < totalRows - 1 ? rowIndex + 1 : 0) : rowIndex;
          focusCell(nextRow, nextCol);
        }
        break;
      case "ArrowLeft":
        e.preventDefault();
        {
          const prevCol = colIndex > 0 ? colIndex - 1 : totalCols - 1;
          const prevRow = prevCol === totalCols - 1 ? (rowIndex > 0 ? rowIndex - 1 : totalRows - 1) : rowIndex;
          focusCell(prevRow, prevCol);
        }
        break;
      case "ArrowUp":
        e.preventDefault();
        {
          const upRow = rowIndex > 0 ? rowIndex - 1 : totalRows - 1;
          focusCell(upRow, colIndex);
        }
        break;
      case "ArrowDown":
        e.preventDefault();
        {
          const downRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0;
          focusCell(downRow, colIndex);
        }
        break;
      case "Enter":
        e.preventDefault();
        {
          const enterNextRow = rowIndex < totalRows - 1 ? rowIndex + 1 : 0;
          focusCell(enterNextRow, colIndex);
        }
        break;
    }
  };

  const focusCell = (rowIndex, colIndex) => {
    const cellKey = `${rowIndex}_${colIndex}`;
    const inputRef = inputRefs.current[cellKey];
    if (inputRef) {
      inputRef.focus();
      setCurrentFocusedCell({ row: rowIndex, col: colIndex });
    }
  };

  const MultiSelectDropdown = ({ options, selectedValues, onChange, placeholder, disabled = false }) => {
    const [isOpen, setIsOpen] = useState(false);
    const toggle = () => {
      if (!disabled) setIsOpen((o) => !o);
    };
    const handleOptionClick = (option) => {
      const exists = selectedValues.includes(option);
      const next = exists ? selectedValues.filter((v) => v !== option) : [...selectedValues, option];
      onChange(next);
    };
    const handleSelectAll = () => {
      if (selectedValues.length === options.length) onChange([]);
      else onChange([...options]);
    };
    return (
      <div className="fab-multiselect-container" style={{ position: "relative" }}>
        <div
          className={`fab-dropdown-cheetah ${disabled ? "disabled" : ""}`}
          onClick={toggle}
          style={{
            cursor: disabled ? "not-allowed" : "pointer",
            backgroundColor: disabled ? "#f5f5f5" : "white",
            color: disabled ? "#999" : "inherit",
          }}
        >
          {selectedValues.length === 0
            ? placeholder
            : selectedValues.length === 1
              ? selectedValues[0]
              : `${selectedValues.length} selected`}
          <span style={{ float: "right" }}>▼</span>
        </div>
        {isOpen && !disabled && (
          <div className="fab-multiselect-dropdown">
            {options.length > 0 && (
              <div
                className="fab-multiselect-option"
                onClick={handleSelectAll}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  borderBottom: "1px solid #eee",
                  fontWeight: "bold",
                  backgroundColor: selectedValues.length === options.length ? "#e8f5e8" : "#f8f9fa",
                  color: selectedValues.length === options.length ? "#2e7d32" : "#1976d2",
                }}
              >
                <input type="checkbox" checked={selectedValues.length === options.length} readOnly />
                <span style={{ marginLeft: 8 }}>
                  {selectedValues.length === options.length ? "✓ Deselect All" : "Select All"}
                </span>
              </div>
            )}
            {options.map((option, idx) => (
              <div
                key={idx}
                className="fab-multiselect-option"
                onClick={() => handleOptionClick(option)}
                style={{
                  padding: "8px 12px",
                  cursor: "pointer",
                  backgroundColor: selectedValues.includes(option) ? "#e3f2fd" : "white",
                  borderBottom: idx < options.length - 1 ? "1px solid #eee" : "none",
                }}
              >
                <input type="checkbox" checked={selectedValues.includes(option)} readOnly />
                <span style={{ marginLeft: 8 }}>{option}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const SingleSelectDropdown = ({ options, selectedValue, onChange, placeholder, disabled = false }) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOptionClick = (option) => {
    onChange(option === selectedValue ? "" : option); // click same = deselect
    setIsOpen(false);
  };

  return (
    <div className="fab-multiselect-container" style={{ position: "relative" }}>
      <div
        className={`fab-dropdown-cheetah ${disabled ? "disabled" : ""}`}
        onClick={() => !disabled && setIsOpen((o) => !o)}
        style={{
          cursor: disabled ? "not-allowed" : "pointer",
          backgroundColor: disabled ? "#f5f5f5" : "white",
          color: disabled ? "#999" : "inherit",
        }}
      >
        {selectedValue || placeholder}
        <span style={{ float: "right" }}>▼</span>
      </div>
      {isOpen && !disabled && (
        <div className="fab-multiselect-dropdown">
          {options.map((option, idx) => (
            <div
              key={idx}
              className="fab-multiselect-option"
              onClick={() => handleOptionClick(option)}
              style={{
                padding: "8px 12px",
                cursor: "pointer",
                backgroundColor: selectedValue === option ? "#e3f2fd" : "white",
                borderBottom: idx < options.length - 1 ? "1px solid #eee" : "none",
              }}
            >
              <span>{option}</span>
            </div>
          ))}
          {options.length === 0 && (
            <div style={{ padding: "8px 12px", color: "#2a4365", fontSize: "12px" }}>Fabrication for Selected BUilding Name & Drawing no associated Mark No is been Completed</div>
          )}
        </div>
      )}
    </div>
  );
};

   const SubAgencyDropdown = ({
    options,
    selectedValues,
    onChange,
    placeholder,
    disabled = false,
    searchValue,
    onSearchChange,
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const filteredOptions = options.filter((option) =>
      option.toLowerCase().includes(searchValue.toLowerCase())
    );

    const handleOptionClick = (option) => {
      const next = selectedValues.includes(option)
        ? selectedValues.filter((i) => i !== option)
        : [...selectedValues, option];
      onChange(next);
    };

    const handleSelectAll = () => {
      if (selectedValues.length === filteredOptions.length) onChange([]);
      else onChange([...filteredOptions]);
    };

    return (
      <div className="fab-subagency-dropdown-container">
        <div
          className={`fab-subagency-dropdown-display ${disabled ? "disabled" : ""}`}
          onClick={() => !disabled && setIsOpen(!isOpen)}
        >
          {loadingSubAgency ? (
            <>
              <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={14} />
              <span>Loading...</span>
            </>
          ) : (
            <>
              {selectedValues.length === 0
                ? placeholder
                : selectedValues.length === 1
                ? selectedValues[0]
                : `${selectedValues.length} selected`}
              <span className="fab-dropdown-arrow">▼</span>
            </>
          )}
        </div>

        {isOpen && !disabled && (
          <div className="fab-subagency-dropdown-menu">
            <div className="fab-subagency-search-container">
              <FaSearch className="fab-search-icon" />
              <input
                type="text"
                placeholder="Search..."
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                className="fab-subagency-search-input"
                autoFocus
              />
            </div>

            {filteredOptions.length > 0 && (
              <div className="fab-subagency-option fab-select-all" onClick={handleSelectAll}>
                <input
                  type="checkbox"
                  checked={selectedValues.length === filteredOptions.length}
                  readOnly
                />
                <span>
                  {selectedValues.length === filteredOptions.length ? "✓ Deselect All" : "Select All"}
                </span>
              </div>
            )}

            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <div
                  key={index}
                  className={`fab-subagency-option ${selectedValues.includes(option) ? "selected" : ""}`}
                  onClick={() => handleOptionClick(option)}
                >
                  <input type="checkbox" checked={selectedValues.includes(option)} readOnly />
                  <span>{option}</span>
                </div>
              ))
            ) : (
              <div className="fab-subagency-no-results">No results found</div>
            )}
          </div>
        )}
      </div>
    );
  };

  let extrasCount = 0;
  if (displayUom === "INM" && displayDrawingEntryFlag.includes("Y")) extrasCount = 1;
  else if (displayUom === "SQM" && displayDrawingEntryFlag.includes("Y")) extrasCount = 1;
  else if (displayUom === "CUM" && displayDrawingEntryFlag.includes("Y")) extrasCount = 2;
  const colSpanBeforeTotal = 5 + extrasCount;

  const isMtrLike = displayUom === "MTR" || displayUom === "RM";
  const isInm = displayUom === "INM" && displayDrawingEntryFlag.includes("Y");
  const isSqm = displayUom === "SQM" && displayDrawingEntryFlag.includes("Y");
  const isCum = displayUom === "CUM" && displayDrawingEntryFlag.includes("Y");

  const formatNumber = (v) => {
    if (v === null || v === undefined || v === "") return "-";
    const n = Number.parseFloat(v);
    if (Number.isNaN(n)) return "-";
    return n.toFixed(3);
  };

  return (
    <div className="fab-container-mammoth">
      <div className="fab-header-elephant">
        <div className="fab-title-tiger">
          <h3>{`${selectedFilters.uom?.toUpperCase() || displayUom?.toUpperCase() || ''} FABRICATION`}</h3>
        </div>
        <div className="fab-header-buttons" style={{ position: "relative" }}>
          {onClear && (
            <button
              className="fab-button-giraffe fab-clear-btn"
              onClick={onClear}
              style={{ background: "linear-gradient(135deg, #e53e3e 0%, #c53030 100%)", marginRight: "10px" }}
            >
              <span>Clear</span>
            </button>
          )}

          {showMoveToast && <div className="fab_toast_hyfi">Moved Successfully!</div>}

          <button
            className="fab-button-giraffe fab-finish-all-btn"
            onClick={handleFinishAllClick}
            disabled={
              isQtyInvalid ||
              savingFinishAll ||
              loading ||
              filteredData.length === 0 ||
              !raNoAssigned ||
              !roleLoaded ||
              !canSubmitFabrication
            }
            style={{
              background: roleLoaded && canSubmitFabrication
                ? "linear-gradient(135deg, #48bb78 0%, #38a169 100%)"
                : "#a0aec0",
              cursor: roleLoaded && canSubmitFabrication ? "pointer" : "not-allowed",
              opacity: roleLoaded ? (canSubmitFabrication ? 1 : 0.7) : 0.6,
            }}
          >
            {savingFinishAll ? (
              <>
                <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                <span>Submitting All...</span>
              </>
            ) : (
              <>
                <MdCheck />
                <span style={{ fontWeight: "bold" }}>Submit</span>
              </>
            )}
            {raNoAssigned && <span className="fab_assigned_hyfi">RA NO assigned</span>}
          </button>

          {showSubmitToast && <div className="fab_sub_mit_toast_hyfi">Data submitted successfully ✅</div>}

          <button
            className="fab-button-giraffe fab-save-stages-btn"
            onClick={handleSaveChanges}
            disabled={saving || loading || filteredData.length === 0}
          >
            {saving ? (
              <>
                <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>Save Changes</span>
              </>
            )}
          </button>

          {showAssignRaNoInput ? (
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <input
                type="text"
                placeholder="Enter RA NO"
                value={assignRaNoValue}
                onChange={(e) => setAssignRaNoValue(e.target.value)}
                className="fab-dropdown-cheetah"
                style={{ width: "150px" }}
                disabled={savingAssignRaNo}
                autoFocus
              />
              <button
                onClick={handleAssignRaNoSave}
                disabled={savingAssignRaNo || !assignRaNoValue.trim()}
                className="fab-edit-save-button"
              >
                {savingAssignRaNo ? (
                  <AiOutlineLoading3Quarters className="fab-spin-icon-polar" size={16} />
                ) : (
                  <MdCheck size={16} />
                )}
              </button>
              <button
                onClick={handleAssignRaNoCancel}
                disabled={savingAssignRaNo}
                className="fab-edit-cancel-button"
              >
                <MdClose size={16} />
              </button>
            </div>
          ) : (
            searchPerformed && (
              <button
                className="fab-button-giraffe fab-assign-rano-btn"
                onClick={handleAssignRaNoClick}
                disabled={loading || filteredData.length === 0}
                style={{ background: "linear-gradient(135deg, #4299e1 0%, #3182ce 100%)" }}
              >
                <MdSave />
                <span>{raNoAssigned ? `RA NO: ${selectedFiltersDisplay.raNo}` : "Assign RA NO"}</span>
              </button>
            )
          )}
        </div>
      </div>

      <div className="fab-filter-section-zebra">
        <div className="fab-filter-container-hippo">
          <div className="fab-filter-row-rhino">
            <MultiSelectDropdown
              options={workOrders}
              selectedValues={selectedWorkOrder}
              onChange={(val) => handleWorkOrderChange(val, false)}
              placeholder="Select Work Order(s)"
            />
            <MultiSelectDropdown
              options={buildingNames}
              selectedValues={selectedBuildingName}
              onChange={handleBuildingNameChange}
              placeholder="Select Building Name(s)"
              disabled={selectedWorkOrder.length === 0}
            />
            <MultiSelectDropdown
              options={drawingNumbers}
              selectedValues={selectedDrawingNo}
              onChange={handleDrawingNoChange}
              placeholder="Select Drawing No(s)"
              disabled={selectedWorkOrder.length === 0 || selectedBuildingName.length === 0}
            />
           <SingleSelectDropdown
  options={markNumbers}
  selectedValue={selectedMarkNo[0] || ""}
  onChange={(val) => setSelectedMarkNo(val ? [val] : [])}
  placeholder="Select Mark No"
  disabled={selectedWorkOrder.length === 0 || selectedBuildingName.length === 0}   
/>
            <button className="fab-search-button-leopard" onClick={handleSearch} disabled={loading}>
              <span>Search</span>
            </button>
          </div>
        </div>
      </div>

      {searchPerformed && (
        <div className="fab-selected-filters-section">
          <div className="fab-selected-filters-container">
            <h4>Selected Filters:</h4>
            <div className="fab-selected-filters-grid">
              <div className="fab-filter-item">
                <span className="fab-filter-label">Work Order:</span>
                <span className="fab-filter-value">
                  {selectedFiltersDisplay.workOrder.length === 1
                    ? selectedFiltersDisplay.workOrder[0]
                    : `${selectedFiltersDisplay.workOrder.length} selected` || "-"}
                </span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Building Name:</span>
                <span className="fab-filter-value">
                  {selectedFiltersDisplay.buildingName.length === 1
                    ? selectedFiltersDisplay.buildingName[0]
                    : `${selectedFiltersDisplay.buildingName.length} selected` || "-"}
                </span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Drawing No:</span>
                <span className="fab-filter-value">
                  {selectedFiltersDisplay.drawingNo.length === 1
                    ? selectedFiltersDisplay.drawingNo[0]
                    : `${selectedFiltersDisplay.drawingNo.length} selected` || "-"}
                </span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Mark No:</span>
                <span className="fab-filter-value">
                  {selectedFiltersDisplay.markNo.length === 1
                    ? selectedFiltersDisplay.markNo[0]
                    : `${selectedFiltersDisplay.markNo.length} selected` || "-"}
                </span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Each Mark Length:</span>
                <span className="fab-filter-value">{formatNumber(selectedFiltersDisplay.eachMarkLength)}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Mark Qty:</span>
                <div className="fab-filter-value-with-edit">
                  {editingMarkQty ? (
                    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                      <input
                        type="number"
                        value={editMarkQtyValue}
                        onChange={(e) => setEditMarkQtyValue(e.target.value)}
                        className="fab-edit-input-deer"
                        style={{
                          width: "80px",
                          fontSize: "12px",
                          padding: "4px 8px",
                          border: isQtyInvalid ? "2px solid #e53e3e" : "1px solid #ccc",
                          borderRadius: 4,
                        }}
                        max={baselineMarkQty != null ? baselineMarkQty : undefined}
                        disabled={savingMarkQty}
                      />
                      <button
                        onClick={handleSaveMarkQty}
                        disabled={savingMarkQty || isQtyInvalid}
                        className="fab-action-button-elk fab-save-button-impala"
                      >
                        {savingMarkQty ? <AiOutlineLoading3Quarters className="fab-spin-icon-polar" /> : "Save"}
                      </button>
                      <button
                        onClick={handleCancelEditMarkQty}
                        disabled={savingMarkQty}
                        className="fab-action-button-elk fab-cancel-button-bison"
                        style={{ fontSize: "10px", padding: "4px 8px" }}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                      <span className="fab-filter-value">{formatNumber(selectedFiltersDisplay.markQty)}</span>
                      <button onClick={() => setEditingMarkQty(true)} className="fab-edit-icon-button">
                        <MdEdit />
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Total Mark Length:</span>
                <span className="fab-filter-value">{formatNumber(selectedFiltersDisplay.totalMarkLength)}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">UOM:</span>
                <span className="fab-filter-value">{displayUom}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">Drawing Entry Flag:</span>
                <span className="fab-filter-value">{displayDrawingEntryFlag}</span>
              </div>
              <div className="fab-filter-item">
                <span className="fab-filter-label">RA NO:</span>
                <span
                  className={`fab-filter-value ${selectedFiltersDisplay.raNo === "Not assigned yet" ? "fab-filter-value-unassigned" : ""}`}
                >
                  {selectedFiltersDisplay.raNo}
                </span>
              </div>
              {searchPerformed && selectedDrawingNo.length > 0 && selectedMarkNo.length > 0 && (
  <div className="fab-selected-filters-section" style={{ marginTop: "15px" }}>
    <div className="fab-selected-filters-container">
      <h4 style={{ marginBottom: "10px", color: "#2d3748" }}>
        <FaFilePdf style={{ marginRight: "8px", color: "#e53e3e" }} />
        Attached Files
      </h4>
      <AttachedFilesProduction
        drawingNos={selectedDrawingNo}
        markNos={selectedMarkNo}
      />
    </div>
  </div>
)}

            </div>
          </div>
        </div>
      )}

      <div className="fab-table-container-lynx" style={{ overflowX: "auto" }}>
        {loading && (
          <div className="fab-loading-overlay-panther">
            <div className="fab-loading-spinner-jaguar">
              <AiOutlineLoading3Quarters />
            </div>
            <div className="fab-loading-text-cougar">Loading...</div>
          </div>
        )}

        <div className="fab-table-wrapper-bear">
          <table className="fab-table-wolf">
            <thead>
              <tr>
                <th>Items #</th>
                <th>Item No</th>
                <th>Section Code</th>
                <th>Section</th>
                <th>Length(mm)</th>
                {isInm && <th>Dia(mm)</th>}
                {(isSqm || isCum) && <th>Width(mm)</th>}
                {isCum && <th>Height(mm)</th>}
                <th>Item Qty</th>
                {(displayDrawingEntryFlag.includes("NOS-Y") ||
                  displayDrawingEntryFlag.includes("EA-Y") ||
                  displayDrawingEntryFlag.includes("EACH-Y")) && <th>Qty (NOS/EA)</th>}
                <th>
                  {isSqm
                    ? "Total Area (M²)"
                    : isCum
                    ? "Total Volume (m³)"
                    : isInm
                    ? "Total Length (inch-m)"
                    : "Total Length"}
                </th>
                <th>Remarks</th>
                {FABRICATION_STAGES.map((stage) => (
                  <th key={stage} className="fab-process-header">
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
                      <input
                        type="checkbox"
                        checked={selectAllStages[stage]}
                        onChange={(e) => handleHeaderStageChange(stage, e.target.checked)}
                        style={{ marginRight: "5px", transform: "scale(0.8)" }}
                      />
                      {STAGE_LABELS[stage]}
                    </div>
                  </th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, index) => (
                <tr key={row.lineId} className="fab-table-row-fox">
                  <td>
                    <div className="fab-order-icon-rabbit">
                      <IoMdOpen />
                    </div>
                  </td>
                  <td>
                    <input
                      ref={(el) => (inputRefs.current[`${index}_0`] = el)}
                      type="text"
                      value={row.attribute1N || ""}
                      onChange={(e) => handleInputChange(row.lineId, "attribute1N", e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, index, 0)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  <td>
  <ServiceCodeSelector
    value={row.sessionCode}
    onSelect={(code, name) => handleSectionCodeSelect(row.lineId, code, name)}
    placeholder="Select Code"
  />
</td>
                  <td>
                    <input
                      type="text"
                      value={row.sessionName || ""}
                      onChange={(e) => handleSectionChange(row.lineId, e.target.value)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      value={row.lengthMm || ""}
                      onChange={(e) => handleInputChange(row.lineId, "lengthMm", e.target.value)}
                      className="fab-edit-input-deer"
                    />
                  </td>
                  {isInm && (
                    <td>
                      <input
                        type="number"
                        value={row.diaMm || ""}
                        onChange={(e) => handleInputChange(row.lineId, "diaMm", e.target.value)}
                        className="fab-edit-input-deer"
                      />
                    </td>
                  )}
                  {(isSqm || isCum) && (
                    <td>
                      <input
                        type="number"
                        value={row.widthMm || ""}
                        onChange={(e) => handleInputChange(row.lineId, "widthMm", e.target.value)}
                        className="fab-edit-input-deer"
                      />
                    </td>
                  )}
                  {isCum && (
                    <td>
                      <input
                        type="number"
                        value={row.heightMm || ""}
                        onChange={(e) => handleInputChange(row.lineId, "heightMm", e.target.value)}
                        className="fab-edit-input-deer"
                      />
                    </td>
                  )}
                  <td>
                    <input
                      type="number"
                      value={row.itemQtyNew || ""}
                      onChange={(e) => handleInputChange(row.lineId, "itemQtyNew", e.target.value)}
                      className="fab-edit-input-deer"
                    />
                  </td>

                  {(displayDrawingEntryFlag.includes("NOS-Y") ||
                    displayDrawingEntryFlag.includes("EA-Y") ||
                    displayDrawingEntryFlag.includes("EACH-Y")) && (
                    <td>
                      <input
                        type="number"
                        value={row.qty ?? row.itemQtyNew ?? ""}
onChange={(e) => handleInputChange(row.lineId, "qty", e.target.value === "" ? "" : e.target.value)}
                        className="fab-edit-input-deer"
                      />
                    </td>
                  )}

                  <td>
                    <input
                      type="text"
                      value={row.totalLengthMtr || ""}
                      readOnly
                      className="fab-edit-input-deer"
                      style={{ backgroundColor: "#f5f5f5" }}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      placeholder="Enter Remarks"
                      value={remarksValues[row.lineId] || row.remarks || ""}
                      onChange={(e) => updateRemarks(row.lineId, e.target.value)}
                      className="fab-edit-input-deer"
                      style={{ minWidth: "150px" }}
                    />
                  </td>

                  {FABRICATION_STAGES.map((stage) => (
                    <td key={stage} className="fab-process-cell">
                      <div className="fab-checkbox-container">
                        <input
                          type="checkbox"
                          checked={fabricationStages[row.lineId]?.[stage] || false}
                          onChange={(e) => handleStageChange(row.lineId, stage, e.target.checked)}
                          className="fab-process-checkbox"
                          style={{ transform: "scale(0.8)" }}
                        />
                      </div>
                    </td>
                  ))}

                  <td>
                    <div className="fab-actions-container-yak">
                      <button
                        onClick={() => setFilteredData((p) => p.filter((r) => r.lineId !== row.lineId))}
                        className="fab-action-button-elk fab-delete-button-bison"
                        title="Delete"
                      >
                        <MdDelete />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredData.length > 0 && (
  <tr className="fab-total-row">
    <td 
      colSpan={colSpanBeforeTotal} 
      style={{ 
        textAlign: "right", 
        fontWeight: "bold",
        color: "#166534"
      }}
    >
      Each Mark Length Preview (Sum of Total Column):
    </td>
    <td style={{ 
      fontWeight: "bold", 
      color: "#166534",
      fontSize: "14px"
    }}>
      {formatNumber(
        filteredData.reduce((sum, row) => 
          sum + (parseFloat(row.totalLengthMtr) || 0), 0
        )
      )}
    </td>
    <td colSpan="6"></td>
  </tr>
)}

              {filteredData.length === 0 && !loading && (
                <tr className="fab-empty-row-camel">
                  <td colSpan="17">
                    <div className="fab-empty-state-llama">
                      <div className="fab-empty-text-alpaca">
                        Please select Drawing No and/or Mark No and click Search to view records.
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showAccessPopup && (
        <div className="fabri-node1">
          <div className="fabri-node2">
            <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
            <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
              Your role is <b>{userRole.toUpperCase()}</b>.<br />
              You don’t have permission to submit fabrication entries.
            </p>
            <button onClick={() => setShowAccessPopup(false)} className="fabri-node2">
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MeterFabrication;


























