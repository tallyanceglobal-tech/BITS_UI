import { useState, useEffect, useRef } from "react";
import FabricationDatabasesearch from "../FabricationNewComponent/FabricationDatabasesearch";
import ErectionDatabasesearch from "../ErectionNewComponent/ErectionDatabasesearch";
import AlignmentDatabasesearch from "../AlignmentNewComponent/AlignmentDatabasesearch";
import PaintingDatabasesearch from "../PaintingComponent/Painting";
import MeterFabrication from "../FabricationNewComponent/MtrFabricationDatabaseSearch";
import WorkOrderOutFabrication from "../FabricationNewComponent/WorkOrderOutFabrication";
import PreFabricatedErection from "../PreFabricatedComponent/Prefabricationerection";
import "../Fabrication Design/FabWrapper.css";
import { FabInstructions } from "../FabricationNewComponent/fabinstructions";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const FabWrapper = ({ onBackToProduction }) => {
  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`;

  const [loading, setLoading] = useState(false);
  const [clientOptions, setClientOptions] = useState([]);
  const [workOrders, setWorkOrders] = useState([]);
  const [workOrdersData, setWorkOrdersData] = useState([]);
  const [serviceDescriptions, setServiceDescriptions] = useState([]);
  const [uomOptions, setUomOptions] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [activeSearchComponent, setActiveSearchComponent] = useState(null);
  const [mtrClientOptions, setMtrClientOptions] = useState([]);
  const [mtrWorkOrders, setMtrWorkOrders] = useState([]);
  const [mtrServiceDescriptions, setMtrServiceDescriptions] = useState([]);
  const [mtrUomOptions, setMtrUomOptions] = useState([]);
  const [selectedDataSource, setSelectedDataSource] = useState("bits");
  const [selectedClientName, setSelectedClientName] = useState("");
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("");
  const [selectedServiceDescription, setSelectedServiceDescription] = useState("");
  const [selectedUOM, setSelectedUOM] = useState("");
  const [selectedDataModule, setSelectedDataModule] = useState("");
  const [workOrderOutClientOptions, setWorkOrderOutClientOptions] = useState([]);
  const [workOrderOutWorkOrders, setWorkOrderOutWorkOrders] = useState([]);
  const [workOrderOutServiceDescriptions, setWorkOrderOutServiceDescriptions] = useState([]);
  const [workOrderOutUomOptions, setWorkOrderOutUomOptions] = useState([]);
  const [workOrderOutDataModuleOptions, setWorkOrderOutDataModuleOptions] = useState([]);
  const [workOrderOutSubAgencyNames, setWorkOrderOutSubAgencyNames] = useState([]);
  const [selectedSubAgencyName, setSelectedSubAgencyName] = useState("");
  const [showSubAgencyDropdown, setShowSubAgencyDropdown] = useState(false);
  const [selectedPoLineId, setSelectedPoLineId] = useState(null);

  const clientNameRef = useRef(null);
  const workOrderRef = useRef(null);
  const serviceDescriptionRef = useRef(null);
  const uomRef = useRef(null);
  const subAgencyRef = useRef(null);
  const searchButtonRef = useRef(null);

  useEffect(() => {
    fetchClientNames();
    fetchMtrClientNames();
    fetchWorkOrderOutClientNames();
  }, []);

  useEffect(() => {
    if (selectedClientName) {
      fetchAllWorkOrdersForClient(selectedClientName);
    } else {
      setWorkOrders([]);
      setWorkOrdersData([]);
      setMtrWorkOrders([]);
      setWorkOrderOutWorkOrders([]);
      setSelectedWorkOrder("");
      setServiceDescriptions([]);
      setMtrServiceDescriptions([]);
      setWorkOrderOutServiceDescriptions([]);
      setSelectedServiceDescription("");
      setUomOptions([]);
      setMtrUomOptions([]);
      setWorkOrderOutUomOptions([]);
      setSelectedUOM("");
      setSelectedDataModule("");
      setSelectedSubAgencyName("");
      setShowSubAgencyDropdown(false);
    }
  }, [selectedClientName, clientOptions, mtrClientOptions, workOrderOutClientOptions]);

  useEffect(() => {
    if (selectedWorkOrder) {
      fetchAllServiceDescriptionsForWorkOrder(selectedWorkOrder);
    } else {
      setServiceDescriptions([]);
      setMtrServiceDescriptions([]);
      setWorkOrderOutServiceDescriptions([]);
      setSelectedServiceDescription("");
      setUomOptions([]);
      setMtrUomOptions([]);
      setWorkOrderOutUomOptions([]);
      setSelectedUOM("");
      setSelectedDataModule("");
      setSelectedSubAgencyName("");
      setShowSubAgencyDropdown(false);
    }
  }, [selectedWorkOrder]);

  useEffect(() => {
    if (selectedServiceDescription) {
      updateAllUOMAndDataModule(selectedServiceDescription);
    } else {
      setSelectedUOM("");
      setSelectedDataModule("");
      setUomOptions([]);
      setMtrUomOptions([]);
      setWorkOrderOutUomOptions([]);
      setSelectedSubAgencyName("");
      setShowSubAgencyDropdown(false);
    }
  }, [selectedServiceDescription]);

  useEffect(() => {
    if (selectedDataModule && selectedDataModule.toLowerCase() === "work order out") {
      setShowSubAgencyDropdown(true);
      fetchWorkOrderOutSubAgencyNames(selectedWorkOrder);
    } else {
      setShowSubAgencyDropdown(false);
      setSelectedSubAgencyName("");
    }
  }, [selectedDataModule, selectedWorkOrder]);

  const fetchAllWorkOrdersForClient = async (clientName) => {
    try {
      setLoading(true);
      let allWorkOrders = [];
      let allWorkOrdersData = [];
      let foundInBits = false;
      let foundInMtr = false;
      let foundInWorkOrderOut = false;

      const isBitsClient = clientOptions.some((option) => option.value === clientName);
      if (isBitsClient) {
        try {
          const response = await api.get(
            `${API_BASE_URL}/searchBitsHeadersByPlantLocation/details?plantLocation=${encodeURIComponent(clientName)}`
          );
          const data = response.data;
          if (Array.isArray(data) && data.length > 0) {
            setWorkOrdersData(data);
            const workOrderList = data.map((header) => header.workOrder).filter((wo) => wo && wo.trim() !== "");
            const uniqueWorkOrders = [...new Set(workOrderList)];
            allWorkOrders = [...allWorkOrders, ...uniqueWorkOrders];
            allWorkOrdersData = [...allWorkOrdersData, ...data];
            foundInBits = true;
          }
        } catch (error) {
          console.error("Error fetching BITS work orders:", error);
        }
      }

      const isMtrClient = mtrClientOptions.some((option) => option.value === clientName);
      if (isMtrClient) {
        try {
          const response = await api.get(
            `${API_BASE_URL}/getDistinctWorkOrdersByClientFromMeterModule/details?clientName=${encodeURIComponent(clientName)}`
          );
          const data = response.data;
          if (Array.isArray(data) && data.length > 0) {
            setMtrWorkOrders(data);
            allWorkOrders = [...allWorkOrders, ...data];
            foundInMtr = true;
          }
        } catch (error) {
          console.error("Error fetching MTR work orders:", error);
        }
      }

      const isWorkOrderOutClient = workOrderOutClientOptions.some((option) => option.value === clientName);
      if (isWorkOrderOutClient) {
        try {
          const response = await api.get(
            `${API_BASE_URL}/getDistinctReferenceWorkOrdersByClientFromWorkOrderOut/details?clientName=${encodeURIComponent(clientName)}`
          );
          const data = response.data;
          if (Array.isArray(data) && data.length > 0) {
            setWorkOrderOutWorkOrders(data);
            allWorkOrders = [...allWorkOrders, ...data];
            foundInWorkOrderOut = true;
          }
        } catch (error) {
          console.error("Error fetching Work Order Out work orders:", error);
        }
      }

      const uniqueAllWorkOrders = [...new Set(allWorkOrders)].sort();
      setWorkOrders(uniqueAllWorkOrders);

      if (foundInWorkOrderOut) {
        setSelectedDataSource("work_order_out");
      } else if (foundInMtr && !foundInBits) {
        setSelectedDataSource("mtr");
      } else {
        setSelectedDataSource("bits");
      }
    } catch (error) {
      console.error("Error fetching work orders:", error);
      setWorkOrders([]);
      setWorkOrdersData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllServiceDescriptionsForWorkOrder = async (workOrder) => {
    try {
      setLoading(true);
      let allServiceDescriptions = [];

      if (workOrdersData.some((wo) => wo.workOrder === workOrder)) {
        try {
          const orderId = getOrderIdFromWorkOrder(workOrder);
          if (orderId) {
            const linesResponse = await api.get(`${API_BASE_URL}/getBitsLinesByOrderId/details?orderId=${orderId}`);
            const linesData = await linesResponse.data;
            if (Array.isArray(linesData) && linesData.length > 0) {
              const serviceDescs = linesData
                .map((line) => line.serviceDesc)
                .filter((desc) => desc && desc.trim() !== "");
              const uniqueServiceDescs = [...new Set(serviceDescs)];
              allServiceDescriptions = [...allServiceDescriptions, ...uniqueServiceDescs];
            }
          }
        } catch (error) {
          console.error("Error fetching BITS service descriptions:", error);
        }
      }

      if (mtrWorkOrders.includes(workOrder)) {
        try {
          const response = await api.get(
            `${API_BASE_URL}/getDistinctServiceDescriptionsByWorkOrderFromMeterModule/details?workOrder=${encodeURIComponent(workOrder)}`
          );
          const data = await response.data;
          if (Array.isArray(data) && data.length > 0) {
            setMtrServiceDescriptions(data);
            allServiceDescriptions = [...allServiceDescriptions, ...data];
          }
        } catch (error) {
          console.error("Error fetching MTR service descriptions:", error);
        }
      }

      if (workOrderOutWorkOrders.includes(workOrder)) {
        try {
          const response = await api.get(
            `${API_BASE_URL}/getDistinctServiceDescriptionsByReferenceWorkOrderFromWorkOrderOut/details?referenceWorkOrder=${encodeURIComponent(workOrder)}`
          );
          const data = await response.data;
          if (Array.isArray(data) && data.length > 0) {
            setWorkOrderOutServiceDescriptions(data);
            allServiceDescriptions = [...allServiceDescriptions, ...data];
          }
        } catch (error) {
          console.error("Error fetching Work Order Out service descriptions:", error);
        }
      }

      const uniqueAllServiceDescriptions = [...new Set(allServiceDescriptions)].sort();
      setServiceDescriptions(uniqueAllServiceDescriptions);
    } catch (error) {
      console.error("Error fetching service descriptions:", error);
      setServiceDescriptions([]);
    } finally {
      setLoading(false);
    }
  };

  const updateAllUOMAndDataModule = async (serviceDesc) => {
    try {
      let allUomOptions = [];
      let selectedUomValue = "";
      let selectedDataModuleValue = "";

      if (
        serviceDescriptions.includes(serviceDesc) &&
        workOrdersData.some((wo) => wo.workOrder === selectedWorkOrder)
      ) {
        try {
          const orderId = getOrderIdFromWorkOrder(selectedWorkOrder);
          if (orderId) {
            const linesResponse = await api.get(`${API_BASE_URL}/getBitsLinesByOrderId/details?orderId=${orderId}`);
            const linesData = await linesResponse.data;
            const serviceLine = linesData.find((line) => line.serviceDesc === serviceDesc);
            if (serviceLine) {
              const uom = serviceLine.uom;
              allUomOptions.push(uom);
              if (!selectedUomValue) selectedUomValue = uom;

              let dm = serviceLine.dataModule.toLowerCase();
              dm = dm.replace(/^(meter|inchmeter|sqmmeter|cubicmeter|nos|each)/, "");
              if (dm === "fab") dm = "fabrication";
              else if (dm === "erection") dm = "erection";
              else if (dm === "alignment") dm = "alignment";
              else if (dm === "painting") dm = "painting";
              selectedDataModuleValue = dm;

              setSelectedPoLineId(serviceLine.lineId);
            }
          }
        } catch (error) {
          console.error("Error updating BITS UOM and Data Module:", error);
        }
      }

      if (mtrServiceDescriptions.includes(serviceDesc) && mtrWorkOrders.includes(selectedWorkOrder)) {
        try {
          const response = await api.get(
            `${API_BASE_URL}/getDistinctUOMByWorkOrderAndServiceFromMeterModule/details?workOrder=${encodeURIComponent(selectedWorkOrder)}&serviceDescription=${encodeURIComponent(serviceDesc)}`
          );
          const data = await response.data;
          if (Array.isArray(data) && data.length > 0) {
            const uom = data[0];
            setMtrUomOptions(data);
            allUomOptions = [...allUomOptions, ...data];
            if (!selectedUomValue) selectedUomValue = uom;
            if (!selectedDataModuleValue) selectedDataModuleValue = "fabrication";
          }
        } catch (error) {
          console.error("Error updating MTR UOM and Data Module:", error);
        }
      }

      if (workOrderOutServiceDescriptions.includes(serviceDesc) && workOrderOutWorkOrders.includes(selectedWorkOrder)) {
        try {
          const response = await api.get(
            `${API_BASE_URL}/getDistinctUOMByReferenceWorkOrderAndServiceFromWorkOrderOut/details?referenceWorkOrder=${encodeURIComponent(selectedWorkOrder)}&serviceDescription=${encodeURIComponent(serviceDesc)}`
          );
          const data = await response.data;
          if (Array.isArray(data) && data.length > 0) {
            const uom = data[0];
            setWorkOrderOutUomOptions(data);
            allUomOptions = [...allUomOptions, ...data];
            if (!selectedUomValue) selectedUomValue = uom;

            const dataModuleResponse = await api.get(
              `${API_BASE_URL}/getDistinctDataModuleByReferenceWorkOrderAndServiceAndUOMFromWorkOrderOut/details?referenceWorkOrder=${encodeURIComponent(selectedWorkOrder)}&serviceDescription=${encodeURIComponent(serviceDesc)}&uom=${encodeURIComponent(uom)}`
            );
            const dataModuleData = await dataModuleResponse.data;
            if (Array.isArray(dataModuleData) && dataModuleData.length > 0) {
              setWorkOrderOutDataModuleOptions(dataModuleData);
              if (!selectedDataModuleValue) selectedDataModuleValue = dataModuleData[0];
            }
          }
        } catch (error) {
          console.error("Error updating Work Order Out UOM and Data Module:", error);
        }
      }

      const uniqueUomOptions = [...new Set(allUomOptions)];
      setUomOptions(uniqueUomOptions);
      setSelectedUOM(selectedUomValue);
      setSelectedDataModule(selectedDataModuleValue);
    } catch (error) {
      console.error("Error updating UOM and Data Module:", error);
      setUomOptions([]);
      setSelectedUOM("");
      setSelectedDataModule("");
    }
  };

  const fetchWorkOrderOutClientNames = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/getDistinctClientNamesFromWorkOrderOut/details`);
      const data = response.data;
      if (Array.isArray(data) && data.length > 0) {
        const formattedOptions = data.map((clientName) => ({
          value: clientName,
          label: `${clientName} (Work Order Out)`,
          source: "work_order_out",
        }));
        setWorkOrderOutClientOptions(formattedOptions);
      } else {
        setWorkOrderOutClientOptions([]);
      }
    } catch (error) {
      setWorkOrderOutClientOptions([]);
    }
  };

  const fetchWorkOrderOutSubAgencyNames = async (workOrder) => {
    try {
      const response = await api.get(
        `${API_BASE_URL}/getDistinctSubAgencyNamesByReferenceWorkOrderFromWorkOrderOut/details?referenceWorkOrder=${encodeURIComponent(workOrder)}`
      );
      if (response.ok) {
        const data = await response.data;
        if (Array.isArray(data) && data.length > 0) {
          setWorkOrderOutSubAgencyNames(data);
        } else {
          setWorkOrderOutSubAgencyNames([]);
        }
      } else {
        setWorkOrderOutSubAgencyNames([]);
      }
    } catch (error) {
      console.error("Error fetching Work Order Out sub agency names:", error);
      setWorkOrderOutSubAgencyNames([]);
    }
  };

  const fetchClientNames = async () => {
    try {
      setLoading(true);
      const response = await api.get(`${API_BASE_URL}/getAllPlantLocations/details`);
      const data = response.data;
      if (Array.isArray(data) && data.length > 0) {
        const formattedOptions = data.map((plantLocation) => ({
          value: plantLocation,
          label: `${plantLocation}`,
          source: "bits",
        }));
        setClientOptions(formattedOptions);
      } else {
        setClientOptions([]);
      }
    } catch (error) {
      setClientOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const getOrderIdFromWorkOrder = (workOrder) => {
    const workOrderData = workOrdersData.find((wo) => wo.workOrder === workOrder);
    return workOrderData ? workOrderData.orderId : null;
  };

  const fetchMtrClientNames = async () => {
    try {
      const response = await api.get(`${API_BASE_URL}/getDistinctClientNamesFromMeterModule/details`);
      const data = response.data;
      if (Array.isArray(data) && data.length > 0) {
        const formattedOptions = data.map((clientName) => ({
          value: clientName,
          label: `${clientName} (MTR)`,
          source: "mtr",
        }));
        setMtrClientOptions(formattedOptions);
      } else {
        setMtrClientOptions([]);
      }
    } catch (error) {
      setMtrClientOptions([]);
    }
  };

  const handleClientNameChange = (clientName) => {
    setSelectedClientName(clientName);
    setSelectedWorkOrder("");
    setSelectedServiceDescription("");
    setSelectedUOM("");
    setSelectedDataModule("");
    setSelectedSubAgencyName("");
    setShowSubAgencyDropdown(false);
    setShowSearchResults(false);
    setActiveSearchComponent(null);
  };

  const handleWorkOrderChange = (workOrder) => {
    setSelectedWorkOrder(workOrder);
    setSelectedServiceDescription("");
    setSelectedUOM("");
    setSelectedDataModule("");
    setSelectedSubAgencyName("");
    setShowSubAgencyDropdown(false);
    setShowSearchResults(false);
    setActiveSearchComponent(null);
  };

  const handleServiceDescriptionChange = (serviceDesc) => {
    setSelectedServiceDescription(serviceDesc);
    setSelectedSubAgencyName("");
    setShowSubAgencyDropdown(false);
    setShowSearchResults(false);
    setActiveSearchComponent(null);
  };

  const handleSearch = async () => {
    if (!selectedWorkOrder || !selectedServiceDescription || !selectedDataModule) return;
    if (selectedDataModule.toLowerCase() === "work order out" && !selectedSubAgencyName) return;

    let searchComponent = null;
    const dataModuleLower = selectedDataModule.toString().trim().toLowerCase();

    switch (dataModuleLower) {
      case "fabrication":
        if (["MTR", "INM", "SQM", "CUM", "NOS", "EA"].includes(selectedUOM.toUpperCase())) {
          searchComponent = "meter_fabrication";
        } else {
          searchComponent = "fabrication";
        }
        break;
      case "erection":
        searchComponent = "erection";
        break;
      case "alignment":
        searchComponent = "alignment";
        break;
      case "painting":
        searchComponent = "painting";
        break;
      case "prefabricatederection":
        searchComponent = "pre_fabricated_erection";
        break;
      case "work order out":
        searchComponent = "work_order_out_fabrication";
        break;
      case "workorderoutfabrication":
        searchComponent = "work_order_out_fabrication";
        break;
      default:
        return;
    }

    setActiveSearchComponent(searchComponent);
    setShowSearchResults(true);
  };

  const handleClearSearch = () => {
    setShowSearchResults(false);
    setActiveSearchComponent(null);
  };

  const renderSearchComponent = () => {
    const selectedFilters = {
      clientName: selectedClientName,
      workOrder: selectedWorkOrder,
      serviceDescription: selectedServiceDescription,
      uom: selectedUOM,
      dataModule: selectedDataModule,
      subAgencyName: selectedSubAgencyName,
      dataSource: selectedDataSource,
      workOrderSource:
        selectedDataSource === "mtr"
          ? "mtr_module"
          : selectedDataSource === "work_order_out"
          ? "work_order_out_drawing_entry"
          : "bits_po_entry_header",
      orderId: getOrderIdFromWorkOrder(selectedWorkOrder),
      poLineId: selectedPoLineId,
    };

    switch (activeSearchComponent) {
      case "fabrication":
        return <FabricationDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />;
      case "erection":
        return <ErectionDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />;
      case "alignment":
        return <AlignmentDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />;
      case "painting":
        return <PaintingDatabasesearch onClear={handleClearSearch} selectedFilters={selectedFilters} />;
      case "meter_fabrication":
        return <MeterFabrication onClear={handleClearSearch} selectedFilters={selectedFilters} />;
      case "pre_fabricated_erection":
        return <PreFabricatedErection onClear={handleClearSearch} selectedFilters={selectedFilters} />;
      case "work_order_out_fabrication":
        return <WorkOrderOutFabrication onClear={handleClearSearch} selectedFilters={selectedFilters} />;
      default:
        return null;
    }
  };

  const getAllClientOptions = () => {
    const combinedOptions = [...clientOptions, ...mtrClientOptions, ...workOrderOutClientOptions];
    const uniqueOptions = combinedOptions.filter(
      (option, index, self) => index === self.findIndex((o) => o.value === option.value)
    );
    return uniqueOptions.sort((a, b) => a.label.localeCompare(b.label));
  };

  const SearchableDropdown = ({
    options,
    selectedValue,
    onSelect,
    placeholder,
    disabled = false,
    getOptionLabel = (option) => option,
    getOptionValue = (option) => option,
    dropdownRef,
  }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [focusedIndex, setFocusedIndex] = useState(-1);
    const localDropdownRef = useRef(null);
    const inputRef = useRef(null);
    const optionRefs = useRef([]);

    const filteredOptions = options.filter((option) =>
      getOptionLabel(option).toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
      const handleClickOutside = (event) => {
        if (localDropdownRef.current && !localDropdownRef.current.contains(event.target)) {
          setIsOpen(false);
          setSearchTerm("");
          setFocusedIndex(-1);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
      if (isOpen && inputRef.current) inputRef.current.focus();
      if (!isOpen) {
        setFocusedIndex(-1);
        setSearchTerm("");
      }
    }, [isOpen]);

    useEffect(() => {
      if (focusedIndex >= 0 && optionRefs.current[focusedIndex]) {
        optionRefs.current[focusedIndex].scrollIntoView({ block: "nearest" });
      }
    }, [focusedIndex]);

    const handleSelect = (option) => {
      onSelect(getOptionValue(option));
      setIsOpen(false);
      setSearchTerm("");
      setFocusedIndex(-1);
    };

    const handleKeyDown = (e) => {
      if (disabled) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setIsOpen(true);
        setFocusedIndex((prev) => Math.min(prev + 1, filteredOptions.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setIsOpen(true);
        setFocusedIndex((prev) => Math.max(prev - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (focusedIndex >= 0 && filteredOptions[focusedIndex]) {
          handleSelect(filteredOptions[focusedIndex]);
        } else if (!isOpen) {
          setIsOpen(true);
        }
      } else if (e.key === "Escape") {
        setIsOpen(false);
        setSearchTerm("");
        setFocusedIndex(-1);
      } else if (e.key === "Tab") {
        setIsOpen(false);
        setSearchTerm("");
        setFocusedIndex(-1);
      }
    };

    const toggleDropdown = () => {
      if (!disabled) {
        setIsOpen((prev) => !prev);
      }
    };

    const selectedLabel = selectedValue
      ? getOptionLabel(options.find((opt) => getOptionValue(opt) === selectedValue) || selectedValue)
      : placeholder;

    return (
      <div
        className={`fabwrap-searchable-dropdown${isOpen ? " is-open" : ""}`}
        ref={dropdownRef || localDropdownRef}
        onKeyDown={handleKeyDown}
      >
        <div
          className={`fabwrap-dropdown-select${disabled ? " disabled" : ""}${selectedValue ? " has-value" : ""}`}
          onClick={toggleDropdown}
          tabIndex={disabled ? -1 : 0}
        >
          <span className="fabwrap-select-text">{selectedLabel}</span>
          <svg
            className={`fabwrap-chevron${isOpen ? " open" : ""}`}
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
          >
            <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {isOpen && !disabled && (
          <div className="fabwrap-dropdown-menu">
            <div className="fabwrap-dropdown-search">
              <svg className="fabwrap-search-icon" width="13" height="13" viewBox="0 0 13 13" fill="none">
                <circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.3" />
                <path d="M8.5 8.5L11 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setFocusedIndex(-1);
                }}
                className="fabwrap-search-input"
                onMouseDown={(e) => e.stopPropagation()}
              />
            </div>
            <div className="fabwrap-dropdown-options">
              {filteredOptions.length > 0 ? (
                filteredOptions.map((option, index) => (
                  <div
                    key={index}
                    ref={(el) => (optionRefs.current[index] = el)}
                    className={`fabwrap-dropdown-option${index === focusedIndex ? " focused" : ""}`}
                    onClick={() => handleSelect(option)}
                    onMouseDown={(e) => e.preventDefault()}
                  >
                    {getOptionLabel(option)}
                  </div>
                ))
              ) : (
                <div className="fabwrap-no-options">No options found</div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  const isSearchDisabled =
    loading ||
    !selectedWorkOrder ||
    !selectedServiceDescription ||
    !selectedDataModule ||
    (showSubAgencyDropdown && !selectedSubAgencyName);

  return (
    <div className="fabwrap-container">
      <div className="fabwrap-header">
        <div className="fabwrap-header-left">
          <div className="fabwrap-header-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
          </div>
          <div>
            <h2 className="fabwrap-title">Production</h2>
            <span className="fabwrap-subtitle">Production Manageemnt Submission</span>
          </div>
        </div>
        <button className="fabwrap-back-button" onClick={onBackToProduction}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to Production
        </button>
      </div>

      <div className="fabwrap-filter-panel">
        <div className="fabwrap-filter-row">
          <div className="fabwrap-filter-group">
            <label className="fabwrap-filter-label">Client Name</label>
            <SearchableDropdown
              options={getAllClientOptions()}
              selectedValue={selectedClientName}
              onSelect={handleClientNameChange}
              placeholder="Select Client"
              getOptionLabel={(option) => option.label}
              getOptionValue={(option) => option.value}
              disabled={loading}
              dropdownRef={clientNameRef}
            />
          </div>

          <div className="fabwrap-filter-group">
            <label className="fabwrap-filter-label">Work Order</label>
            <SearchableDropdown
              options={workOrders}
              selectedValue={selectedWorkOrder}
              onSelect={handleWorkOrderChange}
              placeholder="Select Work Order"
              disabled={!selectedClientName || workOrders.length === 0 || loading}
              dropdownRef={workOrderRef}
            />
          </div>

          <div className="fabwrap-filter-group">
            <label className="fabwrap-filter-label">Service Description</label>
            <SearchableDropdown
              options={serviceDescriptions}
              selectedValue={selectedServiceDescription}
              onSelect={handleServiceDescriptionChange}
              placeholder="Select Service"
              disabled={!selectedWorkOrder || serviceDescriptions.length === 0 || loading}
              dropdownRef={serviceDescriptionRef}
            />
          </div>

          <div className="fabwrap-filter-group">
            <label className="fabwrap-filter-label">UOM</label>
            <SearchableDropdown
              options={uomOptions}
              selectedValue={selectedUOM}
              onSelect={(uom) => setSelectedUOM(uom)}
              placeholder="Select UOM"
              disabled={!selectedServiceDescription || uomOptions.length === 0 || loading}
              dropdownRef={uomRef}
            />
          </div>

          {showSubAgencyDropdown && (
            <div className="fabwrap-filter-group">
              <label className="fabwrap-filter-label">Sub Agency</label>
              <SearchableDropdown
                options={workOrderOutSubAgencyNames}
                selectedValue={selectedSubAgencyName}
                onSelect={(subAgency) => setSelectedSubAgencyName(subAgency)}
                placeholder="Select Sub Agency"
                disabled={workOrderOutSubAgencyNames.length === 0 || loading}
                dropdownRef={subAgencyRef}
              />
            </div>
          )}

          <div className="fabwrap-filter-group fabwrap-btn-group">
            <label className="fabwrap-filter-label">&nbsp;</label>
            <button
              className="fabwrap-search-button"
              onClick={handleSearch}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSearch();
                }
              }}
              disabled={isSearchDisabled}
              ref={searchButtonRef}
            >
              {loading ? (
                <>
                  <span className="fabwrap-spinner" />
                  Loading...
                </>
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

        {(selectedClientName || selectedWorkOrder || selectedServiceDescription) && (
          <div className="fabwrap-chips-row">
            {selectedClientName && (
              <span className="fabwrap-chip">
                <span className="fabwrap-chip-label">Client</span>
                {selectedClientName}
              </span>
            )}
            {selectedWorkOrder && (
              <span className="fabwrap-chip">
                <span className="fabwrap-chip-label">WO</span>
                {selectedWorkOrder}
              </span>
            )}
            {selectedServiceDescription && (
              <span className="fabwrap-chip">
                <span className="fabwrap-chip-label">Service</span>
                {selectedServiceDescription}
              </span>
            )}
            {selectedUOM && (
              <span className="fabwrap-chip fabwrap-chip-accent">
                <span className="fabwrap-chip-label">UOM</span>
                {selectedUOM}
              </span>
            )}
            {selectedDataModule && (
              <span className="fabwrap-chip fabwrap-chip-module">
                <span className="fabwrap-chip-label">Module</span>
                {selectedDataModule}
              </span>
            )}
          </div>
        )}
      </div>

      {showSearchResults && activeSearchComponent && (
        <div className="fabwrap-results-section">{renderSearchComponent()}</div>
      )}

      {!showSearchResults && <FabInstructions />}
    </div>
  );
};

export default FabWrapper;