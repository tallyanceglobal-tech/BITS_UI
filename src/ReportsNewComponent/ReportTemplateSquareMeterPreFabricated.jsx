import { useState, useEffect, useRef } from "react";
import { ChevronDown, Search, X, Calendar, Filter, ArrowLeft, Eye, Download } from "lucide-react";
import { MdOutlineSquareFoot } from "react-icons/md";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import axios from "axios";
import "../ReportsNewComponent/Reportemplatethree.css";
import API_NATURAL from "../config/api";

const ReportTemplateSquareMeterPreFabricatedModule = ({ selectedReportId, onBack }) => {
  const [currentView, setCurrentView] = useState("detail");
  const [selectedReport, setSelectedReport] = useState(selectedReportId || "billing-square-meter-pre-fabricated");
  const [loading, setLoading] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [tableLoading, setTableLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  // Form states
  const [selectedClientName, setSelectedClientName] = useState([]); // New state for client name
  const [selectedVendorName, setSelectedVendorName] = useState([]);
  const [selectedWorkOrder, setSelectedWorkOrder] = useState([]);
  const [selectedDepartment, setSelectedDepartment] = useState([]);
  const [selectedServiceDesc, setSelectedServiceDesc] = useState([]);
  const [selectedRANo, setSelectedRANo] = useState([]);
  const [reportDate, setReportDate] = useState(new Date().toISOString().split("T")[0]);
  const [nameOfWork, setNameOfWork] = useState("");

  // Search states for dropdowns
  const [clientNameSearch, setClientNameSearch] = useState(""); // New search state
  const [vendorNameSearch, setVendorNameSearch] = useState("");
  const [workOrderSearch, setWorkOrderSearch] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [serviceDescSearch, setServiceDescSearch] = useState("");
  const [raNoSearch, setRaNoSearch] = useState("");

  // Dropdown visibility states
  const [showClientNameDropdown, setShowClientNameDropdown] = useState(false); // New dropdown state
  const [showVendorDropdown, setShowVendorDropdown] = useState(false);
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false);
  const [showDepartmentDropdown, setShowDepartmentDropdown] = useState(false);
  const [showServiceDescDropdown, setShowServiceDescDropdown] = useState(false);
  const [showRaNoDropdown, setShowRaNoDropdown] = useState(false);

  // Refs for dropdown management
  const clientNameDropdownRef = useRef(null); // New ref
  const vendorDropdownRef = useRef(null);
  const workOrderDropdownRef = useRef(null);
  const departmentDropdownRef = useRef(null);
  const serviceDescDropdownRef = useRef(null);
  const raNoDropdownRef = useRef(null);

  // Options states
  const [clientNameOptions, setClientNameOptions] = useState([]); // New options state
  const [vendorNameOptions, setVendorNameOptions] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [departmentOptions, setDepartmentOptions] = useState([]);
  const [serviceDescOptions, setServiceDescOptions] = useState([]);
  const [raNoOptions, setRaNoOptions] = useState([]);

  // Data states
  const [squareMeterData, setSquareMeterData] = useState([]);
  const [nestedGroupedSquareMeterData, setNestedGroupedSquareMeterData] = useState({});

  const reportBoxes = [
    {
      id: "billing-square-meter-pre-fabricated",
      title: "Square Meter Pre Fabricated",
      icon: <MdOutlineSquareFoot />,
      color: "red",
    },
  ];

  useEffect(() => {
    setSelectedReport(selectedReportId || "billing-square-meter-pre-fabricated");
    fetchClientNames(); // Fetch client names on mount
    fetchVendorNames();
    fetchWorkOrders();
  }, [selectedReportId]);

  // Fetch client names
  const fetchClientNames = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctClientNamesFromPostSquareMeterPreFab/details`);
      if (Array.isArray(response.data)) {
        const clientNamesData = response.data
          .map((client) => ({
            value: client || "",
            label: client || "",
          }))
          .filter((client) => client.value);
        setClientNameOptions(clientNamesData);
        console.log("Client names fetched:", clientNamesData); // Debug log
      } else {
        toast.error("Invalid client names response format");
        setClientNameOptions([]);
      }
    } catch (error) {
      console.error("Error fetching client names:", error);
      toast.error("Failed to fetch client names");
      setClientNameOptions([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch vendor names
  const fetchVendorNames = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_NATURAL.VENDOR_REPORT_FABRICATION_ALL);
      if (Array.isArray(response.data)) {
        const vendorNamesData = response.data
          .map((vendor) => ({
            value: vendor.companyName || "",
            label: vendor.companyName || "",
          }))
          .filter((vendor) => vendor.value);
        setVendorNameOptions(vendorNamesData);
      } else {
        toast.error("Invalid vendor names response format");
      }
    } catch (error) {
      console.error("Error fetching vendor names:", error);
      toast.error("Failed to fetch vendor names");
      setVendorNameOptions([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch work orders
  const fetchWorkOrders = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctPostSquareMeterPreFabricatedWorkOrders/details`);
      if (Array.isArray(response.data)) {
        const workOrdersData = response.data
          .map((workOrder) => ({
            value: workOrder || "",
            label: workOrder || "",
          }))
          .filter((wo) => wo.value);
        setWorkOrderOptions(workOrdersData);
      } else {
        toast.error("Invalid work orders response format");
      }
    } catch (error) {
      console.error("Error fetching work orders:", error);
      toast.error("Failed to fetch work orders");
      setWorkOrderOptions([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch work orders by client name
  const fetchWorkOrdersByClientName = async (clientNames) => {
    if (!clientNames || clientNames.length === 0) {
      setWorkOrderOptions([]);
      setSelectedWorkOrder([]);
      return;
    }
    try {
      setLoading(true);
      const workOrderSet = new Set();
      for (const clientName of clientNames) {
        const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctWorkOrdersFromPostSquareMeterPreFab/details`, {
          params: { clientName },
        });
        if (Array.isArray(response.data)) {
          response.data.forEach((wo) => {
            if (wo && typeof wo === "string" && wo.trim()) {
              workOrderSet.add(wo.trim());
            }
          });
        }
      }
      const workOrdersData = Array.from(workOrderSet).map((wo) => ({
        value: wo,
        label: wo,
      }));
      setWorkOrderOptions(workOrdersData);
      setSelectedWorkOrder([]);
    } catch (error) {
      console.error("Error fetching work orders by client name:", error);
      toast.error("Failed to fetch work orders");
      setWorkOrderOptions([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch departments
  const fetchDepartments = async (workOrders) => {
    if (!workOrders || workOrders.length === 0) {
      setDepartmentOptions([]);
      setSelectedDepartment([]);
      return;
    }
    try {
      setLoading(true);
      const response = await axios.post(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctDepartmentsByWorkOrderssquareprefabricated/details`, workOrders);
      if (Array.isArray(response.data)) {
        const departmentsData = response.data
          .map((dept) => ({
            value: dept || "",
            label: dept || "",
          }))
          .filter((dept) => dept.value);
        setDepartmentOptions(departmentsData);
        setSelectedDepartment(departmentsData.map((dept) => dept.value));
      } else {
        toast.error("Invalid departments response format");
      }
    } catch (error) {
      console.error("Error fetching departments:", error);
      toast.error("Failed to fetch departments");
      setDepartmentOptions([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch service descriptions
  const fetchServiceDescriptions = async (clientNames, workOrders) => {
    if (!workOrders || workOrders.length === 0 || !clientNames || clientNames.length === 0) {
      setServiceDescOptions([]);
      setSelectedServiceDesc([]);
      return;
    }
    try {
      setLoading(true);
      const serviceDescSet = new Set();
      console.log("Fetching service descriptions for clientNames:", clientNames, "workOrders:", workOrders); // Debug log
      for (const clientName of clientNames) {
        for (const workOrder of workOrders) {
          const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctServiceDescriptionsFromPostSquareMeterPreFab/details`, {
            params: { clientName, workOrder },
          });
          console.log(`Service descriptions response for ${clientName}/${workOrder}:`, response.data); // Debug log
          if (Array.isArray(response.data)) {
            response.data.forEach((desc) => {
              if (desc && typeof desc === "string" && desc.trim()) {
                serviceDescSet.add(desc.trim());
              }
            });
          } else {
            console.warn(`Invalid service description response for ${clientName}/${workOrder}:`, response.data);
          }
        }
      }
      const serviceDescData = Array.from(serviceDescSet).map((desc) => ({
        value: desc,
        label: desc,
      }));
      console.log("Service description options:", serviceDescData); // Debug log
      if (serviceDescData.length === 0) {
        toast.info("No service descriptions found for selected client and work orders");
      } else {
        toast.success(`Loaded ${serviceDescData.length} service descriptions`);
      }
      setServiceDescOptions(serviceDescData);
      setSelectedServiceDesc([]);
    } catch (error) {
      console.error("Error fetching service descriptions:", error);
      toast.error("Failed to fetch service descriptions");
      setServiceDescOptions([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch RA numbers
  const fetchRANumbers = async (clientNames, workOrders, serviceDescriptions) => {
    if (!workOrders || workOrders.length === 0 || !clientNames || clientNames.length === 0) {
      setRaNoOptions([]);
      setSelectedRANo([]);
      return;
    }
    try {
      const raNoSet = new Set();
      for (const clientName of clientNames) {
        for (const workOrder of workOrders) {
          for (const serviceDesc of serviceDescriptions.length > 0 ? serviceDescriptions : [""]) {
            const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getDistinctRaNumbersFromPostSquareMeterPreFab/details`, {
              params: { clientName, workOrder, serviceDescription: serviceDesc },
            });
            if (Array.isArray(response.data)) {
              response.data.forEach((raNo) => {
                if (raNo && typeof raNo === "string") {
                  raNoSet.add(raNo);
                }
              });
            }
          }
        }
      }
      const raNoData = Array.from(raNoSet).map((raNo) => ({
        value: raNo,
        label: raNo,
      }));
      setRaNoOptions(raNoData);
      setSelectedRANo([]);
    } catch (error) {
      console.error("Error fetching RA numbers:", error);
      toast.error("Failed to fetch RA numbers");
      setRaNoOptions([]);
    }
  };

  // Auto-populate dropdowns
  useEffect(() => {
    console.log("Selected client names:", selectedClientName); // Debug log
    if (selectedClientName.length > 0) {
      fetchWorkOrdersByClientName(selectedClientName);
    } else {
      fetchWorkOrders();
      setWorkOrderOptions([]);
      setSelectedWorkOrder([]);
    }
  }, [selectedClientName]);

  useEffect(() => {
    console.log("Selected work orders:", selectedWorkOrder); // Debug log
    if (selectedWorkOrder.length > 0) {
      fetchDepartments(selectedWorkOrder);
      fetchServiceDescriptions(selectedClientName, selectedWorkOrder);
    } else {
      setDepartmentOptions([]);
      setSelectedDepartment([]);
      setServiceDescOptions([]);
      setSelectedServiceDesc([]);
      setRaNoOptions([]);
      setSelectedRANo([]);
    }
  }, [selectedWorkOrder, selectedClientName]);

  useEffect(() => {
    console.log("Selected service descriptions:", selectedServiceDesc); // Debug log
    if (selectedWorkOrder.length > 0 && selectedServiceDesc.length > 0) {
      fetchRANumbers(selectedClientName, selectedWorkOrder, selectedServiceDesc);
    } else {
      setRaNoOptions([]);
      setSelectedRANo([]);
    }
  }, [selectedServiceDesc, selectedWorkOrder, selectedClientName]);

  // Smart numerical sorting
  const smartSort = (data) => {
    return data.sort((a, b) => {
      const getNumber = (str) => {
        const match = (str || "").toString().match(/\d+/);
        return match ? Number.parseInt(match[0]) : 0;
      };
      return getNumber(a.drawingNo) - getNumber(b.drawingNo);
    });
  };

  // Fetch square meter data
  const fetchSquareMeterData = async () => {
    if (!selectedWorkOrder.length || !selectedRANo.length) {
      toast.warning("Please select Work Order and RA Number");
      return;
    }
    try {
      setTableLoading(true);
      const squareMeterEntries = [];
      const nestedGroupedData = {};

      for (const workOrder of selectedWorkOrder) {
        for (const raNo of selectedRANo) {
          try {
            const response = await axios.get(`${API_NATURAL.API_BASE_REPORT_FABRICATION_MEASUREMENT_URL_ALL}/getPostSquareMeterPreFabricatedModulesByWorkOrderAndRaNo/details`, {
              params: { workOrder, raNo },
            });
            if (Array.isArray(response.data)) {
              const workOrderData = response.data.map((entry, index) => ({
                slNo: index + 1,
                drawingNo: entry.drawingNo || "-",
                markNo: entry.markNo || "-",
                eachMarkLength: Number(entry.eachMarkLength) || 0,
                markQty: Number(entry.markQty) || 0,
                totalMarkLength: Number(entry.totalMarkLength) || 0,
                vehicleNumber: entry.vehicleNumber || "-",
                loadNumber: entry.loadNumber || "-",
                plotNumber: entry.plotNumber || "-",
                remarks: entry.remarks || "",
                workOrder: entry.workOrder || "",
                raNo: entry.raNo || "",
                id: entry.id,
              }));

              const sortedData = smartSort(workOrderData);

              if (!nestedGroupedData[workOrder]) {
                nestedGroupedData[workOrder] = {};
              }

              sortedData.forEach((item) => {
                const drawingMarkKey = `${item.drawingNo}_${item.markNo}`;
                if (!nestedGroupedData[workOrder][drawingMarkKey]) {
                  nestedGroupedData[workOrder][drawingMarkKey] = {
                    drawingNo: item.drawingNo,
                    markNo: item.markNo,
                    vehicleNumber: item.vehicleNumber,
                    loadNumber: item.loadNumber,
                    plotNumber: item.plotNumber,
                    data: [],
                  };
                }
                nestedGroupedData[workOrder][drawingMarkKey].data.push(item);
              });

              squareMeterEntries.push(...sortedData);
            }
          } catch (error) {
            console.error(`Error fetching data for work order ${workOrder} and RA ${raNo}:`, error);
          }
        }
      }

      setSquareMeterData(squareMeterEntries);
      setNestedGroupedSquareMeterData(nestedGroupedData);

      if (squareMeterEntries.length > 0) {
        const totalCombinations = Object.keys(nestedGroupedData).reduce(
          (sum, workOrder) => sum + Object.keys(nestedGroupedData[workOrder]).length,
          0
        );
        toast.success(`Loaded ${squareMeterEntries.length} entries from ${Object.keys(nestedGroupedData).length} work order(s) with ${totalCombinations} drawing/mark combinations`);
      } else {
        toast.warning("No square meter pre-fabricated data found");
      }
    } catch (error) {
      console.error("Error fetching square meter data:", error);
      toast.error("Failed to fetch square meter data");
      setSquareMeterData([]);
      setNestedGroupedSquareMeterData({});
    } finally {
      setTableLoading(false);
    }
  };

  const handleMultiSelectChange = (value, currentValues, setter, type) => {
    const options = getOptionsForDropdown(type);
    if (value === "select-all") {
      if (currentValues.length === options.length) {
        setter([]);
      } else {
        setter(options.map((opt) => opt.value));
      }
    } else {
      if (currentValues.includes(value)) {
        setter(currentValues.filter((v) => v !== value));
      } else {
        setter([...currentValues, value]);
      }
    }
  };

  const getOptionsForDropdown = (type) => {
    switch (type) {
      case "clientName": return clientNameOptions;
      case "vendorName": return vendorNameOptions;
      case "workOrder": return workOrderOptions;
      case "department": return departmentOptions;
      case "serviceDesc": return serviceDescOptions;
      case "ra": return raNoOptions;
      default: return [];
    }
  };

  const getFilteredOptions = (type, searchTerm) => {
    const options = getOptionsForDropdown(type);
    if (!searchTerm) return options;
    return options.filter((option) => option.label.toLowerCase().includes(searchTerm.toLowerCase()));
  };

  const handleShowTable = () => {
    if (selectedWorkOrder.length === 0 || selectedRANo.length === 0) {
      toast.warning("Please select Work Order and RA Number");
      return;
    }
    setShowTable(true);
    fetchSquareMeterData();
  };

  const handleClearSearch = () => {
    setShowTable(false);
    setSelectedClientName([]);
    setSelectedVendorName([]);
    setSelectedWorkOrder([]);
    setSelectedDepartment([]);
    setSelectedServiceDesc([]);
    setSelectedRANo([]);
    setSquareMeterData([]);
    setNestedGroupedSquareMeterData({});
    setTableLoading(false);
    setClientNameSearch("");
    setVendorNameSearch("");
    setWorkOrderSearch("");
    setDepartmentSearch("");
    setServiceDescSearch("");
    setRaNoSearch("");
    setShowClientNameDropdown(false);
    setShowVendorDropdown(false);
    setShowWorkOrderDropdown(false);
    setShowDepartmentDropdown(false);
    setShowServiceDescDropdown(false);
    setShowRaNoDropdown(false);
  };

  const canShowSearchButton = () => selectedWorkOrder.length > 0 && selectedRANo.length > 0;

  const getActiveFilters = () => {
    const filters = [];
    if (selectedClientName.length > 0) filters.push({ label: "Client Name", value: selectedClientName.join(", ") });
    if (selectedVendorName.length > 0) filters.push({ label: "Vendor Name", value: selectedVendorName.join(", ") });
    if (selectedWorkOrder.length > 0) filters.push({ label: "Work Order", value: selectedWorkOrder.join(", ") });
    if (selectedDepartment.length > 0) filters.push({ label: "Department", value: selectedDepartment.join(", ") });
    if (selectedServiceDesc.length > 0) filters.push({ label: "Service Description", value: selectedServiceDesc.join(", ") });
    if (selectedRANo.length > 0) filters.push({ label: "RA No", value: selectedRANo.join(", ") });
    return filters;
  };

  const handlePreview = () => setShowPreview(true);

  const handleDownload = () => {
    const htmlContent = generateReportHTML();
    const blob = new Blob([htmlContent], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Square-Meter-Pre-Fabricated-Report-${reportDate}-${selectedWorkOrder.join("-")}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Report downloaded successfully!");
  };

  const generateReportHTML = () => {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Square Meter Pre Fabricated Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: white; color: #000; }
        .report-header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #0ea5e9; padding-bottom: 20px; }
        .report-title { font-size: 28px; font-weight: 800; color: #1f2937; margin: 0 0 10px 0; text-transform: uppercase; letter-spacing: 2px; }
        .report-subtitle { font-size: 18px; color: #6b7280; margin: 0; font-weight: 600; }
        .project-info { margin-bottom: 30px; background: #f9fafb; padding: 20px; border-radius: 8px; border: 2px solid #e5e7eb; }
        .info-row { display: flex; margin-bottom: 12px; align-items: center; font-size: 14px; }
        .info-row:last-child { margin-bottom: 0; }
        .info-label { font-weight: 700; color: #1f2937; min-width: 180px; text-transform: uppercase; letter-spacing: 0.5px; font-size: 13px; }
        .info-value { color: #374151; font-weight: 600; flex: 1; }
        .table-container { overflow-x: auto; margin-bottom: 30px; border-radius: 8px; border: 2px solid #e5e7eb; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); }
        table { width: 100%; border-collapse: collapse; min-width: 1000px; background: white; font-size: 12px; }
        th { background: linear-gradient(135deg, #1f2937, #111827); color: white; padding: 12px 8px; text-align: center; border: 1px solid #374151; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; }
        td { padding: 10px 8px; border: 1px solid #e5e7eb; font-size: 11px; text-align: center; white-space: nowrap; font-weight: 500; }
        tbody tr:nth-child(even) { background: #f9fafb; }
        tbody tr:hover { background: #f3f4f6; }
        .total-row { background: linear-gradient(135deg, #0ea5e9, #0284c7) !important; font-weight: 700 !important; color: white !important; }
        .total-row td { font-weight: 700; color: white !important; background: linear-gradient(135deg, #0ea5e9, #0284c7) !important; border: 1px solid #0284c7; }
        .empty-row td { padding: 10px; border: none; background: transparent; }
        .signature-section { text-align: center; margin-top: 50px; border-top: 3px solid #0ea5e9; padding-top: 30px; }
        .company-name { font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 40px; text-transform: uppercase; letter-spacing: 1px; }
        .signature-line { margin: 40px auto 10px auto; border-bottom: 2px solid #1f2937; width: 200px; }
        .signature-text { font-size: 14px; color: #6b7280; font-style: italic; font-weight: 500; }
        @media print { body { margin: 0; } .table-container { box-shadow: none; } }
    </style>
</head>
<body>
    <div class="report-header">
        <h1 class="report-title">SQUARE METER PRE FABRICATED REPORT</h1>
        <p class="report-subtitle">Bellary Infrastructure Pvt Ltd</p>
    </div>
    <div class="project-info">
        ${selectedClientName.length > 0 ? `<div class="info-row"><span class="info-label">Client Name:</span><span class="info-value">${selectedClientName.join(", ")}</span></div>` : ""}
        ${selectedVendorName.length > 0 ? `<div class="info-row"><span class="info-label">Vendor Name:</span><span class="info-value">${selectedVendorName.join(", ")}</span></div>` : ""}
        <div class="info-row"><span class="info-label">Service Description:</span><span class="info-value">${selectedServiceDesc.length > 0 ? selectedServiceDesc.join(", ") : "Not Selected"}</span></div>
        <div class="info-row"><span class="info-label">Name of Work:</span><span class="info-value">${nameOfWork || "Square Meter Pre Fabrication"}</span></div>
        <div class="info-row"><span class="info-label">Department:</span><span class="info-value">${selectedDepartment.join(", ") || "Not Selected"}</span></div>
        <div class="info-row"><span class="info-label">RA NO:</span><span class="info-value">${selectedRANo.join(", ") || "Not Selected"}</span></div>
        <div class="info-row"><span class="info-label">Work Order & Date:</span><span class="info-value">${selectedWorkOrder.join(", ") || "Not Selected"} Dt. ${reportDate}</span></div>
    </div>
    <div class="table-container">
        <table>
            <thead>
                <tr>
                    <th>Drawing No</th>
                    <th>Mark No</th>
                    <th>Each Mark Length</th>
                    <th>Mark Qty</th>
                    <th>Total Mark Length</th>
                    <th>Vehicle Number</th>
                    <th>Load No</th>
                    <th>Plot Number</th>
                    <th>Remarks</th>
                </tr>
            </thead>
            <tbody>${generateTableBodyHTML()}</tbody>
        </table>
    </div>
    <div class="signature-section">
        <div class="company-name">For Bellary Infrastructure Pvt Ltd</div>
        <div class="signature-line"></div>
        <div class="signature-text">Authorized Signature</div>
    </div>
</body>
</html>
    `;
  };

  const generateTableBodyHTML = () => {
    if (!nestedGroupedSquareMeterData || Object.keys(nestedGroupedSquareMeterData).length === 0) {
      return `
        <tr>
            <td colspan="9" style="text-align: center; padding: 40px; color: #6b7280;">
                No square meter pre-fabricated data available
            </td>
        </tr>
      `;
    }

    let html = "";
    let globalIndex = 0;
    const workOrders = Object.keys(nestedGroupedSquareMeterData);

    workOrders.forEach((workOrder, workOrderIndex) => {
      const workOrderGroups = nestedGroupedSquareMeterData[workOrder] || {};
      const drawingMarkKeys = Object.keys(workOrderGroups);

      drawingMarkKeys.forEach((drawingMarkKey, groupIndex) => {
        const groupData = workOrderGroups[drawingMarkKey]?.data || [];
        if (groupData.length > 0) {
          if (workOrderIndex > 0 || groupIndex > 0) {
            html += `
              <tr class="empty-row"><td colspan="9">&nbsp;</td></tr>
              <tr class="empty-row"><td colspan="9">&nbsp;</td></tr>
            `;
          }

          const firstItem = groupData[0];
          html += `
            <tr>
                <td rowspan="${groupData.length}">${getUniqueDrawingNoForGroup(workOrder, drawingMarkKey)}</td>
                <td rowspan="${groupData.length}">${getUniqueMarkNoForGroup(workOrder, drawingMarkKey)}</td>
                <td>${firstItem.eachMarkLength?.toFixed(2) || "0.00"}</td>
                <td>${firstItem.markQty || 0}</td>
                <td>${firstItem.totalMarkLength?.toFixed(2) || "0.00"}</td>
                <td rowspan="${groupData.length}">${getUniqueVehicleNumberForGroup(workOrder, drawingMarkKey)}</td>
                <td rowspan="${groupData.length}">${getUniqueLoadNumberForGroup(workOrder, drawingMarkKey)}</td>
                <td rowspan="${groupData.length}">${getUniquePlotNumberForGroup(workOrder, drawingMarkKey)}</td>
                <td>${firstItem.remarks || ""}</td>
            </tr>
          `;
          globalIndex++;

          groupData.slice(1).forEach((item) => {
            html += `
              <tr>
                  <td>${item.eachMarkLength?.toFixed(2) || "0.00"}</td>
                  <td>${item.markQty || 0}</td>
                  <td>${item.totalMarkLength?.toFixed(2) || "0.00"}</td>
                  <td>${item.remarks || ""}</td>
              </tr>
            `;
            globalIndex++;
          });

          const groupTotals = calculateTotalsForGroup(workOrder, drawingMarkKey);
          html += `
            <tr class="total-row">
                <td colspan="2"></td>
                <td></td>
                <td></td>
                <td><strong>${groupTotals.totalMarkLength.toFixed(2)}</strong></td>
                <td colspan="3"></td>
                <td>-</td>
            </tr>
          `;
        }
      });
    });

    if (Object.keys(nestedGroupedSquareMeterData).length > 0) {
      const grandTotal = calculateGrandTotal();
      html += `
        <tr style="background-color: white; font-weight: bold; border-top: 3px solid #0ea5e9;">
            <td colspan="4" style="text-align: right; padding: 15px; font-size: 14px; font-weight: bold;">TOTAL:</td>
            <td style="padding: 15px; font-size: 14px; font-weight: bold; color: #0ea5e9;">${grandTotal.toFixed(2)}</td>
            <td colspan="3"></td>
            <td>-</td>
        </tr>
      `;
    }

    return html;
  };

  const calculateGrandTotal = () => {
    let grandTotal = 0;
    const workOrders = Object.keys(nestedGroupedSquareMeterData);
    workOrders.forEach((workOrder) => {
      const workOrderGroups = nestedGroupedSquareMeterData[workOrder] || {};
      const drawingMarkKeys = Object.keys(workOrderGroups);
      drawingMarkKeys.forEach((drawingMarkKey) => {
        const groupTotals = calculateTotalsForGroup(workOrder, drawingMarkKey);
        grandTotal += groupTotals.totalMarkLength;
      });
    });
    return grandTotal;
  };

  const getUniqueDrawingNoForGroup = (workOrder, drawingMarkKey) =>
    nestedGroupedSquareMeterData[workOrder]?.[drawingMarkKey]?.drawingNo || "-";

  const getUniqueMarkNoForGroup = (workOrder, drawingMarkKey) =>
    nestedGroupedSquareMeterData[workOrder]?.[drawingMarkKey]?.markNo || "-";

  const getUniqueVehicleNumberForGroup = (workOrder, drawingMarkKey) =>
    nestedGroupedSquareMeterData[workOrder]?.[drawingMarkKey]?.vehicleNumber || "-";

  const getUniqueLoadNumberForGroup = (workOrder, drawingMarkKey) =>
    nestedGroupedSquareMeterData[workOrder]?.[drawingMarkKey]?.loadNumber || "-";

  const getUniquePlotNumberForGroup = (workOrder, drawingMarkKey) =>
    nestedGroupedSquareMeterData[workOrder]?.[drawingMarkKey]?.plotNumber || "-";

  const calculateTotalsForGroup = (workOrder, drawingMarkKey) => {
    const groupData = nestedGroupedSquareMeterData[workOrder]?.[drawingMarkKey]?.data || [];
    return groupData.reduce(
      (totals, item) => ({
        totalMarkLength: totals.totalMarkLength + (Number(item.totalMarkLength) || 0),
      }),
      { totalMarkLength: 0 }
    );
  };

  const MultiSelectDropdown = ({
    label,
    selectedValues,
    options,
    onSelectionChange,
    searchTerm,
    onSearchChange,
    type,
    showDropdown,
    setShowDropdown,
    dropdownRef,
  }) => {
    const [isHovered, setIsHovered] = useState(false);
    const [isFocused, setIsFocused] = useState(false);
    const shouldShowDropdown = showDropdown || isHovered || isFocused;

    return (
      <div
        className="measurement-work-order-group"
        ref={dropdownRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <label>{label}</label>
        <div className="measurement-multi-select-wrapper">
          <div
            className="measurement-multi-select-display"
            onClick={() => setShowDropdown(!showDropdown)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setTimeout(() => setIsFocused(false), 200)}
            tabIndex={0}
          >
            {selectedValues.length === 0 ? "Select..." : `${selectedValues.length} selected`}
            <ChevronDown className="measurement-select-icon" />
          </div>
          {shouldShowDropdown && (
            <div className="measurement-multi-select-dropdown">
              <div className="measurement-dropdown-search">
                <input
                  type="text"
                  placeholder={`Search ${label.toLowerCase()}...`}
                  value={searchTerm}
                  onChange={(e) => onSearchChange(e.target.value)}
                  className="measurement-search-input"
                  onClick={(e) => e.stopPropagation()}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setTimeout(() => setIsFocused(false), 200)}
                />
              </div>
              <label className="measurement-multi-select-option">
                <input
                  type="checkbox"
                  checked={selectedValues.length === getFilteredOptions(type, searchTerm).length}
                  onChange={() => handleMultiSelectChange("select-all", selectedValues, onSelectionChange, type)}
                />
                <span>Select All</span>
              </label>
              {getFilteredOptions(type, searchTerm).map((option) => (
                <label key={option.value} className="measurement-multi-select-option">
                  <input
                    type="checkbox"
                    checked={selectedValues.includes(option.value)}
                    onChange={() => handleMultiSelectChange(option.value, selectedValues, onSelectionChange, type)}
                  />
                  <span>{option.label}</span>
                </label>
              ))}
              {getFilteredOptions(type, searchTerm).length === 0 && searchTerm && (
                <div className="measurement-no-options">No options found</div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        clientNameDropdownRef.current &&
        !clientNameDropdownRef.current.contains(event.target) &&
        vendorDropdownRef.current &&
        !vendorDropdownRef.current.contains(event.target) &&
        workOrderDropdownRef.current &&
        !workOrderDropdownRef.current.contains(event.target) &&
        departmentDropdownRef.current &&
        !departmentDropdownRef.current.contains(event.target) &&
        serviceDescDropdownRef.current &&
        !serviceDescDropdownRef.current.contains(event.target) &&
        raNoDropdownRef.current &&
        !raNoDropdownRef.current.contains(event.target)
      ) {
        setShowClientNameDropdown(false);
        setShowVendorDropdown(false);
        setShowWorkOrderDropdown(false);
        setShowDepartmentDropdown(false);
        setShowServiceDescDropdown(false);
        setShowRaNoDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const renderGroupedTableBody = () => {
    if (!nestedGroupedSquareMeterData || Object.keys(nestedGroupedSquareMeterData).length === 0) {
      return (
        <tr>
          <td colSpan="9" className="measurement-no-data">
            <div className="measurement-no-data-content">
              <Calendar className="measurement-no-data-icon" />
              <span>No square meter pre-fabricated data available</span>
            </div>
          </td>
        </tr>
      );
    }

    const rows = [];
    let globalIndex = 0;
    const workOrders = Object.keys(nestedGroupedSquareMeterData);

    workOrders.forEach((workOrder, workOrderIndex) => {
      const workOrderGroups = nestedGroupedSquareMeterData[workOrder] || {};
      const drawingMarkKeys = Object.keys(workOrderGroups);

      drawingMarkKeys.forEach((drawingMarkKey, groupIndex) => {
        const groupData = workOrderGroups[drawingMarkKey]?.data || [];
        if (groupData.length > 0) {
          if (workOrderIndex > 0 || groupIndex > 0) {
            rows.push(
              <tr key={`empty-1-${workOrder}-${drawingMarkKey}`} className="empty-row">
                <td colSpan="9">&nbsp;</td>
              </tr>,
              <tr key={`empty-2-${workOrder}-${drawingMarkKey}`} className="empty-row">
                <td colSpan="9">&nbsp;</td>
              </tr>
            );
          }

          const firstItem = groupData[0];
          rows.push(
            <tr key={`${workOrder}-${drawingMarkKey}-0`}>
              <td rowSpan={groupData.length}>{getUniqueDrawingNoForGroup(workOrder, drawingMarkKey)}</td>
              <td rowSpan={groupData.length}>{getUniqueMarkNoForGroup(workOrder, drawingMarkKey)}</td>
              <td>{firstItem.eachMarkLength?.toFixed(2) || "0.00"}</td>
              <td>{firstItem.markQty || 0}</td>
              <td>{firstItem.totalMarkLength?.toFixed(2) || "0.00"}</td>
              <td rowSpan={groupData.length}>{getUniqueVehicleNumberForGroup(workOrder, drawingMarkKey)}</td>
              <td rowSpan={groupData.length}>{getUniqueLoadNumberForGroup(workOrder, drawingMarkKey)}</td>
              <td rowSpan={groupData.length}>{getUniquePlotNumberForGroup(workOrder, drawingMarkKey)}</td>
              <td>{firstItem.remarks || ""}</td>
            </tr>
          );
          globalIndex++;

          groupData.slice(1).forEach((item, index) => {
            rows.push(
              <tr key={`${workOrder}-${drawingMarkKey}-${index + 1}`}>
                <td>{item.eachMarkLength?.toFixed(2) || "0.00"}</td>
                <td>{item.markQty || 0}</td>
                <td>{item.totalMarkLength?.toFixed(2) || "0.00"}</td>
                <td>{item.remarks || ""}</td>
              </tr>
            );
            globalIndex++;
          });

          const groupTotals = calculateTotalsForGroup(workOrder, drawingMarkKey);
          rows.push(
            <tr key={`total-${workOrder}-${drawingMarkKey}`} className="measurement-total-row">
              <td colSpan="2"></td>
              <td></td>
              <td></td>
              <td><strong>{groupTotals.totalMarkLength.toFixed(2)}</strong></td>
              <td colSpan="3"></td>
              <td>-</td>
            </tr>
          );
        }
      });
    });

    if (Object.keys(nestedGroupedSquareMeterData).length > 0) {
      const grandTotal = calculateGrandTotal();
      rows.push(
        <tr key="grand-total" style={{ backgroundColor: "white", fontWeight: "bold", borderTop: "3px solid #0ea5e9" }}>
          <td colSpan="4" style={{ textAlign: "right", padding: "15px", fontSize: "14px", fontWeight: "bold" }}>
            TOTAL:
          </td>
          <td style={{ padding: "15px", fontSize: "14px", fontWeight: "bold", color: "#0ea5e9" }}>
            {grandTotal.toFixed(2)}
          </td>
          <td colSpan="3"></td>
          <td>-</td>
        </tr>
      );
    }

    return rows;
  };

  const PreviewModal = () => (
    <div className="measurement-preview-modal-overlay">
      <div className="measurement-preview-modal-content">
        <div className="measurement-preview-modal-header">
          <h3 className="measurement-preview-modal-title">Square Meter Pre Fabricated Report - Preview</h3>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <button className="measurement-preview-download-btn" onClick={handleDownload}>
              <Download size={14} />
              Print
            </button>
            <button className="measurement-preview-close-btn" onClick={() => setShowPreview(false)}>
              ×
            </button>
          </div>
        </div>
        <div className="measurement-preview-content">
          <div className="measurement-preview-report-header">
            <h1 className="measurement-preview-report-title">SQUARE METER PRE FABRICATED REPORT</h1>
            <p className="measurement-preview-report-subtitle">Bellary Infrastructure Pvt Ltd</p>
          </div>
          <div className="measurement-preview-project-info">
            {selectedClientName.length > 0 && (
              <div className="measurement-preview-info-row">
                <span className="measurement-preview-info-label">Client Name:</span>
                <span className="measurement-preview-info-value">{selectedClientName.join(", ")}</span>
              </div>
            )}
            {selectedVendorName.length > 0 && (
              <div className="measurement-preview-info-row">
                <span className="measurement-preview-info-label">Vendor Name:</span>
                <span className="measurement-preview-info-value">{selectedVendorName.join(", ")}</span>
              </div>
            )}
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Service Description:</span>
              <span className="measurement-preview-info-value">{selectedServiceDesc.length > 0 ? selectedServiceDesc.join(", ") : "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Name of Work:</span>
              <span className="measurement-preview-info-value">{nameOfWork || "Square Meter Pre Fabrication"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Department:</span>
              <span className="measurement-preview-info-value">{selectedDepartment.join(", ") || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">RA NO:</span>
              <span className="measurement-preview-info-value">{selectedRANo.join(", ") || "Not Selected"}</span>
            </div>
            <div className="measurement-preview-info-row">
              <span className="measurement-preview-info-label">Work Order & Date:</span>
              <span className="measurement-preview-info-value">{selectedWorkOrder.join(", ") || "Not Selected"} Dt. ${reportDate}</span>
            </div>
          </div>
          <div className="measurement-preview-table-container">
            <table className="measurement-preview-table">
              <thead>
                <tr>
                  <th>Drawing No</th>
                  <th>Mark No</th>
                  <th>Each Mark Length</th>
                  <th>Mark Qty</th>
                  <th>Total Mark Length</th>
                  <th>Vehicle Number</th>
                  <th>Load No</th>
                  <th>Plot Number</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>{renderGroupedTableBody()}</tbody>
            </table>
          </div>
          <div className="measurement-preview-signature">
            <div className="measurement-preview-signature-company">For Bellary Infrastructure Pvt Ltd</div>
            <div className="measurement-preview-signature-line"></div>
            <div className="measurement-preview-signature-text">Authorized Signature</div>
          </div>
        </div>
      </div>
    </div>
  );

  const currentReport = reportBoxes.find((box) => box.id === selectedReport) || reportBoxes[0];

  return (
    <div className="measurement-reports-container">
      <div className="measurement-report-detail-header">
        <button className="measurement-back-button" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back to Reports</span>
        </button>
        <div className="measurement-report-detail-title">
          <div className={`measurement-report-icon ${currentReport?.color}`}>{currentReport?.icon}</div>
          <h2>Square Meter Pre Fabricated Report</h2>
        </div>
      </div>

      <div className="measurement-detail-section">
        <div className="measurement-filter-section">
          <MultiSelectDropdown
            label="Client Name"
            selectedValues={selectedClientName}
            options={clientNameOptions}
            onSelectionChange={setSelectedClientName}
            searchTerm={clientNameSearch}
            onSearchChange={setClientNameSearch}
            type="clientName"
            showDropdown={showClientNameDropdown}
            setShowDropdown={setShowClientNameDropdown}
            dropdownRef={clientNameDropdownRef}
          />
          <MultiSelectDropdown
            label="Vendor Name"
            selectedValues={selectedVendorName}
            options={vendorNameOptions}
            onSelectionChange={setSelectedVendorName}
            searchTerm={vendorNameSearch}
            onSearchChange={setVendorNameSearch}
            type="vendorName"
            showDropdown={showVendorDropdown}
            setShowDropdown={setShowVendorDropdown}
            dropdownRef={vendorDropdownRef}
          />
          <MultiSelectDropdown
            label="Work Order"
            selectedValues={selectedWorkOrder}
            options={workOrderOptions}
            onSelectionChange={setSelectedWorkOrder}
            searchTerm={workOrderSearch}
            onSearchChange={setWorkOrderSearch}
            type="workOrder"
            showDropdown={showWorkOrderDropdown}
            setShowDropdown={setShowWorkOrderDropdown}
            dropdownRef={workOrderDropdownRef}
          />
          <MultiSelectDropdown
            label="Department"
            selectedValues={selectedDepartment}
            options={departmentOptions}
            onSelectionChange={setSelectedDepartment}
            searchTerm={departmentSearch}
            onSearchChange={setDepartmentSearch}
            type="department"
            showDropdown={showDepartmentDropdown}
            setShowDropdown={setShowDepartmentDropdown}
            dropdownRef={departmentDropdownRef}
          />
          <MultiSelectDropdown
            label="Service Description"
            selectedValues={selectedServiceDesc}
            options={serviceDescOptions}
            onSelectionChange={setSelectedServiceDesc}
            searchTerm={serviceDescSearch}
            onSearchChange={setServiceDescSearch}
            type="serviceDesc"
            showDropdown={showServiceDescDropdown}
            setShowDropdown={setShowServiceDescDropdown}
            dropdownRef={serviceDescDropdownRef}
          />
          <MultiSelectDropdown
            label="RA No"
            selectedValues={selectedRANo}
            options={raNoOptions}
            onSelectionChange={setSelectedRANo}
            searchTerm={raNoSearch}
            onSearchChange={setRaNoSearch}
            type="ra"
            showDropdown={showRaNoDropdown}
            setShowDropdown={setShowRaNoDropdown}
            dropdownRef={raNoDropdownRef}
          />
          <div className="measurement-button-group">
            {canShowSearchButton() && (
              <button className="measurement-search-btn" onClick={handleShowTable} disabled={loading}>
                <Search size={12} />
                {loading ? "Loading..." : "Search"}
              </button>
            )}
            {showTable && (
              <button className="measurement-clear-btn" onClick={handleClearSearch}>
                <X size={12} />
                Clear
              </button>
            )}
            {showTable && Object.keys(nestedGroupedSquareMeterData).length > 0 && (
              <button className="measurement-preview-btn" onClick={handlePreview}>
                <Eye size={12} />
                Preview
              </button>
            )}
          </div>
        </div>

        {showTable && getActiveFilters().length > 0 && (
          <div className="measurement-active-filters">
            <div className="measurement-filters-header">
              <Filter size={14} />
              <span>Filters</span>
            </div>
            <div className="measurement-filters-list">
              {getActiveFilters().map((filter, index) => (
                <div key={index} className="measurement-filter-tag">
                  <span className="measurement-filter-label">{filter.label}:</span>
                  <span className="measurement-filter-value">{filter.value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {showTable && (
          <div className="measurement-table-section">
            {tableLoading ? (
              <div className="measurement-loading">
                <div className="measurement-loading-spinner"></div>
                <span>Loading square meter pre-fabricated data...</span>
              </div>
            ) : (
              <>
                <div className="measurement-table-wrapper">
                  <table className="measurement-data-table">
                    <thead>
                      <tr>
                        <th>Drawing No</th>
                        <th>Mark No</th>
                        <th>Each Mark Length</th>
                        <th>Mark Qty</th>
                        <th>Total Mark Length</th>
                        <th>Vehicle Number</th>
                        <th>Load No</th>
                        <th>Plot Number</th>
                        <th>Remarks</th>
                      </tr>
                    </thead>
                    <tbody>{renderGroupedTableBody()}</tbody>
                  </table>
                </div>

                {Object.keys(nestedGroupedSquareMeterData).length > 0 && (
                  <div className="measurement-additional-section">
                    <div className="measurement-form-row">
                      <div className="measurement-input-group">
                        <label>Work Name</label>
                        <input
                          type="text"
                          placeholder="Enter work name"
                          value={nameOfWork}
                          onChange={(e) => setNameOfWork(e.target.value)}
                          className="measurement-text-input"
                        />
                      </div>
                      <div className="measurement-input-group">
                        <label>Date</label>
                        <input
                          type="date"
                          value={reportDate}
                          onChange={(e) => setReportDate(e.target.value)}
                          className="measurement-date-input"
                        />
                      </div>
                    </div>
                    <div className="measurement-signature-section">
                      <p className="measurement-company-name">For Bellary Infrastructure Pvt Ltd</p>
                      <div className="measurement-signature-line"></div>
                      <p className="measurement-signature-text">Authorized Signature</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
      <ToastContainer />
      {showPreview && <PreviewModal />}
    </div>
  );
};

export default ReportTemplateSquareMeterPreFabricatedModule;