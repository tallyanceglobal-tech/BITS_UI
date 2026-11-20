import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdClose, MdDelete, MdSave } from "react-icons/md";
import { FaCheck, FaSearch } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../POEntry Component/PoEntry.css";
import API_NATURAL from "../config/api";
import { IoMdArrowDropdown } from "react-icons/io";
import { MdArrowDropDown } from "react-icons/md";
import { FaUpload } from "react-icons/fa"; 
import { FaFilePdf } from "react-icons/fa";
import api from "../config/apiinstance";

const DATA_MODULE_OPTIONS = ["Fabrication", "Erection", "Alignment", 
  "Painting"];

const createHeaderRow = () => ({
  id: Date.now() + Math.random(),
  workOrder: "",
  plantLocation: "",
  department: "",
  orgId: null,
  workLocation: "",
  workOrderDate: "",
  completionDate: "",
  scrapAllowanceVisiblePercent: "",
  scrapAllowanceInvisiblePercent: "",
  ldApplicable: false,
  rcmApplicable: false,
  gstSelection: "",
  materialIssueType: "",
  workOrderName: "",
})

const createServiceRow = () => ({
  id: Date.now() + Math.random(),
  serNo: "",
  serviceCode: "",
  serviceDesc: "",
  qty: "",
  uom: "",
  dataModule: "",
  rate: "",
  amount: "",
})

