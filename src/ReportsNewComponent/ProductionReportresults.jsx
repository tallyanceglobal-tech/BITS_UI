import { useState, useEffect, useRef, useCallback } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { ArrowLeft } from "lucide-react";
import "../ReportsNewComponent/reportresultsproduction.css";
import { IoMdArrowDropdown } from "react-icons/io";
import ReportTemplateFabrication from "../ReportsNewComponent/ReportTemplateFabrication";
import ReportTemplateErection from "../ReportsNewComponent/ReportTemplateErection";
import ReportTemplateAlignment from "../ReportsNewComponent/ReportTemplateAlignment";
import ReportTemplatePreFabricatedErection from "../ReportsNewComponent/reporttemplateprefabricatederection";
import ReportTemplatePreFabricatedDrawingEntryErection from "../ReportsNewComponent/ReportTemplatePreFabricatedDrawingEntryErection";
import ReportTemplatePreFabricatedDrawingEntryAlignment from "../ReportsNewComponent/ReportTemplatePreFabricatedDrawingEntryAlignment";
import ReportTemplatePainting from "../ReportsNewComponent/ReportTemplatePainting";
import ReportTemplateMeterOriginal from "../ReportsNewComponent/ReportTemplateMeter";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_NATURAL_ONE = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ReportProductionResult = ({ onBack }) => {
  const [formData, setFormData] = useState({
    clientName: "",
    workOrder: "",
    department: "",
    serviceDescription: "",
    raNo: "",
  });

  const [orderId, setOrderId] = useState(null);
  const [dataModule, setDataModule] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showFabricationReport, setShowFabricationReport] = useState(false);
  const [showErectionReport, setShowErectionReport] = useState(false);
  const [showAlignmentReport, setShowAlignmentReport] = useState(false);
  const [showPreFabricatedErectionReport, setShowPreFabricatedErectionReport] = useState(false);
  const [showPreFabricatedDrawingEntryErectionReport, setShowPreFabricatedDrawingEntryErectionReport] = useState(false);
  const [showPreFabricatedDrawingEntryAlignmentReport, setShowPreFabricatedDrawingEntryAlignmentReport] = useState(false);
  const [showPaintingReport, setShowPaintingReport] = useState(false);
  const [showMeterReport, setShowMeterReport] = useState(false);
  const [reportParams, setReportParams] = useState(null);
  const [selectedRaIsFromPrefabricatedDrawing, setSelectedRaIsFromPrefabricatedDrawing] = useState(false);
  const [selectedRaIsFromPrefabricatedAlignment, setSelectedRaIsFromPrefabricatedAlignment] = useState(false);
  const [clientNames, setClientNames] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [workOrdersRaw, setWorkOrdersRaw] = useState([]);
  const [serviceDescriptions, setServiceDescriptions] = useState([]);
  const [allWorkOrderRaOptions, setAllWorkOrderRaOptions] = useState([]);
  const [raOptions, setRaOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [serviceLineLookup, setServiceLineLookup] = useState({});
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [customerSearch, setCustomerSearch] = useState("");
  const [serviceDescSearch, setServiceDescSearch] = useState("");
  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [raSearch, setRaSearch] = useState("");
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);
  const [dropdownFocusIndex, setDropdownFocusIndex] = useState(-1);
  const [openDropdownField, setOpenDropdownField] = useState(null);

  const clientDropdownRef = useRef(null);
  const searchBtnRef = useRef(null);

  const allRequiredFilled =
    !!formData.clientName &&
    !!formData.workOrder &&
    !!formData.serviceDescription &&
    !!formData.raNo;

  const noDropdownOpen = !showCustomerDropdown && !openDropdownField;

  useEffect(() => {
    const handleGlobalKey = (e) => {
      if ((e.key === "Enter" || e.key === " ") && allRequiredFilled && noDropdownOpen && !isLoading) {
        e.preventDefault();
        handleSearch();
      }
    };
    document.addEventListener("keydown", handleGlobalKey);
    return () => document.removeEventListener("keydown", handleGlobalKey);
  }, [allRequiredFilled, noDropdownOpen, isLoading, formData, dataModule, serviceLineLookup, orderId, selectedRaIsFromPrefabricatedDrawing, selectedRaIsFromPrefabricatedAlignment]);

  const loadPostFabricatedRaNumbers = async (orderId) => {
    if (!orderId) return [];
    try {
      const response = await api.get(`${API_NATURAL_ONE}/getDistinctRaNumbersFromPostFabricatedModule/details`);
      if (!response) throw new Error("Failed to search post-fabricated RA numbers");
      const data = response.data;
      const filtered = Array.isArray(data)
        ? data
            .filter((ra) => ra && ra.trim() !== "")
            .map((ra) => ({ value: ra.trim(), label: ra.trim(), type: "prefabricatederection" }))
        : [];
      return filtered;
    } catch (err) {
      console.error("Error loading post-fabricated RA numbers:", err);
      return [];
    }
  };

  const SearchableDropdown = ({ field, label, options, disabled = false, searchTerm, onSearchChange, placeholder }) => {
    const dropdownRef = useRef(null);
    const inputRef = useRef(null);
    const optionRefs = useRef([]);
    const isOpen = openDropdownField === field && !disabled;
    const [localFocusIndex, setLocalFocusIndex] = useState(-1);

    const filteredOptions = !searchTerm
      ? options
      : options.filter((option) => option.label.toLowerCase().includes(searchTerm.toLowerCase()));

    const selected = options.find((option) => option.value === formData[field]);

    useEffect(() => {
      if (!isOpen) {
        setLocalFocusIndex(-1);
        return;
      }
      if (inputRef.current) inputRef.current.focus();
      const handleOutsideClick = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
          setOpenDropdownField(null);
          onSearchChange("");
          setLocalFocusIndex(-1);
        }
      };
      document.addEventListener("mousedown", handleOutsideClick);
      return () => document.removeEventListener("mousedown", handleOutsideClick);
    }, [isOpen]);

    useEffect(() => {
      if (localFocusIndex >= 0 && optionRefs.current[localFocusIndex]) {
        optionRefs.current[localFocusIndex].scrollIntoView({ block: "nearest" });
      }
    }, [localFocusIndex]);

    const handleSelect = (value) => {
      setOpenDropdownField(null);
      onSearchChange("");
      setLocalFocusIndex(-1);
      handleInputChange(field, value);
    };

    const handleToggle = () => {
      if (disabled) return;
      if (openDropdownField === field) {
        setOpenDropdownField(null);
        onSearchChange("");
        setLocalFocusIndex(-1);
      } else {
        setOpenDropdownField(field);
        onSearchChange("");
        setLocalFocusIndex(-1);
      }
    };

    const handleKeyDown = (e) => {
      if (!isOpen) {
        if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!disabled) setOpenDropdownField(field);
        }
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setLocalFocusIndex((prev) => Math.min(prev + 1, filteredOptions.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setLocalFocusIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (localFocusIndex >= 0 && filteredOptions[localFocusIndex]) {
          handleSelect(filteredOptions[localFocusIndex].value);
        }
      } else if (e.key === "Escape" || e.key === "Tab") {
        e.preventDefault();
        setOpenDropdownField(null);
        onSearchChange("");
        setLocalFocusIndex(-1);
      }
    };

    return (
      <div className="rpr-field" ref={dropdownRef}>
        <label className="rpr-label">{label}</label>
        <div
          className={`rpr-trigger${disabled ? " rpr-disabled" : ""}${selected ? " rpr-has-value" : ""}${isOpen ? " rpr-open" : ""}`}
          onClick={handleToggle}
          onKeyDown={handleKeyDown}
          tabIndex={disabled ? -1 : 0}
        >
          <span className="rpr-trigger-text">
            {selected ? selected.label : <span className="rpr-placeholder">{placeholder || `Select ${label.toLowerCase()}`}</span>}
          </span>
          <svg className={`rpr-chevron${isOpen ? " open" : ""}`} width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        {isOpen && (
          <div className="rpr-menu" onMouseDown={(e) => e.stopPropagation()}>
            <div className="rpr-menu-search">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="rpr-search-icon">
                <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.3" />
                <path d="M7.5 7.5L10 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                placeholder={`Search ${label.toLowerCase()}...`}
                value={searchTerm}
                onChange={(e) => { onSearchChange(e.target.value); setLocalFocusIndex(-1); }}
                className="rpr-menu-input"
                onMouseDown={(e) => e.stopPropagation()}
                onKeyDown={handleKeyDown}
              />
            </div>
            <div className="rpr-menu-options">
              {filteredOptions.length === 0 && (
                <div className="rpr-option rpr-no-result">No results found</div>
              )}
              {filteredOptions.map((option, idx) => (
                <div
                  key={option.value}
                  ref={(el) => (optionRefs.current[idx] = el)}
                  className={`rpr-option${formData[field] === option.value ? " rpr-selected" : ""}${localFocusIndex === idx ? " rpr-focused" : ""}`}
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={() => handleSelect(option.value)}
                >
                  {option.label}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  useEffect(() => {
    const fetchClientNames = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(`${API_NATURAL_ONE}/getAllPlantLocations/details`);
        if (!response) throw new Error(response.statusText);
        const data = response.data;
        const formattedClients = Array.isArray(data)
          ? data
              .filter((location) => location && location.trim() !== "")
              .map((location) => ({ value: location.trim(), label: location.trim() }))
          : [];
        setClientNames(formattedClients);
        setFilteredCustomers(formattedClients);
      } catch (error) {
        console.error("Error fetching client names:", error);
        toast.error("Unable to load client names. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchClientNames();
  }, []);

  useEffect(() => {
    if (!customerSearch) {
      setFilteredCustomers(clientNames);
      return;
    }
    const filtered = clientNames.filter((customer) =>
      customer.label.toLowerCase().includes(customerSearch.toLowerCase())
    );
    setFilteredCustomers(filtered);
  }, [customerSearch, clientNames]);

  useEffect(() => {
    const handleKeyNavigation = (event) => {
      if (!showCustomerDropdown || filteredCustomers.length === 0) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setDropdownFocusIndex((prev) => Math.min(prev + 1, filteredCustomers.length - 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setDropdownFocusIndex((prev) => Math.max(prev - 1, 0));
      } else if (event.key === "Enter" && dropdownFocusIndex >= 0) {
        event.preventDefault();
        handleCustomerSelect(filteredCustomers[dropdownFocusIndex]);
      } else if (event.key === "Escape") {
        setShowCustomerDropdown(false);
        setCustomerSearch("");
        setDropdownFocusIndex(-1);
      }
    };
    document.addEventListener("keydown", handleKeyNavigation);
    return () => document.removeEventListener("keydown", handleKeyNavigation);
  }, [showCustomerDropdown, filteredCustomers, dropdownFocusIndex]);

  useEffect(() => {
    if (!showCustomerDropdown) return;
    const handleOutsideClick = (event) => {
      if (clientDropdownRef.current && !clientDropdownRef.current.contains(event.target)) {
        setShowCustomerDropdown(false);
        setCustomerSearch("");
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [showCustomerDropdown]);

  const handleCustomerSelect = (customer) => {
    setDropdownFocusIndex(-1);
    setShowCustomerDropdown(false);
    setCustomerSearch("");
    handleInputChange("clientName", customer.label);
  };

  useEffect(() => {
    const loadWorkOrdersForClient = async () => {
      if (!formData.clientName) {
        setWorkOrders([]);
        setWorkOrdersRaw([]);
        setDepartmentOptions([]);
        return;
      }
      try {
        setIsLoading(true);
        const response = await api.get(
          `${API_NATURAL_ONE}/searchBitsHeadersByPlantLocation/details?plantLocation=${encodeURIComponent(formData.clientName)}`
        );
        if (!response) throw new Error(response.statusText);
        const data = response.data;
        const normalized = Array.isArray(data)
          ? data
              .filter((header) => header.workOrder && header.workOrder.trim() !== "")
              .map((header) => ({
                orderId: header.orderId,
                department: header.department || "",
                workOrder: header.workOrder.trim(),
              }))
          : [];
        const uniqueMap = new Map();
        normalized.forEach((item) => {
          if (!uniqueMap.has(item.workOrder)) uniqueMap.set(item.workOrder, item);
        });
        const uniqueWorkOrders = Array.from(uniqueMap.values()).map((item) => ({
          value: item.workOrder,
          label: item.workOrder,
          orderId: item.orderId,
          department: item.department,
        }));
        setWorkOrders(uniqueWorkOrders);
        setWorkOrdersRaw(uniqueMap.size > 0 ? Array.from(uniqueMap.values()) : []);
        if (uniqueWorkOrders.length === 1) {
          handleInputChange("workOrder", uniqueWorkOrders[0].value);
          toast.info(`Work order "${uniqueWorkOrders[0].value}" selected automatically.`);
        }
      } catch (error) {
        console.error("Error fetching work orders:", error);
        toast.error("Unable to load work orders for the selected client.");
        setWorkOrders([]);
        setWorkOrdersRaw([]);
      } finally {
        setIsLoading(false);
      }
    };
    loadWorkOrdersForClient();
  }, [formData.clientName]);

  const loadServiceDescriptions = async (targetOrderId) => {
    if (!targetOrderId) {
      setServiceDescriptions([]);
      setServiceLineLookup({});
      setFormData((prev) => ({ ...prev, serviceDescription: "" }));
      setDataModule("");
      return;
    }
    try {
      const response = await api.get(
        `${API_NATURAL_ONE}/getBitsLinesByOrderId/details?orderId=${targetOrderId}`
      );
      if (!response) throw new Error(response.statusText);
      const data = response.data;
      const lookup = {};
      const uniqueSet = new Set();
      if (Array.isArray(data)) {
        data.forEach((line) => {
          const serviceDesc = line.serviceDesc ? line.serviceDesc.trim() : "";
          if (serviceDesc) {
            if (!lookup[serviceDesc]) lookup[serviceDesc] = line;
            uniqueSet.add(serviceDesc);
          }
        });
      }
      const options = Array.from(uniqueSet).map((value) => ({ value, label: value }));
      setServiceLineLookup(lookup);
      setServiceDescriptions(options);
      setServiceDescSearch("");
      const existingSelection =
        formData.serviceDescription && lookup[formData.serviceDescription]
          ? formData.serviceDescription
          : "";
      setFormData((prev) => ({ ...prev, serviceDescription: existingSelection }));
      const resolvedModule = existingSelection ? lookup[existingSelection]?.dataModule || "" : "";
      setDataModule(resolvedModule);
    } catch (error) {
      console.error("Error fetching service descriptions:", error);
      setServiceDescriptions([]);
      setServiceLineLookup({});
      toast.error("Unable to load service descriptions for the selected work order.");
    }
  };

  const fetchGroupedData = async (module, workOrder) => {
    let url;
    switch (module.toLowerCase()) {
      case "fabrication":
        url = `/getFabricationGroupedByServiceDesc/details?workOrder=${encodeURIComponent(workOrder)}`;
        break;
      case "erection":
        url = `/erection-production/getErectionGroupedByServiceDesc/details?workOrder=${encodeURIComponent(workOrder)}`;
        break;
      case "alignment":
        url = `/alignment-production/getAlignmentGroupedByServiceDesc/details?workOrder=${encodeURIComponent(workOrder)}`;
        break;
      case "painting":
        url = `/painting-production/getPaintingGroupedByServiceDesc/details?workOrder=${encodeURIComponent(workOrder)}`;
        break;
      case "prefabricatederection":
        url = `/getPostFabricatedModuleGroupedByServiceDesc/details?workOrder=${encodeURIComponent(workOrder)}`;
        break;
      default:
        return [];
    }
    try {
      const response = await api.get(API_NATURAL_ONE + url);
      if (!response) throw new Error("Failed to search grouped data");
      const json = response.data;
      return json.data || [];
    } catch (error) {
      console.error(`Error fetching grouped data for ${module}:`, error);
      return [];
    }
  };

  // Every RA-number source below is fetched independently with its own try/catch.
  // Previously the fabrication, erection, alignment, pre-fabricated-drawing and
  // painting calls all shared ONE try block: any single one of them failing
  // (a 404/500/timeout on any of these five endpoints) threw and landed in the
  // outer catch, which reset setAllWorkOrderRaOptions([]) and setRaOptions([]) -
  // wiping out RA numbers that the OTHER sources had already fetched successfully.
  // That is why "RA No" kept coming up empty even when most sources were fine.
  const loadAllRaNumbersForWorkOrder = async (workOrderValue) => {
    if (!workOrderValue) {
      setAllWorkOrderRaOptions([]);
      setRaOptions([]);
      setFormData((prev) => ({ ...prev, raNo: "" }));
      return;
    }
    setIsLoading(true);

    let fabOptions = [];
    try {
      const fabResponse = await api.get(
        `${API_NATURAL_ONE}/getRaNumbersByWorkOrder/details?workOrder=${encodeURIComponent(workOrderValue)}`
      );
      const fabData = fabResponse.data;
      fabOptions = Array.isArray(fabData)
        ? fabData
            .filter((item) => item && item.trim() !== "")
            .map((item) => ({ value: item.trim(), label: item.trim(), type: "fabrication" }))
        : [];
    } catch (error) {
      console.error("Error fetching fabrication RA numbers:", error);
    }

    const headerInfo = workOrders.find((wo) => wo.value === workOrderValue);
    const currentOrderId = headerInfo?.orderId || orderId;

    let erectionOptions = [];
    if (currentOrderId) {
      try {
        const erectionResponse = await api.get(
          `${API_NATURAL_ONE}/erection-production/report/ra-nos/new?workOrders=${encodeURIComponent(workOrderValue)}`
        );
        const erectionData = erectionResponse.data;
        erectionOptions = Array.isArray(erectionData)
          ? erectionData
              .filter((item) => item && item.trim() !== "")
              .map((item) => ({ value: item.trim(), label: item.trim(), type: "erection" }))
          : [];
      } catch (error) {
        console.error("Error fetching erection RA numbers:", error);
      }
    }

    let alignmentOptions = [];
    if (currentOrderId) {
      try {
        const alignmentResponse = await api.get(
          `${API_NATURAL_ONE}/alignment-production/report/ra-nos?workOrders=${encodeURIComponent(workOrderValue)}`
        );
        const alignmentData = alignmentResponse.data;
        alignmentOptions = Array.isArray(alignmentData)
          ? alignmentData
              .filter((item) => item && item.trim() !== "")
              .map((item) => ({ value: item.trim(), label: item.trim(), type: "alignment" }))
          : [];
      } catch (error) {
        console.error("Error fetching alignment RA numbers:", error);
      }
    }

    const postFabricatedOptions = await loadPostFabricatedRaNumbers(currentOrderId);

    let prefabricatedDrawingOptions = [];
    try {
      const prefabDrawingResponse = await api.get(
        `${API_NATURAL_ONE}/erection-production/report/prefabricated/ra-nos?workOrders=${encodeURIComponent(workOrderValue)}`
      );
      const prefabDrawingData = prefabDrawingResponse.data;
      prefabricatedDrawingOptions = Array.isArray(prefabDrawingData)
        ? prefabDrawingData
            .filter((item) => item && item.trim() !== "")
            .map((item) => ({
              value: item.trim(),
              label: item.trim(),
              type: "erection",
              isPrefabricatedDrawing: true,
            }))
        : [];
    } catch (error) {
      console.error("Error fetching pre-fabricated drawing RA numbers:", error);
    }

    let prefabricatedAlignmentOptions = [];
    try {
      const prefabAlignResp = await api.get(
        `${API_NATURAL_ONE}/alignment-production/prefabricated/ra-nos?workOrders=${encodeURIComponent(workOrderValue)}`
      );
      if (prefabAlignResp) {
        const data = prefabAlignResp.data;
        prefabricatedAlignmentOptions = Array.isArray(data)
          ? data
              .filter((ra) => ra && ra.trim() !== "")
              .map((ra) => ({
                value: ra.trim(),
                label: ra.trim(),
                type: "alignment",
                isPrefabricatedAlignment: true,
              }))
          : [];
      }
    } catch (err) {
      console.warn("Prefabricated alignment RA search failed:", err);
    }

    let paintingOptions = [];
    try {
      const paintingResponse = await api.get(
        `${API_NATURAL_ONE}/painting-production/report/ra-nos?workOrders=${encodeURIComponent(workOrderValue)}`
      );
      const paintingData = paintingResponse.data;
      paintingOptions = Array.isArray(paintingData)
        ? paintingData
            .filter((item) => item && item.trim() !== "")
            .map((item) => ({ value: item.trim(), label: item.trim(), type: "painting" }))
        : [];
    } catch (error) {
      console.error("Error fetching painting RA numbers:", error);
    }

    const combinedOptions = [
      ...fabOptions,
      ...erectionOptions,
      ...alignmentOptions,
      ...postFabricatedOptions,
      ...prefabricatedDrawingOptions,
      ...prefabricatedAlignmentOptions,
      ...paintingOptions,
    ];

    if (combinedOptions.length === 0) {
      toast.warning("Unable to load RA numbers. Please try again.");
    }

    setAllWorkOrderRaOptions(combinedOptions);
    setRaSearch("");
    setFormData((prev) => ({ ...prev, raNo: "" }));
    setIsLoading(false);
  };

  useEffect(() => {
    if (!formData.serviceDescription || !dataModule || !formData.workOrder) return;

    const normalizedModule = dataModule.trim().toLowerCase();
    const selectedLine = serviceLineLookup[formData.serviceDescription];
    const targetLineId = selectedLine?.lineId;
    const uom = selectedLine?.uom?.toUpperCase().trim() || "";

    if (
      normalizedModule === "fabrication" &&
      ["MTR", "INM", "SQM", "CUM", "NOS", "EA"].includes(uom) &&
      targetLineId
    ) {
      const filtered = allWorkOrderRaOptions.filter((opt) => opt.type === "fabrication");
      setRaOptions(filtered);
      if (formData.raNo && !filtered.some((opt) => opt.value === formData.raNo)) {
        setFormData((prev) => ({ ...prev, raNo: "" }));
      }
    } else if (
      ["erection", "alignment", "painting", "prefabricatederection"].includes(normalizedModule) &&
      targetLineId
    ) {
      fetchGroupedData(normalizedModule, formData.workOrder)
        .then((groupedData) => {
          const filteredRas = groupedData
            .filter((item) => item.parent_line_id === targetLineId)
            .map((item) => item.ra_no)
            .filter((ra) => ra && ra.trim() !== "");
          const uniqueRas = [...new Set(filteredRas)];
          const newRaOptions = allWorkOrderRaOptions.filter(
            (opt) => opt.type === normalizedModule && uniqueRas.includes(opt.value)
          );
          setRaOptions(newRaOptions);
          if (formData.raNo && !newRaOptions.some((opt) => opt.value === formData.raNo)) {
            setFormData((prev) => ({ ...prev, raNo: "" }));
          }
        })
        .catch((error) => {
          console.error("Error filtering RA options:", error);
        });
    } else {
      const filteredRa = allWorkOrderRaOptions.filter((opt) => opt.type === normalizedModule);
      setRaOptions(filteredRa);
      if (formData.raNo && !filteredRa.some((opt) => opt.value === formData.raNo)) {
        setFormData((prev) => ({ ...prev, raNo: "" }));
      }
    }
  }, [formData.serviceDescription, dataModule, formData.workOrder, allWorkOrderRaOptions, serviceLineLookup]);

  const handleInputChange = (field, value) => {
    setShowFabricationReport(false);
    setShowErectionReport(false);
    setShowAlignmentReport(false);
    setShowPreFabricatedErectionReport(false);
    setShowPreFabricatedDrawingEntryErectionReport(false);
    setShowPreFabricatedDrawingEntryAlignmentReport(false);
    setShowPaintingReport(false);
    setShowMeterReport(false);
    setReportParams(null);

    if (field === "clientName") {
      setFormData({
        clientName: value,
        workOrder: "",
        department: "",
        serviceDescription: "",
        raNo: "",
      });
      setOrderId(null);
      setDataModule("");
      setServiceLineLookup({});
      setServiceDescriptions([]);
      setDepartmentOptions([]);
      setAllWorkOrderRaOptions([]);
      setRaOptions([]);
      return;
    }

    if (field === "workOrder") {
      const headerInfo = workOrders.find((item) => item.value === value);
      setFormData((prev) => ({
        ...prev,
        workOrder: value,
        department: headerInfo?.department || "",
        serviceDescription: "",
        raNo: "",
      }));
      setOrderId(headerInfo?.orderId || null);
      setDataModule("");
      setServiceLineLookup({});
      setServiceDescriptions([]);
      setRaOptions([]);
      if (headerInfo?.department) {
        setDepartmentOptions([{ value: headerInfo.department, label: headerInfo.department }]);
      } else {
        setDepartmentOptions([]);
      }
      loadServiceDescriptions(headerInfo?.orderId || null);
      loadAllRaNumbersForWorkOrder(value);
      return;
    }

    if (field === "serviceDescription") {
      if (value === formData.serviceDescription) return;
      setFormData((prev) => ({ ...prev, serviceDescription: value, raNo: "" }));
      const mappedLine = serviceLineLookup[value];
      const moduleValue = mappedLine?.dataModule || "";
      setDataModule(moduleValue);
      setRaOptions([]);
      return;
    }

    if (field === "raNo") {
      const selectedOption = allWorkOrderRaOptions.find((opt) => opt.value === value);
      setSelectedRaIsFromPrefabricatedDrawing(!!selectedOption?.isPrefabricatedDrawing);
      setSelectedRaIsFromPrefabricatedAlignment(!!selectedOption?.isPrefabricatedAlignment);
      setFormData((prev) => ({ ...prev, raNo: value }));
      return;
    }

    if (field === "department") {
      setFormData((prev) => ({ ...prev, department: value }));
      return;
    }
  };

  const handleSearch = () => {
    if (!formData.clientName) return toast.warning("Please select a Client Name.");
    if (!formData.workOrder) return toast.warning("Please select a Work Order.");
    if (!formData.department) return toast.warning("Department information is missing.");
    if (!formData.serviceDescription) return toast.warning("Please select a Service Description.");
    if (!formData.raNo) return toast.warning("Please select an RA No.");
    if (!dataModule) return toast.warning("Unable to determine data module.");

    setIsLoading(true);
    const normalizedModule = dataModule.trim().toLowerCase();
    const selectedLine = serviceLineLookup[formData.serviceDescription];
    const targetLineId = selectedLine?.lineId;
    const uom = selectedLine?.uom?.toUpperCase().trim() || "";

    const params = {
      clientName: formData.clientName,
      workOrder: formData.workOrder,
      department: formData.department,
      serviceDescription: formData.serviceDescription,
      raNo: formData.raNo,
      orderId,
      dataModule,
      lineId: targetLineId,
      uom,
      renderKey: `${formData.workOrder}-${formData.serviceDescription}-${Date.now()}`,
    };
    setReportParams(params);

    setShowFabricationReport(false);
    setShowErectionReport(false);
    setShowAlignmentReport(false);
    setShowPreFabricatedErectionReport(false);
    setShowPreFabricatedDrawingEntryErectionReport(false);
    setShowPreFabricatedDrawingEntryAlignmentReport(false);
    setShowPaintingReport(false);
    setShowMeterReport(false);

    if (normalizedModule === "erection" && selectedRaIsFromPrefabricatedDrawing) {
      setShowPreFabricatedDrawingEntryErectionReport(true);
      toast.success("Pre-Fabricated Drawing Entry Erection Report loaded.");
    } else if (normalizedModule === "prefabricatederection") {
      setShowPreFabricatedErectionReport(true);
      toast.success("Pre-Fabricated Erection report loaded.");
    } else if (normalizedModule === "erection") {
      setShowErectionReport(true);
      toast.success("Erection report loaded.");
    } else if (normalizedModule === "fabrication") {
      if (["MTR", "INM", "SQM", "CUM", "NOS", "EA"].includes(uom)) {
        setShowMeterReport(true);
        toast.success("Meter report loaded.");
      } else {
        setShowFabricationReport(true);
        toast.success("Fabrication report loaded.");
      }
    } else if (normalizedModule === "alignment" && selectedRaIsFromPrefabricatedAlignment) {
      setShowPreFabricatedDrawingEntryAlignmentReport(true);
      toast.success("Pre-Fabricated Alignment Report loaded.");
    } else if (normalizedModule === "alignment") {
      setShowAlignmentReport(true);
      toast.success("Alignment report loaded.");
    } else if (normalizedModule === "painting") {
      setShowPaintingReport(true);
      toast.success("Painting report loaded.");
    } else {
      toast.info(`Service belongs to "${dataModule}" module.`);
    }

    setIsLoading(false);
  };

  const handleClear = () => {
    setFormData({
      clientName: "",
      workOrder: "",
      department: "",
      serviceDescription: "",
      raNo: "",
    });
    setOrderId(null);
    setDataModule("");
    setWorkOrders([]);
    setWorkOrdersRaw([]);
    setServiceDescriptions([]);
    setAllWorkOrderRaOptions([]);
    setRaOptions([]);
    setDepartmentOptions([]);
    setServiceLineLookup({});
    setCustomerSearch("");
    setServiceDescSearch("");
    setWorkOrderSearch("");
    setRaSearch("");
    setShowCustomerDropdown(false);
    setOpenDropdownField(null);
    setShowFabricationReport(false);
    setShowErectionReport(false);
    setShowAlignmentReport(false);
    setShowPreFabricatedErectionReport(false);
    setShowPreFabricatedDrawingEntryErectionReport(false);
    setShowPreFabricatedDrawingEntryAlignmentReport(false);
    setReportParams(null);
    setSelectedRaIsFromPrefabricatedDrawing(false);
    setSelectedRaIsFromPrefabricatedAlignment(false);
    setShowPaintingReport(false);
    setShowMeterReport(false);
  };

  const anyReportVisible =
    showFabricationReport ||
    showErectionReport ||
    showAlignmentReport ||
    showPreFabricatedErectionReport ||
    showPreFabricatedDrawingEntryErectionReport ||
    showPreFabricatedDrawingEntryAlignmentReport ||
    showPaintingReport ||
    showMeterReport;

  const steps = [
    { num: 1, done: !!formData.clientName, label: "Client Name" },
    { num: 2, done: !!formData.workOrder, label: "Work Order" },
    { num: 3, done: !!formData.serviceDescription, label: "Service Description" },
    { num: 4, done: !!formData.raNo, label: "RA No" },
  ];

  return (
    <div className="rpr-root">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />

      <div className="rpr-header">
        <div className="rpr-header-left">
          <div className="rpr-header-icon">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
          </div>
          <div>
            <h2 className="rpr-title">Billing Measurement Reports</h2>
            <span className="rpr-subtitle">Report Generation System</span>
          </div>
        </div>
        <button className="rpr-back-btn" onClick={onBack}>
          <ArrowLeft size={13} />
          Back to Reports
        </button>
      </div>

      {isLoading && (
        <div className="rpr-loading-bar">
          <div className="rpr-loading-fill" />
        </div>
      )}

      <div className="rpr-panel">
        <div className="rpr-fields-row">
          <div className="rpr-field" ref={clientDropdownRef}>
            <label className="rpr-label">Client Name</label>
            <div
              className={`rpr-trigger${formData.clientName ? " rpr-has-value" : ""}${showCustomerDropdown ? " rpr-open" : ""}`}
              onClick={() => setShowCustomerDropdown((prev) => !prev)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setShowCustomerDropdown(true);
                }
                if (e.key === "Escape") {
                  setShowCustomerDropdown(false);
                  setCustomerSearch("");
                }
              }}
            >
              <span className="rpr-trigger-text">
                {formData.clientName ? formData.clientName : <span className="rpr-placeholder">Select client</span>}
              </span>
              <svg className={`rpr-chevron${showCustomerDropdown ? " open" : ""}`} width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            {showCustomerDropdown && (
              <div className="rpr-menu">
                <div className="rpr-menu-search">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="rpr-search-icon">
                    <circle cx="5" cy="5" r="3.5" stroke="currentColor" strokeWidth="1.3" />
                    <path d="M7.5 7.5L10 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Search client..."
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                    className="rpr-menu-input"
                    autoFocus
                  />
                </div>
                <div className="rpr-menu-options">
                  {filteredCustomers.length === 0 && (
                    <div className="rpr-option rpr-no-result">No clients found</div>
                  )}
                  {filteredCustomers.map((customer, index) => (
                    <div
                      key={customer.value}
                      className={`rpr-option${dropdownFocusIndex === index ? " rpr-focused" : ""}${formData.clientName === customer.value ? " rpr-selected" : ""}`}
                      onClick={() => handleCustomerSelect(customer)}
                    >
                      {customer.label}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <SearchableDropdown
            field="workOrder"
            label="Work Order"
            options={workOrders}
            searchTerm={workOrderSearch}
            onSearchChange={setWorkOrderSearch}
            placeholder="Select work order"
          />

          <SearchableDropdown
            field="serviceDescription"
            label="Service Description"
            options={serviceDescriptions}
            searchTerm={serviceDescSearch}
            onSearchChange={setServiceDescSearch}
            placeholder="Select service"
          />

          <SearchableDropdown
            field="raNo"
            label="RA No"
            options={raOptions}
            searchTerm={raSearch}
            onSearchChange={setRaSearch}
            placeholder={raOptions.length === 0 ? "Not available" : "Select RA No"}
            disabled={raOptions.length === 0}
          />
        </div>

        <div className="rpr-bottom-row">
          <div className="rpr-steps">
            {steps.map((step) => (
              <div key={step.num} className={`rpr-step${step.done ? " rpr-step-done" : ""}`}>
                <span className="rpr-step-num">
                  {step.done ? (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 5L4.5 7.5L8 3" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : step.num}
                </span>
                <span className="rpr-step-label">{step.label}</span>
              </div>
            ))}
          </div>

          <div className="rpr-actions">
            {allRequiredFilled && (
              <span className="rpr-keyboard-hint">
                <kbd>Enter</kbd> or <kbd>Space</kbd> to search
              </span>
            )}
            <button
              className="rpr-btn-clear"
              onClick={handleClear}
              disabled={isLoading}
            >
              Clear
            </button>
            <button
              ref={searchBtnRef}
              className="rpr-btn-search"
              onClick={handleSearch}
              disabled={!allRequiredFilled || isLoading}
            >
              {isLoading ? (
                <><span className="rpr-spinner" /> Loading...</>
              ) : (
                <>
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M8.5 8.5L11 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Search
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {!anyReportVisible && (
        <div className="rpr-instructions">
          <div className="rpr-instr-header">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.3" />
              <path d="M7 6v4M7 4.5v.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            How to use
          </div>
          <div className="rpr-instr-list">
            <div className="rpr-instr-item">
              <span className="rpr-instr-num">1</span>
              <span>Select a <strong>Client Name</strong> to load related work orders.</span>
            </div>
            <div className="rpr-instr-item">
              <span className="rpr-instr-num">2</span>
              <span>Choose a <strong>Work Order</strong> — Service Description and RA No will populate automatically.</span>
            </div>
            <div className="rpr-instr-item">
              <span className="rpr-instr-num">3</span>
              <span>Select <strong>Service Description</strong> and <strong>RA No</strong>, then press <strong>Search</strong> or hit <kbd className="rpr-kbd">Enter</kbd>.</span>
            </div>
          </div>
        </div>
      )}

      {showFabricationReport && reportParams && (
        <ReportTemplateFabrication key={reportParams.renderKey} {...reportParams} />
      )}
      {showErectionReport && reportParams && (
        <ReportTemplateErection key={reportParams.renderKey} {...reportParams} />
      )}
      {showAlignmentReport && reportParams && (
        <ReportTemplateAlignment key={reportParams.renderKey} {...reportParams} />
      )}
      {showPreFabricatedErectionReport && reportParams && (
        <ReportTemplatePreFabricatedErection key={reportParams.renderKey} {...reportParams} onBack={handleClear} />
      )}
      {showPreFabricatedDrawingEntryErectionReport && reportParams && (
        <ReportTemplatePreFabricatedDrawingEntryErection key={reportParams.renderKey} {...reportParams} onBack={handleClear} />
      )}
      {showPreFabricatedDrawingEntryAlignmentReport && reportParams && (
        <ReportTemplatePreFabricatedDrawingEntryAlignment key={reportParams.renderKey} {...reportParams} onBack={handleClear} />
      )}
      {showPaintingReport && reportParams && (
        <ReportTemplatePainting key={reportParams.renderKey} {...reportParams} onBack={handleClear} />
      )}
      {showMeterReport && reportParams && (
        <ReportTemplateMeterOriginal key={reportParams.renderKey} {...reportParams} onBack={handleClear} />
      )}
    </div>
  );
};

export default ReportProductionResult;