const POEntry = ({ onClose }) => {
  const [headerRows, setHeaderRows] = useState([])
  const [formRows, setFormRows] = useState([createHeaderRow()])
  const [serviceFormRows, setServiceFormRows] = useState([createServiceRow()])
  const [loading, setLoading] = useState(false)
  const [serviceLoading, setServiceLoading] = useState(false)
  const [customers, setCustomers] = useState([])
  const [isCustomerLoading, setIsCustomerLoading] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState(null)
  const [customerSearch, setCustomerSearch] = useState("")
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false)
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [savedOrderId, setSavedOrderId] = useState(null)
  const [showMaterialDropdown, setShowMaterialDropdown] = useState(false)
  const [showGstDropdown, setShowGstDropdown] = useState(false)
  const [materialDropdownIndex, setMaterialDropdownIndex] = useState(-1)
  const [gstDropdownIndex, setGstDropdownIndex] = useState(-1)
  const [currentFocusedField, setCurrentFocusedField] = useState(null)
  const [dataModules, setDataModules] = useState(DATA_MODULE_OPTIONS)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [selectedFile, setSelectedFile] = useState(null); 
  const [businessUnits, setBusinessUnits] = useState([]);
  const [showBranchDropdown, setShowBranchDropdown] = useState(false);
  const [branchSearch, setBranchSearch] = useState("");

  const clientDropdownRef = useRef(null)
  const workOrderRef = useRef(null)
  const workLocationRef = useRef(null)
  const departmentRef = useRef(null)
  const workOrderNameRef = useRef(null)
  const workOrderDateRef = useRef(null)
  const completionDateRef = useRef(null)
  const scrapVisibleRef = useRef(null)
  const scrapInvisibleRef = useRef(null)
  const materialIssueRef = useRef(null)
  const gstRef = useRef(null)
  const serviceRefs = useRef({})
  const branchRef = useRef(null)
  const branchDropdownRef = useRef(null)

  const gstOptions = [
    "Select GST",  
    "IGST 0%",
    "IGST 5%",
    "IGST 12%",
    "IGST 18%",
    "IGST 28%",
    "CGST 0% & SGST 0%",
    "CGST 2.5% & SGST 2.5%",
    "CGST 6% & SGST 6%",
    "CGST 9% & SGST 9%",
    "CGST 14% & SGST 14%",
  ]

  const materialIssueOptions = [
    { value: "", label: "Select Type" },
    { value: "with_material", label: "With Material" },
    { value: "without_material", label: "Without Material" },
  ]

  useEffect(() => {
    setFormRows([createHeaderRow()])
    setServiceFormRows([createServiceRow()])
    fetchCustomers()
    fetchDataModules()
    fetchBusinessUnits()
    setTimeout(() => {
      if (clientDropdownRef.current) {
        setShowCustomerDropdown(true)
        setCurrentFocusedField("clientName")
      }
    }, 100)

    document.body.style.overflow = "auto"
    document.documentElement.style.overflow = "auto"

    const handleClickOutside = (event) => {
      if (branchDropdownRef.current && !branchDropdownRef.current.contains(event.target)) {
        setShowBranchDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [])

  const fetchBusinessUnits = async () => {
    try {
       const response = await api.get(`${API_NATURAL.BUSINESS_UNITS}/user/businessunits`)
      setBusinessUnits(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Failed to fetch business units:", error);
      setBusinessUnits([]);
    }
  }

  useEffect(() => {
    if (customerSearch) {
      const filtered = Array.isArray(customers)
        ? customers.filter(
            (customer) =>
              customer.ledgerName.toLowerCase().includes(customerSearch.toLowerCase()) ||
              (customer.contactPersonName &&
                customer.contactPersonName.toLowerCase().includes(customerSearch.toLowerCase())),
          )
        : []
      setFilteredCustomers(filtered)
    } else {
      setFilteredCustomers(Array.isArray(customers) ? customers : [])
    }
  }, [customerSearch, customers])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (showCustomerDropdown && filteredCustomers.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault()
          const nextIndex = Math.min(materialDropdownIndex + 1, filteredCustomers.length - 1)
          setMaterialDropdownIndex(nextIndex)
        } else if (e.key === "ArrowUp") {
          e.preventDefault()
          const prevIndex = Math.max(materialDropdownIndex - 1, 0)
          setMaterialDropdownIndex(prevIndex)
        } else if (e.key === "Enter" && materialDropdownIndex >= 0) {
          e.preventDefault()
          handleCustomerSelect(filteredCustomers[materialDropdownIndex])
        }
      }

      if (showMaterialDropdown && materialIssueOptions.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault()
          const nextIndex = Math.min(materialDropdownIndex + 1, materialIssueOptions.length - 1)
          setMaterialDropdownIndex(nextIndex)
        } else if (e.key === "ArrowUp") {
          e.preventDefault()
          const prevIndex = Math.max(materialDropdownIndex - 1, 0)
          setMaterialDropdownIndex(prevIndex)
        } else if (e.key === "Enter" && materialDropdownIndex >= 0) {
          e.preventDefault()
          handleMaterialIssueSelect(materialIssueOptions[materialDropdownIndex].value)
        }
      }

      if (showGstDropdown && gstOptions.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault()
          const nextIndex = Math.min(gstDropdownIndex + 1, gstOptions.length - 1)
          setGstDropdownIndex(nextIndex)
        } else if (e.key === "ArrowUp") {
          e.preventDefault()
          const prevIndex = Math.max(gstDropdownIndex - 1, 0)
          setGstDropdownIndex(prevIndex)
        } else if (e.key === "Enter" && gstDropdownIndex >= 0) {
          e.preventDefault()
          handleGstSelect(gstOptions[gstDropdownIndex])
        }
      }

      if (showBranchDropdown && businessUnits.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault()
          const nextIndex = Math.min(materialDropdownIndex + 1, businessUnits.length - 1)
          setMaterialDropdownIndex(nextIndex)
        } else if (e.key === "ArrowUp") {
          e.preventDefault()
          const prevIndex = Math.max(materialDropdownIndex - 1, 0)
          setMaterialDropdownIndex(prevIndex)
        } else if (e.key === "Enter" && materialDropdownIndex >= 0) {
          e.preventDefault()
          handleBranchSelect(businessUnits[materialDropdownIndex])
        }
      }

      if (!currentFocusedField || currentFocusedField.startsWith("service_")) {
        return
      }

      if (e.key === "ArrowRight" || e.key === "Tab") {
        handleFieldNavigation("next")
      } else if (e.key === "ArrowLeft") {
        handleFieldNavigation("prev")
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [
    showCustomerDropdown,
    showMaterialDropdown,
    showGstDropdown,
    showBranchDropdown,
    materialDropdownIndex,
    gstDropdownIndex,
    filteredCustomers,
    currentFocusedField,
    businessUnits,
  ])

  const fetchCustomers = async () => {
    try {
      setIsCustomerLoading(true)
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getAllCustomers/details`)
      const data = Array.isArray(response.data) ? response.data : []
      setCustomers(data)
      setFilteredCustomers(data)
    } catch (error) {
      console.error("Error fetching customers:", error)
      setCustomers([])
      setFilteredCustomers([])
    } finally {
      setIsCustomerLoading(false)
    }
  }

  const fetchDataModules = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getDistinctDataModules/details`)
      const modules = Array.isArray(response.data) ? response.data : []
      const validModules = modules.filter((module) => DATA_MODULE_OPTIONS.includes(module))
      const merged = [...DATA_MODULE_OPTIONS, ...validModules]
      setDataModules(Array.from(new Set(merged)))
    } catch (error) {
      console.error("Error fetching data modules:", error)
      setDataModules(DATA_MODULE_OPTIONS)
    }
  }

  const handleFieldNavigation = (direction) => {
    const fieldOrder = [
      "clientName",
      "workOrder",
      "workLocation",
      "department",
      "workOrderName",
      "workOrderDate",
      "completionDate",
      "scrapVisible",
      "scrapInvisible",
      "materialIssue",
      "gst",
      "serviceSerialNo",
    ]
    const currentIndex = fieldOrder.indexOf(currentFocusedField)
    if (currentIndex === -1) return
    const nextIndex =
      direction === "next"
        ? currentIndex < fieldOrder.length - 1
          ? currentIndex + 1
          : 0
        : currentIndex > 0
          ? currentIndex - 1
          : fieldOrder.length - 1
    focusField(fieldOrder[nextIndex])
  }

  const focusField = (fieldName) => {
    setCurrentFocusedField(fieldName)
    if (fieldName === "clientName") {
      setShowCustomerDropdown(true)
    } else if (fieldName === "workOrder") {
      workOrderRef.current?.focus()
    } else if (fieldName === "workLocation") {
      workLocationRef.current?.focus()
    } else if (fieldName === "department") {
      departmentRef.current?.focus()
    } else if (fieldName === "workOrderName") {
      workOrderNameRef.current?.focus()
    } else if (fieldName === "workOrderDate") {
      workOrderDateRef.current?.focus()
    } else if (fieldName === "completionDate") {
      completionDateRef.current?.focus()
    } else if (fieldName === "scrapVisible") {
      scrapVisibleRef.current?.focus()
    } else if (fieldName === "scrapInvisible") {
      scrapInvisibleRef.current?.focus()
    } else if (fieldName === "materialIssue") {
      setShowMaterialDropdown(true)
      setMaterialDropdownIndex(0)
    } else if (fieldName === "gst") {
      if (!formRows[0]?.rcmApplicable) {
        setShowGstDropdown(true)
        setGstDropdownIndex(0)
      }
    } else if (fieldName === "serviceSerialNo" && serviceFormRows.length > 0) {
      const firstServiceRef = serviceRefs.current[`${serviceFormRows[0].id}_serNo`]
      firstServiceRef?.focus()
      setCurrentFocusedField("service_serNo")
    }
  }

  const handleFormInputChange = (rowId, e) => {
    const { name, value, type, checked } = e.target
    setFormRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [name]: type === "checkbox" ? checked : value }
          if (name === "rcmApplicable" && checked) {
            updatedRow.gstSelection = ""
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  const handleServiceInputChange = (rowId, e) => {
    const { name, value } = e.target
    setServiceFormRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [name]: value }
          if (name === "qty" || name === "rate") {
            const qty = Number.parseFloat(name === "qty" ? value : updatedRow.qty) || 0
            const rate = Number.parseFloat(name === "rate" ? value : updatedRow.rate) || 0
            updatedRow.amount = (qty * rate).toFixed(2)
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  const handleServiceKeyDown = (e, rowId, fieldName) => {
    const fieldOrder = ["serNo", "serviceCode", "serviceDesc", "qty", "uom", "dataModule", "rate"]
    const currentIndex = fieldOrder.indexOf(fieldName)
    const currentRowIndex = serviceFormRows.findIndex((row) => row.id === rowId)

    if (e.key === "Enter" || e.key === "Tab" || e.key === "ArrowRight") {
      e.preventDefault()
      if (fieldName === "rate" && e.key === "Enter") {
        const currentRow = serviceFormRows[currentRowIndex]
        const hasValidInput =
          currentRow.serNo ||
          currentRow.serviceCode ||
          currentRow.serviceDesc ||
          currentRow.qty ||
          currentRow.uom ||
          currentRow.dataModule ||
          currentRow.rate
        if (hasValidInput) {
          const newRow = createServiceRow()
          setServiceFormRows((prev) => [...prev, newRow])
          setTimeout(() => {
            const newRowRef = serviceRefs.current[`${newRow.id}_serNo`]
            newRowRef?.focus()
            setCurrentFocusedField("service_serNo")
          }, 100)
        }
      } else if (currentIndex < fieldOrder.length - 1) {
        const nextField = fieldOrder[currentIndex + 1]
        const nextRef = serviceRefs.current[`${rowId}_${nextField}`]
        nextRef?.focus()
        setCurrentFocusedField(`service_${nextField}`)
      } else if (currentRowIndex < serviceFormRows.length - 1) {
        const nextRowId = serviceFormRows[currentRowIndex + 1].id
        const nextRef = serviceRefs.current[`${nextRowId}_serNo`]
        nextRef?.focus()
        setCurrentFocusedField("service_serNo")
      }
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      if (currentIndex > 0) {
        const prevField = fieldOrder[currentIndex - 1]
        const prevRef = serviceRefs.current[`${rowId}_${prevField}`]
        prevRef?.focus()
        setCurrentFocusedField(`service_${prevField}`)
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      if (currentRowIndex < serviceFormRows.length - 1) {
        const nextRowId = serviceFormRows[currentRowIndex + 1].id
        const nextRef = serviceRefs.current[`${nextRowId}_${fieldName}`]
        nextRef?.focus()
        setCurrentFocusedField(`service_${fieldName}`)
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      if (currentRowIndex > 0) {
        const prevRowId = serviceFormRows[currentRowIndex - 1].id
        const prevRef = serviceRefs.current[`${prevRowId}_${fieldName}`]
        prevRef?.focus()
        setCurrentFocusedField(`service_${fieldName}`)
      }
    }
  }

  const handleUnitPriceKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault()
    }
  }

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer.ledgerName)
    setSelectedCustomerId(customer.id)
    setShowCustomerDropdown(false)
    setCustomerSearch("")
    setMaterialDropdownIndex(-1)
    setFormRows((prev) => prev.map((row) => ({ ...row, plantLocation: customer.ledgerName })))
    setTimeout(() => {
      workOrderRef.current?.focus()
      setCurrentFocusedField("workOrder")
    }, 100)
  }

  const handleMaterialIssueSelect = (value) => {
    setFormRows((prev) => prev.map((row) => ({ ...row, materialIssueType: value })))
    setShowMaterialDropdown(false)
    setMaterialDropdownIndex(-1)
    setTimeout(() => {
      if (!formRows[0]?.rcmApplicable) {
        setShowGstDropdown(true)
        setGstDropdownIndex(0)
        setCurrentFocusedField("gst")
      }
    }, 100)
  }

 const handleGstSelect = (value) => {
  setFormRows((prev) =>
    prev.map((row) => ({
      ...row,
      gstSelection: value === "Select GST" ? "" : value, // clear GST if placeholder selected
      // Enable RCM only if GST is actually cleared
      rcmApplicable: value === "Select GST" ? row.rcmApplicable : false,
    }))
  );

  setShowGstDropdown(false);
  setGstDropdownIndex(-1);

  setTimeout(() => {
    if (serviceFormRows.length > 0) {
      const firstServiceRef = serviceRefs.current[`${serviceFormRows[0].id}_serNo`];
      firstServiceRef?.focus();
      setCurrentFocusedField("service_serNo");
    }
  }, 100);
};

 const handleBranchSelect = (item) => {
  setFormRows(prev =>
    prev.map(row => ({
      ...row,
      workLocation: item.name,            
      orgId: item.orgId                  
    }))
  );
  setShowBranchDropdown(false);
  setBranchSearch("");
  setTimeout(() => {
    departmentRef.current?.focus();
    setCurrentFocusedField("department");
  }, 100);
};

  const showSuccessToast = (message) => {
    toast.success(
      <div className="AOsuccessToastKI">
        <FaCheck className="AOtoastIconKI" />
        <span className="AOtoastTextKI">{message}</span>
      </div>,
      {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        className: "AOcustomToastKI",
      },
    )
  }

  const parseGSTRate = (gstSelection) => {
    if (!gstSelection) return 0
    const matches = gstSelection.match(/(\d+(?:\.\d+)?)/g)
    if (!matches) return 0
    if (gstSelection.includes("CGST") && gstSelection.includes("SGST")) {
      return matches.length >= 2
        ? Number.parseFloat(matches[0]) + Number.parseFloat(matches[1])
        : Number.parseFloat(matches[0]) * 2
    }
    return Number.parseFloat(matches[0])
  }

  const calculateServiceLineGST = (serviceRow, gstSelection, rcmApplicable) => {
    if (rcmApplicable || !gstSelection || !serviceRow.amount) {
      const amount = Number.parseFloat(serviceRow.amount) || 0
      return {
        gstType: null,
        subTotal: amount,
        cgstTotal: 0,
        sgstTotal: 0,
        totalIncGst: amount,
      }
    }
    const subTotal = Number.parseFloat(serviceRow.amount) || 0
    const gstRate = parseGSTRate(gstSelection)
    let cgstTotal = 0
    let sgstTotal = 0
    let totalIncGst = subTotal
    if (gstSelection.includes("CGST") && gstSelection.includes("SGST")) {
      const halfRate = gstRate / 2
      cgstTotal = (subTotal * halfRate) / 100
      sgstTotal = (subTotal * halfRate) / 100
      totalIncGst = subTotal + cgstTotal + sgstTotal
    } else {
      const gstAmount = (subTotal * gstRate) / 100
      totalIncGst = subTotal + gstAmount
    }
    return {
      gstType: gstSelection,
      subTotal,
      cgstTotal,
      sgstTotal,
      totalIncGst,
    }
  }

  const validateMandatoryFields = () => {
    try {
      if (!selectedCustomer) return false
      const row = formRows[0]
      if (!row) return false

      const required = [
        row.workOrder,
        row.workLocation,
        row.department,
        row.workOrderName,
        row.workOrderDate,
        row.completionDate,
        row.scrapAllowanceVisiblePercent,
        row.scrapAllowanceInvisiblePercent,
        row.materialIssueType,
      ]

      if (!row.rcmApplicable && !row.gstSelection) {
        required.push(row.gstSelection)
      }

      if (required.some((field) => !field || field === "")) return false

      const filledServices = serviceFormRows.filter(
        (r) => r.serNo || r.serviceCode || r.serviceDesc || r.qty || r.uom || r.dataModule || r.rate,
      )

      if (filledServices.length === 0) return false

      return filledServices.every(
        (r) => r.serNo && r.serviceCode && r.serviceDesc && r.qty && r.uom && r.dataModule && r.rate,
      )
    } catch (err) {
      console.error(err)
      return false
    }
  }

   const handleSaveBoth = async () => {
  if (loading || serviceLoading) return;
  if (!validateMandatoryFields()) {
    toast.error("Please fill all mandatory fields marked with *");
    return;
  }

  let localSavedOrderId = null;
  let localWorkOrderNo = null;

  try {
    setLoading(true);
    setServiceLoading(true);

    const savedHeaders = [];
    const currentFormRow = { ...formRows[0] };

    // === STEP 1: Save Header with Optional File ===
    const formData = new FormData();
    formData.append("headerDto", new Blob([JSON.stringify({
      workOrder: currentFormRow.workOrder,
      workOrderName: currentFormRow.workOrderName,
      plantLocation: currentFormRow.plantLocation,
      department: currentFormRow.department,
      workLocation: currentFormRow.workLocation,
        orgId: currentFormRow.orgId,
      workOrderDate: currentFormRow.workOrderDate,
      completionDate: currentFormRow.completionDate,
      scrapAllowanceVisiblePercent: currentFormRow.scrapAllowanceVisiblePercent,
      scrapAllowanceInvisiblePercent: currentFormRow.scrapAllowanceInvisiblePercent,
      ldApplicable: currentFormRow.ldApplicable,
      rcmApplicable: currentFormRow.rcmApplicable,
      gstSelection: currentFormRow.gstSelection,
      materialIssueType: currentFormRow.materialIssueType,
    })], { type: "application/json" }));

    if (selectedFile) {
      formData.append("file", selectedFile);
    }

 const headerResponse = await api.post(
  `${API_NATURAL.API_POENTRY_URL}/createBitsHeader/details`,
  formData,
  { headers: { "Content-Type": "multipart/form-data" } }
);

const responseData = headerResponse.data;

// Extract orderId safely (handles both camelCase and snake_case if needed)
localSavedOrderId = responseData.orderId || responseData.order_id;
localWorkOrderNo = responseData.workOrder || responseData.work_order;

if (!localSavedOrderId) {
  throw new Error("Header saved but no orderId returned from server");
}

console.log("Header saved successfully with orderId:", localSavedOrderId);
    // === STEP 2: Save Service Lines ===
    const validServiceRows = serviceFormRows.filter(
      (row) =>
        row.serNo || row.serviceCode || row.serviceDesc || row.qty || row.uom || row.dataModule || row.rate
    );

    if (validServiceRows.length > 0) {
      const serviceData = validServiceRows.map((row) => {
        const gstCalc = calculateServiceLineGST(row, currentFormRow.gstSelection, currentFormRow.rcmApplicable);
        return {
          serNo: row.serNo ? String(row.serNo) : null,
          serviceCode: row.serviceCode,
          serviceDesc: row.serviceDesc,
          qty: row.qty ? Number.parseFloat(row.qty) : null,
          uom: row.uom,
          dataModule: row.dataModule,
          unitPrice: row.rate ? Number.parseFloat(row.rate) : null,
          totalPrice: row.amount ? Number.parseFloat(row.amount) : null,
          workOrderRef: localWorkOrderNo,
          gstType: gstCalc.gstType,
          subTotal: gstCalc.subTotal,
          cgstTotal: gstCalc.cgstTotal,
          sgstTotal: gstCalc.sgstTotal,
          totalIncGst: gstCalc.totalIncGst,
        };
      });

      await api.post(
        `${API_NATURAL.API_POENTRY_URL}/createMultipleBitsLines/details?orderId=${localSavedOrderId}`,
        serviceData,
        { headers: { "Content-Type": "application/json" } }
      );
    }

    // === STEP 3: Link Customer (Only if needed) ===
    if (selectedCustomer && selectedCustomerId && localSavedOrderId) {
      await api.put(
        `${API_NATURAL.API_POENTRY_URL}/updateCustomer/details`,
        null,
        { params: { orderId: localSavedOrderId, customerId: selectedCustomerId } }
      );
    }

    // === SUCCESS: Only NOW reset form ===
    showSuccessToast("Work Order & Service Lines saved successfully!");
    
    // Reset form ONLY after success
    setFormRows([createHeaderRow()]);
    setServiceFormRows([createServiceRow()]);
    setSelectedCustomer("");
    setSelectedCustomerId(null);
    setSavedOrderId(null); // optional, since we use local

  } catch (error) {
    console.error("Save failed:", error);
    toast.error("Failed to save: " + (error.response?.data?.message || error.message));
  } finally {
    setLoading(false);
    setServiceLoading(false);
  }
};

  const handleRemoveServiceRow = (rowId) => {
    if (serviceFormRows.length > 1) {
      setServiceFormRows((prev) => prev.filter((row) => row.id !== rowId))
    }
  }

  const handleCancel = () => {
  if (loading || serviceLoading) {
    toast.warn("Please wait until saving is complete.");
    return;
  }
  if (onClose) onClose();
};

  const serviceTotal = serviceFormRows.reduce((sum, row) => {
    const amount = Number.parseFloat(row.amount) || 0
    return sum + amount
  }, 0)

  const calculateGST = () => {
    const currentFormRow = formRows[0]
    if (!currentFormRow || currentFormRow.rcmApplicable || !currentFormRow.gstSelection || serviceTotal === 0) {
      return { gstAmount: 0, totalWithGst: serviceTotal, gstBreakdown: null }
    }
    const gstRate = parseGSTRate(currentFormRow.gstSelection)
    const gstAmount = (serviceTotal * gstRate) / 100
    const totalWithGst = serviceTotal + gstAmount
    let gstBreakdown = null
    if (currentFormRow.gstSelection.includes("CGST") && currentFormRow.gstSelection.includes("SGST")) {
      const halfRate = gstRate / 2
      gstBreakdown = {
        cgst: (serviceTotal * halfRate) / 100,
        sgst: (serviceTotal * halfRate) / 100,
      }
    }
    return { gstAmount, totalWithGst, gstBreakdown }
  }

  const isSaveDisabled = () => loading || serviceLoading || !validateMandatoryFields()
  const { gstAmount, totalWithGst, gstBreakdown } = calculateGST()

  return (
    <div className="AOelephantKI">
      <div className="AOlionKI">
        <div className="AOtigerKI">
          <h3>Work Order Entry Form</h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
  <button 
    className="AOcheetahKI AOattachBtnKI no-animation" 
    onClick={() => document.getElementById("fileInput").click()}
    disabled={loading || serviceLoading}
    title="Attach File (Optional)"
    style={{
      display: "flex",
      alignItems: "center",
      gap: "6px",
    }}
  >
    <FaUpload />
    <span>{selectedFile ? "Change File" : "Attach"}</span>
    <input
      id="fileInput"
      type="file"
      onChange={(e) => {
        const file = e.target.files[0];
        if (file) {
          setSelectedFile(file);
          toast.success(`File selected: ${file.name}`);
        }
      }}
      style={{ display: "none" }}
      accept="*/*"
    />
  </button>

  {selectedFile && (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "8px 12px",
        backgroundColor: "#e6f4ea",
        borderRadius: "6px",
        border: "1px solid #b7e4c7",
        fontSize: "14px",
        color: "#2d6a4f",
        maxWidth: "250px",
      }}
    >
      <FaFilePdf style={{ color: "#2d6a4f", flexShrink: 0 }} />
      <span
        style={{
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
        title={selectedFile.name}
      >
        {selectedFile.name}
      </span>
      <button
        onClick={() => {
          setSelectedFile(null);
          document.getElementById("fileInput").value = "";
          toast.info("File removed");
        }}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#2d6a4f",
          padding: "2px",
          marginLeft: "4px",
        }}
        title="Remove file"
      >
        <MdClose size={18} />
      </button>
    </div>
  )}
</div>
          
        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
        
          <button 
           type="button"   
  className="AOcheetahKI AOsaveBtnKI no-animation" 
  onClick={handleSaveBoth} 
  disabled={isSaveDisabled()}
>
  {loading || serviceLoading ? (
    <>
      <AiOutlineLoading3Quarters className="spin-icon" />
      <span>Saving...</span>
    </>
  ) : (
    <>
      <MdSave />
      <span>Save work order</span>
    </>
  )}
</button>

         <button className="AOcancelButtonKI no-animation" onClick={handleCancel}>
  <MdClose />
  <span>Back</span>
</button>

        </div>
      </div>

      <div className="AOformSectionKI">
        <div className="AOformHeaderKI">
          <h4>Work Order Entry</h4>
        </div>
        {formRows.map((formData) => (
          <div key={formData.id} className="AOformGridKI">
            <div className="AOformRowKI">
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  Client Name <span style={{ color: "red" }}>*</span>
                </label>
                <div className="customer-dropdown-container" style={{ position: "relative", width: "100%" }}>
                  <div
                    ref={clientDropdownRef}
                    className="customer-dropdown-header"
                    onClick={() => {
                      setShowCustomerDropdown(!showCustomerDropdown)
                      setCurrentFocusedField("clientName")
                    }}>
                    <span>{selectedCustomer || "Select Client Name"}</span>
                    <span style={{ fontSize: "12px", color: "#a0aec0" }}><MdArrowDropDown/></span>
                  </div>
                  {showCustomerDropdown && (
                    <div className="newly-drop-down-paste">
                      <div style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <div style={{ position: "relative", flex: 1 }}>
                            <FaSearch
                              style={{
                                position: "absolute",
                                left: "10px",
                                top: "50%",
                                transform: "translateY(-50%)",
                                color: "#a0aec0",
                                fontSize: "12px",
                              }}
                            />
                            <input
                              type="text"
                              placeholder="Search customers..."
                              value={customerSearch}
                              onChange={(e) => setCustomerSearch(e.target.value)}
                              style={{
                                width: "100%",
                                padding: "8px 8px 8px 30px",
                                border: "1px solid #e2e8f0",
                                borderRadius: "6px",
                                fontSize: "14px",
                                outline: "none",
                              }}
                              autoFocus
                            />
                          </div>
                          <button className="button-add-new-page"
                            onClick={() => window.open("/client/management", "_blank")}>
                            + Add
                          </button>
                        </div>
                      </div>
                      <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                        {isCustomerLoading ? (
                          <div style={{ padding: "12px 16px", color: "#666" }}>Loading customers...</div>
                        ) : Array.isArray(filteredCustomers) && filteredCustomers.length > 0 ? (
                          filteredCustomers.map((customer, index) => (
                            <div className="customer-id-paste"
                              key={customer.id}
                              onClick={() => handleCustomerSelect(customer)}
                              style={{backgroundColor: index === materialDropdownIndex ? "#e6f3ff" : "white",
                              }}
                            >
                              <div style={{ fontWeight: 500 }}>{customer.ledgerName}</div>
                              {customer.contactPersonName && (
                                <div style={{ fontSize: "12px", color: "#666" }}>{customer.contactPersonName}</div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div style={{ padding: "12px 16px", color: "#666" }}>No customers found</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  Work Order Number <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  ref={workOrderRef}
                  type="text"
                  name="workOrder"
                  value={formData.workOrder}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  onFocus={() => setCurrentFocusedField("workOrder")}
                  className="AOformInputKI"
                  placeholder="Enter Work Order"
                  style={{ border: "2px solid #d1d5db" }}
                />
              </div>
            </div>

            <div className="AOformRowKI">
              <div className="AOformFieldKI">
  <label className="AOformLabelKI">
    Branch Name <span style={{ color: "red" }}>*</span>
  </label>
  <div style={{ position: "relative" }}>
    <input
      ref={workLocationRef}
      type="text"
      name="workLocation"
      value={formData.workLocation}
      onChange={(e) => handleFormInputChange(formData.id, e)}
      onFocus={() => {
        setCurrentFocusedField("workLocation");
        setShowBranchDropdown(true);
        setBranchSearch(formData.workLocation);
      }}
      onClick={() => setShowBranchDropdown(true)}
      className="AOformInputKI"
      placeholder="Enter or Select Branch Name"
      style={{ 
        border: "2px solid #d1d5db", 
        padding: "10px 40px 10px 10px", 
        width: "100%",
        maxWidth: "580px"
      }}
    />
    <MdArrowDropDown
      style={{
        position: "absolute",
        right: "10px",
        top: "50%",
        transform: "translateY(-50%)",
        pointerEvents: "none",
        color: "#666",
        fontSize: "20px"
      }}
    />
    {showBranchDropdown && (
      <div 
        ref={branchDropdownRef}
      >
        <div style={{ padding: "8px", borderBottom: "1px solid #e2e8f0" }}>
          <input
            type="text"
            value={branchSearch}
            onChange={(e) => setBranchSearch(e.target.value)}
            placeholder="Search branches..."         
            autoFocus
          />
        </div>
        {businessUnits
          .filter(item => 
            item.display.toLowerCase().includes(branchSearch.toLowerCase())
          )
          .map((item, index) => (
            <div
              key={index}
              onClick={() => handleBranchSelect(item)}
              style={{
                padding: "10px 16px",
                cursor: "pointer",
                backgroundColor: index === materialDropdownIndex ? "#e6f3ff" : "white",
                fontSize: "14px",
                display: "flex",
                justifyContent: "space-between"
              }}
            >
              <span>{item.name}</span>
              <span style={{ color: "#666", fontSize: "12px" }}>{item.orgId}</span>
            </div>
          ))}
        {businessUnits.filter(item => 
          item.display.toLowerCase().includes(branchSearch.toLowerCase())
        ).length === 0 && branchSearch && (
          <div style={{ padding: "10px 16px", color: "#666", fontSize: "14px" }}>
            No matching branches — type to use custom name
          </div>
        )}
      </div>
    )}
  </div>
</div>
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  Department <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  ref={departmentRef}
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  onFocus={() => setCurrentFocusedField("department")}
                  className="AOformInputKI"
                  placeholder="Enter Department"
                  style={{ border: "2px solid #d1d5db" }}
                />
              </div>
            </div>

            <div className="AOformRowKI">
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  Name of Work <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  ref={workOrderNameRef}
                  type="text"
                  name="workOrderName"
                  value={formData.workOrderName}
                  onChange={(e) => handleFormInputChange(formData.id, e)}
                  onFocus={() => setCurrentFocusedField("workOrderName")}
                  className="AOformInputKI"
                  placeholder="Enter Name of Work"
                  style={{ border: "2px solid #d1d5db" }}
                />
              </div>
              <div className="AOformFieldKI"></div>
            </div>

            <div className="AOformRowKI">
              <div className="AOformFieldKI">
  <label className="AOformLabelKI">
    Work Order Date <span style={{ color: "red" }}>*</span>
  </label>
  <input
    ref={workOrderDateRef}
    type="date"
    name="workOrderDate"
    value={formData.workOrderDate}
    onChange={(e) => handleFormInputChange(formData.id, e)}
    onFocus={() => setCurrentFocusedField("workOrderDate")}
    onClick={(e) => {
      e.target.showPicker?.();
    }}
    className="AOformInputKI"
    style={{ border: "2px solid #d1d5db", cursor: "pointer" }}
  />
</div>
<div className="AOformFieldKI">
  <label className="AOformLabelKI">
    Completion Date <span style={{ color: "red" }}>*</span>
  </label>
  <input
    ref={completionDateRef}
    type="date"
    name="completionDate"
    value={formData.completionDate}
    onChange={(e) => handleFormInputChange(formData.id, e)}
    onFocus={() => setCurrentFocusedField("completionDate")}
    onClick={(e) => {
      e.target.showPicker?.();  
    }}
    className="AOformInputKI"
    style={{ border: "2px solid #d1d5db", cursor: "pointer" }}
  />
</div>
            </div>

            <div className="AOformRowKI">
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  Scrap Allowance Visible % <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  ref={scrapVisibleRef}
                  type="number"
                  name="scrapAllowanceVisiblePercent"
                  value={formData.scrapAllowanceVisiblePercent}
                  onChange={(e) => {
                    const val = e.target.value
                    if (val === "" || (Number(val) >= 0 && Number(val) <= 100)) {
                      handleFormInputChange(formData.id, e)
                    }
                  }}
                  onFocus={() => setCurrentFocusedField("scrapVisible")}
                  onKeyDown={(e) => e.key === "-" && e.preventDefault()}
                  className="AOformInputKI"
                  placeholder="Enter Visible Scrap %"
                  min="0"
                  max="100"
                  style={{ border: "2px solid #d1d5db" }}
                />
              </div>
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  Scrap Allowance Invisible % <span style={{ color: "red" }}>*</span>
                </label>
                <input
                  ref={scrapInvisibleRef}
                  type="number"
                  name="scrapAllowanceInvisiblePercent"
                  value={formData.scrapAllowanceInvisiblePercent}
                  onChange={(e) => {
                    const val = e.target.value
                    if (val === "" || (Number(val) >= 0 && Number(val) <= 100)) {
                      handleFormInputChange(formData.id, e)
                    }
                  }}
                  onFocus={() => setCurrentFocusedField("scrapInvisible")}
                  onKeyDown={(e) => e.key === "-" && e.preventDefault()}
                  className="AOformInputKI"
                  placeholder="Enter Invisible Scrap %"
                  min="0"
                  max="100"
                  style={{ border: "2px solid #d1d5db" }}
                />
              </div>
            </div>

            <div className="AOformRowKI">
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  Material Issue Type <span style={{ color: "red" }}>*</span>
                </label>
                <div style={{ position: "relative" }}>
                  <div
                    ref={materialIssueRef}
                    onClick={() => {
                      setShowMaterialDropdown(!showMaterialDropdown)
                      setMaterialDropdownIndex(0)
                      setCurrentFocusedField("materialIssue")
                    }} className="show-material-issue-paste">
                    <span>
                      {materialIssueOptions.find((opt) => opt.value === formData.materialIssueType)?.label ||
                        "Select Type"}
                    </span>
                    <span style={{ fontSize: "12px", color: "#a0aec0" }}><MdArrowDropDown/></span>
                  </div>
                  {showMaterialDropdown && (
                    <div className="show-material-drop-down">
                      {materialIssueOptions.slice(1).map((option, index) => (
                        <div
                          key={option.value}
                          onClick={() => handleMaterialIssueSelect(option.value)}
                          style={{
                            padding: "12px 16px",
                            cursor: "pointer",
                            fontSize: "14px",
                            backgroundColor: index === materialDropdownIndex ? "#e6f3ff" : "white",
                          }}
                        >
                          {option.label}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">LD Applicable</label>
                <div className="AOcheckboxContainerKI">
                  <input
                    type="checkbox"
                    name="ldApplicable"
                    checked={formData.ldApplicable}
                    onChange={(e) => handleFormInputChange(formData.id, e)}
                    className="AOformCheckboxKI"
                  />
                  <span className="AOcheckboxLabelKI">Yes</span>
                </div>
              </div>
            </div>

            <div className="AOformRowKI">
             <div className="AOformFieldKI">
  <label className="AOformLabelKI">RCM Applicable</label>
  <div className="AOcheckboxContainerKI">
    <input
      type="checkbox"
      name="rcmApplicable"
      checked={formRows[0]?.rcmApplicable}
      onChange={(e) => handleFormInputChange(formRows[0].id, e)}
      disabled={!!formRows[0]?.gstSelection}  
      className="AOformCheckboxKI"
    />
    <span className="AOcheckboxLabelKI">Yes</span>
  </div>
</div>
              <div className="AOformFieldKI">
                <label className="AOformLabelKI">
                  GST {!formData.rcmApplicable && <span style={{ color: "red" }}>*</span>}
                </label>
                <div style={{ position: "relative" }}>
                  <div
                    ref={gstRef}
                    onClick={() => {
                      if (!formData.rcmApplicable) {
                        setShowGstDropdown(!showGstDropdown)
                        setGstDropdownIndex(0)
                        setCurrentFocusedField("gst")
                      }
                    }}
                    style={{
                      background: formData.rcmApplicable ? "#f5f5f5" : "white",
                      border: "2px solid #d1d5db",
                      borderRadius: "6px",
                      padding: "12px 16px",
                      cursor: formData.rcmApplicable ? "not-allowed" : "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "14px",
                      minHeight: "48px",
                      opacity: formData.rcmApplicable ? 0.6 : 1,
                    }}
                  >
                    <span>{formData.gstSelection || "Select GST"}</span>
                    <span style={{ fontSize: "12px", color: "#a0aec0" }}><MdArrowDropDown/></span>
                  </div>
                 {showGstDropdown && !formRows[0]?.rcmApplicable && (
  <div className="applicatable-check-paste">
    {gstOptions.map((option, index) => (
      <div
        key={option}
        onClick={() => handleGstSelect(option)}
        style={{
          padding: "12px 16px",
          cursor: "pointer",
          fontSize: "14px",
          backgroundColor: index === gstDropdownIndex ? "#e6f3ff" : "white",
          color: option === "Select GST" ? "#888" : "black",
          fontStyle: option === "Select GST" ? "italic" : "normal",
        }}
      >
        {option}
      </div>
    ))}
  </div>
)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="AOzebraKI AOserviceSectionKI">
        <div className="AOhippoKI">
          <div className="AOrhinoKI">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
              <h4 style={{ margin: 0, fontSize: "18px", fontWeight: 600, color: "#2c3e50" }}>
                Service Order ({serviceFormRows.length} items)
              </h4>
            </div>
          </div>
        </div>
      </div>

      <div className="AOleopardKI">
        <table className="AOlynxKI">
          <thead>
            <tr>
              <th>Service #</th>
              <th>Serial No *</th>
              <th>Service Code *</th>
              <th>Service Description *</th>
              <th>QTY *</th>
              <th>UOM *</th>
              <th>Data Module *</th>
              <th>Unit Price *</th>
              <th>Total Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {serviceFormRows.map((formData, index) => (
              <tr key={formData.id} className="AObearKI">
                <td>
                  <div className="AOwolfKI">
                    <span style={{ fontSize: "12px", color: "#666" }}>{index + 1}</span>
                  </div>
                </td>
                <td>
                  <input
                    ref={(el) => (serviceRefs.current[`${formData.id}_serNo`] = el)}
                    type="number"
                    name="serNo"
                    value={formData.serNo}
                    onChange={(e) => {
                      const val = e.target.value
                      if (val === "" || Number(val) >= 0) {
                        handleServiceInputChange(formData.id, e)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-") e.preventDefault()
                      handleServiceKeyDown(e, formData.id, "serNo")
                    }}
                    onFocus={() => setCurrentFocusedField("service_serNo")}
                    className="AOfoxKI"
                    placeholder="Serial No"
                    style={{ border: "2px solid #d1d5db" }}
                  />
                </td>
                <td>
                  <input
                    ref={(el) => (serviceRefs.current[`${formData.id}_serviceCode`] = el)}
                    type="text"
                    name="serviceCode"
                    value={formData.serviceCode}
                    onChange={(e) => handleServiceInputChange(formData.id, e)}
                    onKeyDown={(e) => handleServiceKeyDown(e, formData.id, "serviceCode")}
                    className="AOfoxKI"
                    placeholder="Service Code"
                    style={{ border: "2px solid #d1d5db" }}
                  />
                </td>
                <td>
                  <input
                    ref={(el) => (serviceRefs.current[`${formData.id}_serviceDesc`] = el)}
                    type="text"
                    name="serviceDesc"
                    value={formData.serviceDesc}
                    onChange={(e) => handleServiceInputChange(formData.id, e)}
                    onKeyDown={(e) => handleServiceKeyDown(e, formData.id, "serviceDesc")}
                    className="AOfoxKI"
                    placeholder="Service Description"
                    style={{ border: "2px solid #d1d5db" }}
                  />
                </td>
                <td>
                  <input
                    ref={(el) => (serviceRefs.current[`${formData.id}_qty`] = el)}
                    type="number"
                    name="qty"
                    value={formData.qty}
                    onChange={(e) => {
                      const val = e.target.value
                      if (val === "" || Number(val) >= 0) {
                        handleServiceInputChange(formData.id, e)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-") e.preventDefault()
                      handleServiceKeyDown(e, formData.id, "qty")
                    }}
                    className="AOfoxKI"
                    placeholder="QTY"
                    min="0"
                    step="0.01"
                    style={{ border: "2px solid #d1d5db" }}
                  />
                </td>
                <td>
                  <select
                    ref={(el) => (serviceRefs.current[`${formData.id}_uom`] = el)}
                    name="uom"
                    value={formData.uom}
                    onChange={(e) => handleServiceInputChange(formData.id, e)}
                    onKeyDown={(e) => handleServiceKeyDown(e, formData.id, "uom")}
                    className="AOfoxKI"
                    style={{ border: "2px solid #d1d5db" }}
                  >
                    <option value="">SELECT UOM</option>
                    <option value="MT">MT</option>
                    <option value="KG">KG</option>
                    <option value="MTR">MTR</option>
                    <option value="RM">RM</option>
                    <option value="INM">INM</option>
                    <option value="SQM">SQM</option>
                    <option value="CUM">CUM</option>
                    <option value="NOS">NOS</option>
                    <option value="EA">EA</option>
                    <option value="DAY">DAY</option>
                    <option value="MNT">MNT</option>
                  </select>
                </td>
                <td>
                  <div className={`matrix-dropdown-container ${openDropdown === formData.id ? "open" : ""}`}>
                    <div
                      className="matrix-dropdown-selected"
                      onClick={() => setOpenDropdown(openDropdown === formData.id ? null : formData.id)}
                    >
                      {formData.dataModule || "SELECT MODULE"} <IoMdArrowDropdown />
                    </div>
                    {openDropdown === formData.id && (
                      <div className="matrix-dropdown-options">
                        {dataModules.map((module) => (
                          <div
                            key={module}
                            className="matrix-dropdown-option"
                            onClick={() => {
                              handleServiceInputChange(formData.id, {
                                target: { name: "dataModule", value: module },
                              })
                              setOpenDropdown(null)
                            }}
                          >
                            {module}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </td>
                <td>
                  <input
                    ref={(el) => (serviceRefs.current[`${formData.id}_rate`] = el)}
                    type="number"
                    name="rate"
                    value={formData.rate}
                    onChange={(e) => {
                      const val = e.target.value
                      if (val === "" || Number(val) >= 0) {
                        handleServiceInputChange(formData.id, e)
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-") e.preventDefault()
                      handleServiceKeyDown(e, formData.id, "rate")
                    }}
                    className="AOfoxKI"
                    placeholder="Unit Price"
                    min="0"
                    step="0.01"
                    style={{ border: "2px solid #d1d5db" }}
                  />
                </td>
                <td>
                  <input
                    type="number"
                    value={formData.amount}
                    className="AOfoxKI readonly"
                    readOnly
                    style={{ backgroundColor: "#f8f9fa" }}
                  />
                </td>
                 
                <td>
                  <span className="AOdeerKI">{serviceLoading ? "Saving..." : "Ready"}</span>
                </td>
                <td>
                  <button
                    className="AOelkKI AObisonKI"
                    onClick={() => handleRemoveServiceRow(formData.id)}
                    disabled={serviceLoading || serviceFormRows.length === 1}
                  >
                    <MdDelete />
                  </button>
                </td>
              </tr>
            ))}
            <tr className="AOsubtotalRowKI" style={{ backgroundColor: "#f8f9fa", fontWeight: "bold" }}>
              <td colSpan={8} style={{ textAlign: "right", padding: "10px" }}>
                <strong>Subtotal:</strong>
              </td>
              <td style={{ padding: "10px" }}>
                <strong>₹{serviceTotal.toFixed(2)}</strong>
              </td>
              <td colSpan={2}></td>
            </tr>
          </tbody>
        </table>

        {formRows[0] && !formRows[0].rcmApplicable && formRows[0].gstSelection && serviceTotal > 0 && (
          <div className="AOgstCalculationSectionKI" style={{ marginTop: "8px" }}>
            <div className="AOselectedFiltersKI">
              <h5 className="AOfiltersHeaderKI">GST Summary</h5>
              <div className="AOfiltersContentKI">
                <div className="AOfilterItemKI">
                  <span className="AOfilterLabelKI">GST Type:</span>
                  <span className="AOfilterValueKI">{formRows[0].gstSelection}</span>
                </div>
                <div className="AOfilterItemKI">
                  <span className="AOfilterLabelKI">Subtotal:</span>
                  <span className="AOfilterValueKI">₹{serviceTotal.toFixed(2)}</span>
                </div>
                {gstBreakdown ? (
                  <>
                    <div className="AOfilterItemKI">
                      <span className="AOfilterLabelKI">CGST:</span>
                      <span className="AOfilterValueKI">₹{gstBreakdown.cgst.toFixed(2)}</span>
                    </div>
                    <div className="AOfilterItemKI">
                      <span className="AOfilterLabelKI">SGST:</span>
                      <span className="AOfilterValueKI">₹{gstBreakdown.sgst.toFixed(2)}</span>
                    </div>
                  </>
                ) : (
                  <div className="AOfilterItemKI">
                    <span className="AOfilterLabelKI">GST Amount:</span>
                    <span className="AOfilterValueKI">₹{gstAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="AOfilterItemKI AOtotalItemKI">
                  <span className="AOfilterLabelKI">Total (incl. GST):</span>
                  <span className="AOfilterValueKI">₹{totalWithGst.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {(loading || serviceLoading) && (
        <div className="service-loading-wifi">
          <div className="service_two_wifi">
            <AiOutlineLoading3Quarters
              style={{
                fontSize: "50px",
                color: "#007bff",
                animation: "spin 1s linear infinite",
              }}
            />
            <div style={{ marginTop: "20px", fontSize: "18px", fontWeight: "bold" }}>Saving Work Order...</div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  )
}

export default POEntry;