import { useState, useEffect,useRef  } from "react";
import axios from "axios";
import { MdSave, MdClose, MdEdit, MdDelete } from "react-icons/md";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { FaCheck, FaSearch } from "react-icons/fa";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../POEntry Component/UpdatePoentryTable.css";
import API_NATURAL from "../config/api";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import { FaFilePdf} from "react-icons/fa";
import { CiFileOff } from "react-icons/ci";
import { IoMdCloudDownload } from "react-icons/io";
import { AiFillEye } from "react-icons/ai";
import api from "../config/apiinstance";

 
const DATA_MODULE_OPTIONS = ["Fabrication", "Erection", "Alignment", 
  "Painting"];

const UpdatePoentryTable = ({ order, onClose }) => {
  const [formData, setFormData] = useState({
    workOrder: "",
    plantLocation: "",
    department: "",
    workLocation: "",
     orgId: null,
    workOrderDate: "",
    completionDate: "",
    scrapAllowanceVisiblePercent: "",
    scrapAllowanceInvisiblePercent: "",
    ldApplicable: false,
    rcmApplicable: false,
    gstSelection: "",
    materialIssueType: "",
  })
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [openDataModuleDropdown, setOpenDataModuleDropdown] = useState(null);  

  // Customer Management State
  const [customers, setCustomers] = useState([])
  const [selectedCustomer, setSelectedCustomer] = useState("")
  const [selectedCustomerId, setSelectedCustomerId] = useState(null)
  const [customerSearch, setCustomerSearch] = useState("")
  const [showCustomerDropdown, setShowCustomerDropdown] = useState(false)
  const [filteredCustomers, setFilteredCustomers] = useState([])
  const [fileMetadata, setFileMetadata] = useState(null);
const [fileLoading, setFileLoading] = useState(true);

  // Service Order state
  const [serviceOrders, setServiceOrders] = useState([])
  const [serviceLoading, setServiceLoading] = useState(false)
  const [editingServiceId, setEditingServiceId] = useState(null)
  const [editServiceData, setEditServiceData] = useState({})

  // Service edit mode state
  const [isServiceEditMode, setIsServiceEditMode] = useState(false)
  const [editableServices, setEditableServices] = useState({})

  // Assigned Level state
  const [assignedLevels, setAssignedLevels] = useState({})
  const [hasAssignments, setHasAssignments] = useState(false)
  const [assignLoading, setAssignLoading] = useState(false)

  // New service row state
  const [newServiceRows, setNewServiceRows] = useState([])
  const [showAddForm, setShowAddForm] = useState(false)
  

  // GST Options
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


  useEffect(() => {
  const fetchFileMetadata = async () => {
    if (!order?.workOrder || !order?.plantLocation) {
      setFileMetadata(null);
      setFileLoading(false);
      return;
    }

    try {
      setFileLoading(true);
      const response = await api.get(
        `${API_NATURAL.API_POENTRY_URL}/getFileMetadata/byWorkOrderAndPlantLocation`,
        {
          params: {
            workOrder: order.workOrder,
            plantLocation: order.plantLocation,
          },
        }
      );

      setFileMetadata(response.data);
    } catch (error) {
      console.warn("No file attached or error fetching metadata:", error.response?.status);
      setFileMetadata(null);
    } finally {
      setFileLoading(false);
    }
  };

  fetchFileMetadata();
}, [order]);

  useEffect(() => {
    if (order) {
      setFormData({
        workOrder: order.workOrder || "",
        plantLocation: order.plantLocation || "",
        department: order.department || "",
        workLocation: order.workLocation || "",
        orgId: order.orgId || null,
        workOrderDate: order.workOrderDate || "",
        workOrderName: order.workOrderName || "",
        completionDate: order.completionDate || "",
        scrapAllowanceVisiblePercent: order.scrapAllowanceVisiblePercent || "",
        scrapAllowanceInvisiblePercent: order.scrapAllowanceInvisiblePercent || "",
        ldApplicable: order.ldApplicable || false,
        rcmApplicable: order.rcmApplicable || false,
        gstSelection: order.gstSelection || "",
        materialIssueType: order.materialIssueType || "",
      })

      if (order.plantLocation) {
        setSelectedCustomer(order.plantLocation)
      }

      fetchCustomers()
      loadServiceOrders()
    }
  }, [order])

  // Filter customers based on search
  useEffect(() => {
    if (customerSearch) {
      const filtered = customers.filter(
        (customer) =>
          customer.ledgerName.toLowerCase().includes(customerSearch.toLowerCase()) ||
          (customer.contactPersonName &&
            customer.contactPersonName.toLowerCase().includes(customerSearch.toLowerCase())),
      )
      setFilteredCustomers(filtered)
    } else {
      setFilteredCustomers(customers)
    }
  }, [customerSearch, customers])

  const fetchCustomers = async () => {
    try {
      const response = await api.get(`${API_NATURAL.API_POENTRY_URL}/getAllCustomers/details`)
      setCustomers(response.data)
      setFilteredCustomers(response.data)
      if (order?.plantLocation) {
        const matchingCustomer = response.data.find((customer) => customer.ledgerName === order.plantLocation)
        if (matchingCustomer) {
          setSelectedCustomerId(matchingCustomer.id)
        }
      }
    } catch (error) {
      console.error("Error fetching customers:", error)
    }
  }

  const handleCustomerSelect = (customer) => {
    setSelectedCustomer(customer.ledgerName)
    setSelectedCustomerId(customer.id)
    setShowCustomerDropdown(false)
    setCustomerSearch("")
    setFormData((prev) => ({
      ...prev,
      plantLocation: customer.ledgerName,
    }))
  }

  // Load service orders and check for existing assignments
  const loadServiceOrders = async () => {
    try {
      setServiceLoading(true)
      console.log("Loading service orders for orderId:", order.orderId)
      const response = await api.get(
        `${API_NATURAL.API_POENTRY_URL}/getBitsLinesByOrderId/details?orderId=${order.orderId}`,
      )
      console.log("Service orders response:", response.data)
      setServiceOrders(response.data || [])

      // Load existing assigned levels
      const existingAssignments = {}
      let hasAnyAssignments = false
      response.data.forEach((service) => {
        if (service.assignedLevel) {
          existingAssignments[service.lineId] = service.assignedLevel
          hasAnyAssignments = true
        }
      })
      setAssignedLevels(existingAssignments)
      setHasAssignments(hasAnyAssignments)
    } catch (error) {
      console.error("Error loading service orders:", error)
      try {
        console.log("Trying fallback method with work order number:", order.workOrder)
        const fallbackResponse = await api.get(
          `${API_NATURAL.API_POENTRY_URL}/getBitsLinesByWorkOrder/details?workOrder=${encodeURIComponent(order.workOrder)}`,
        )
        console.log("Fallback service orders response:", fallbackResponse.data)
        setServiceOrders(fallbackResponse.data || [])
      } catch (fallbackError) {
        console.error("Fallback method also failed:", fallbackError)
        toast.error("Failed to load service order details")
        setServiceOrders([])
      }
    } finally {
      setServiceLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target
      setFormData((prev) => {
    const updatedData = {
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    };
    if (name === "rcmApplicable" && checked) {
      updatedData.gstSelection = "";
    }
      return updatedData
    })
  }
  const handleAssignedLevelChange = (serviceId, selectedServiceDesc) => {
    setAssignedLevels((prev) => ({
      ...prev,
      [serviceId]: selectedServiceDesc,
    }))
  }

  // Handle assign button click
  const handleAssignClick = async () => {
    const assignmentData = Object.entries(assignedLevels)
      .filter(([serviceId, assignedLevel]) => assignedLevel && assignedLevel.trim() !== "")
      .map(([serviceId, assignedLevel]) => ({
        lineId: Number.parseInt(serviceId),
        assignedLevel: assignedLevel,
      }))

    if (assignmentData.length === 0) {
      toast.warning("Please select at least one service assignment before clicking Assign")
      return
    }

    try {
      setAssignLoading(true)

      const response = await api.post(`${API_NATURAL.API_POENTRY_URL}/saveAssignedLevels/details`, assignmentData, {
        headers: {
          "Content-Type": "application/json",
        },
      })

      console.log("Assignment response:", response.data)

      // Update the hasAssignments flag
      setHasAssignments(true)

      toast.success(`Successfully assigned ${assignmentData.length} service(s) to production levels!`)

      // Reload service orders to get updated data
      await loadServiceOrders()
    } catch (error) {
      console.error("Error saving assigned levels:", error)
      toast.error("Failed to save assigned levels")
    } finally {
      setAssignLoading(false)
    }
  }

  // Check if assign button should be enabled
  const canAssign = () => {
    return Object.values(assignedLevels).some((level) => level && level.trim() !== "")
  }

  // Get available service descriptions for dropdown (excluding current row)
  const getAvailableServiceDescriptions = (currentServiceId) => {
    return serviceOrders
      .filter((service) => service.lineId !== currentServiceId && service.serviceDesc)
      .map((service) => service.serviceDesc)
  }

  // Handle service edit mode toggle
  const handleServiceEditModeToggle = () => {
    if (isServiceEditMode) {
      setEditableServices({})
      setNewServiceRows([])
      setShowAddForm(false)
      setIsServiceEditMode(false)
    } else {
      const editableData = {}
      serviceOrders.forEach((service) => {
        editableData[service.lineId] = {
          serNo: service.serNo || "",
          serviceCode: service.serviceCode || "",
          serviceDesc: service.serviceDesc || "",
          qty: service.qty || "",
          uom: service.uom || "",
          dataModule: service.dataModule || "",  
          unitPrice: service.unitPrice || "",
          totalPrice: service.totalPrice || "",
           
        }
      })
      setEditableServices(editableData)
      setIsServiceEditMode(true)
    }
  }

  // Handle editable service input changes
  const handleEditableServiceChange = (serviceId, field, value) => {
    setEditableServices((prev) => {
      const updated = {
        ...prev,
        [serviceId]: {
          ...prev[serviceId],
          [field]: value,
        },
      }

      if (field === "qty" || field === "unitPrice") {
        const qty = Number.parseFloat(field === "qty" ? value : updated[serviceId].qty) || 0
        const unitPrice = Number.parseFloat(field === "unitPrice" ? value : updated[serviceId].unitPrice) || 0
        updated[serviceId].totalPrice = (qty * unitPrice).toFixed(2)
      }

      return updated
    })
  }

  // Handle Enter key press to add new row
  const handleServiceKeyDown = (e, serviceId) => {
    if (e.key === "Enter" && e.target.name === "unitPrice") {
      e.preventDefault()
      const newRow = {
        id: Date.now() + Math.random(),
        serNo: "",
        serviceCode: "",
        serviceDesc: "",
        qty: "",
        uom: "",
        dataModule: "",  
        unitPrice: "",
        totalPrice: "",
       
        
      }
      setNewServiceRows((prev) => [...prev, newRow])
    }
  }

  // Handle new service row input changes
  const handleNewServiceInputChange = (rowId, e) => {
    const { name, value } = e.target
    setNewServiceRows((prev) =>
      prev.map((row) => {
        if (row.id === rowId) {
          const updatedRow = { ...row, [name]: value }
          if (name === "qty" || name === "unitPrice") {
            const qty = Number.parseFloat(name === "qty" ? value : updatedRow.qty) || 0
            const unitPrice = Number.parseFloat(name === "unitPrice" ? value : updatedRow.unitPrice) || 0
            updatedRow.totalPrice = (qty * unitPrice).toFixed(2)
          }
          return updatedRow
        }
        return row
      }),
    )
  }

  // Handle Enter key for new service rows
  const handleNewServiceKeyDown = (e, rowId) => {
    if (e.key === "Enter" && e.target.name === "unitPrice") {
      e.preventDefault()
      const newRow = {
        id: Date.now() + Math.random(),
        serNo: "",
        serviceCode: "",
        serviceDesc: "",
        qty: "",
        uom: "",
        dataModule: "", // Added dataModule
        unitPrice: "",
        totalPrice: "",
      }
      setNewServiceRows((prev) => [...prev, newRow])
    }
  }

  const showSuccessToast = (message) => {
    toast.success(
      <div className="piSuccessToastol">
        <FaCheck className="piToastIconol" />
        <span className="piToastTextol">{message}</span>
      </div>,
      {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        className: "piCustomToastol",
      },
    )
  }

  // Calculate GST based on selected GST rate and service total
  const calculateGST = () => {
    if (!formData || formData.rcmApplicable || !formData.gstSelection) {
      return { gstAmount: 0, totalWithGst: serviceTotal, gstBreakdown: null }
    }

    const gstRate = parseGSTRate(formData.gstSelection)
    const gstAmount = (serviceTotal * gstRate) / 100
    const totalWithGst = serviceTotal + gstAmount

    let gstBreakdown = null
    if (formData.gstSelection.includes("CGST") && formData.gstSelection.includes("SGST")) {
      const halfRate = gstRate / 2
      gstBreakdown = {
        cgst: (serviceTotal * halfRate) / 100,
        sgst: (serviceTotal * halfRate) / 100,
      }
    }

    return { gstAmount, totalWithGst, gstBreakdown }
  }

  // Parse GST rate from selection string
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

  const handleUpdate = async () => {
    try {
      setLoading(true)
      await new Promise((resolve) =>setTimeout(resolve, 1000))
      const response = await api.put(
        `${API_NATURAL.API_POENTRY_URL}/updateBitsHeader/details?id=${order.orderId}`,
        formData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      if (selectedCustomerId) {
        await api.put(`${API_NATURAL.API_POENTRY_URL}/updateCustomer/details`, null, {
          params: {
            orderId: order.orderId,
            customerId: selectedCustomerId,


          },
        })
      }

      showSuccessToast("Work Order updated successfully!")
      setIsEditing(false)
    } catch (error) {
      console.error("Error updating work order:", error)
      toast.error("Failed to update work order")
    } finally {
      setLoading(false)
    }
  }

  // Save all service changes (both existing and new)
  const handleSaveAllServices = async () => {
  try {
    setServiceLoading(true)

    const updatePromises = Object.keys(editableServices).map(async (serviceId) => {
      const serviceData = editableServices[serviceId]

      const updateData = {
        serNo: serviceData.serNo,
        serviceCode: serviceData.serviceCode,
        serviceDesc: serviceData.serviceDesc,
        qty: serviceData.qty ? Number.parseFloat(serviceData.qty) : null,
        uom: serviceData.uom,
        dataModule: serviceData.dataModule,
        unitPrice: serviceData.unitPrice ? Number.parseFloat(serviceData.unitPrice) : null,
        totalPrice: serviceData.totalPrice ? Number.parseFloat(serviceData.totalPrice) : null,
       
        
      }

      console.log(`Updating service ${serviceId} with data:`, updateData)

      return api.put(`${API_NATURAL.API_POENTRY_URL}/updateBitsLine/details?id=${serviceId}`, updateData)
    })

    await Promise.all(updatePromises)

    if (newServiceRows.length > 0) {
      const validNewRows = newServiceRows.filter(
        (row) => row.serNo || row.serviceCode || row.serviceDesc || row.qty || row.unitPrice || row.dataModule,
      )

      if (validNewRows.length > 0) {
        const newServiceData = validNewRows.map((row) => ({
          serNo: row.serNo || "",
          serviceCode: row.serviceCode || "",
          serviceDesc: row.serviceDesc || "",
          qty: row.qty ? Number.parseFloat(row.qty) : null,
          uom: row.uom || "",
          dataModule: row.dataModule || "",
          unitPrice: row.unitPrice ? Number.parseFloat(row.unitPrice) : null,
          totalPrice: row.totalPrice ? Number.parseFloat(row.totalPrice) : null,
          workOrderRef: order.workOrder,
         
          
        }))

        await api.post(
          `${API_NATURAL.API_POENTRY_URL}/createMultipleBitsLines/details?orderId=${order.orderId}`,
          newServiceData
        )
      }
    }

    showSuccessToast("All service orders updated successfully!")

    setIsServiceEditMode(false)
    setEditableServices({})
    setNewServiceRows([])
    setShowAddForm(false)
    await loadServiceOrders()
  } catch (error) {
    console.error("Error saving service orders:", error)
    toast.error("Failed to save service orders")
  } finally {
    setServiceLoading(false)
  }
}

  const handleDeleteService = async (lineId) => {
    if (!window.confirm("Are you sure you want to delete this service order?")) {
      return
    }

    try {
      setServiceLoading(true)
      await api.delete(`${API_NATURAL.API_POENTRY_URL}/deleteBitsLine/details?id=${lineId}`)
      showSuccessToast("Service Order deleted successfully!")
      loadServiceOrders()
    } catch (error) {
      console.error("Error deleting service order:", error)
      toast.error("Failed to delete service order")
    } finally {
      setServiceLoading(false)
    }
  }

  const handleRemoveNewServiceRow = (rowId) => {
    setNewServiceRows((prev) => prev.filter((row) => row.id !== rowId))
  }

  const handleCancel = () => {
    onClose()
  }

  const handleEdit = () => {
    setIsEditing(true)
  }

  // Calculate total of all service orders
  const calculateTotal = () => {
    const existingTotal = serviceOrders.reduce((sum, service) => {
      const totalPrice = Number.parseFloat(service.totalPrice || 0)
      return sum + totalPrice
    }, 0)

    const editableTotal = Object.values(editableServices).reduce((sum, service) => {
      const totalPrice = Number.parseFloat(service.totalPrice || 0)
      return sum + totalPrice
    }, 0)

    const newRowsTotal = newServiceRows.reduce((sum, row) => {
      const totalPrice = Number.parseFloat(row.totalPrice || 0)
      return sum + totalPrice
    }, 0)

    return isServiceEditMode ? editableTotal + newRowsTotal : existingTotal
  }

  const serviceTotal = calculateTotal()
  const { gstAmount, totalWithGst, gstBreakdown } = calculateGST()


  // Inside your component, add this custom dropdown component

const DataModuleDropdown = ({ value, onChange, rowId, isOpen, setOpen }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const dropdownRef = useRef(null);

  // Reset search when dropdown opens
  useEffect(() => {
    if (isOpen === rowId) {
      setSearchTerm("");
    }
  }, [isOpen, rowId]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setOpen(null);
      }
    };
    if (isOpen === rowId) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, rowId, setOpen]);

  const filteredOptions = DATA_MODULE_OPTIONS.filter((option) =>
    option.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSelect = (option) => {
    onChange(option);           // This updates editableServices or newServiceRows
    setOpen(null);              // Close dropdown
    setSearchTerm("");          // Clear search - safe now
  };

  return (
    <div className="data-module-dropdown-container" ref={dropdownRef}>
      <div
        className="data-module-selected"
        onClick={() => setOpen(isOpen === rowId ? null : rowId)}
      >
        <span className="selected-text">
          {value || "SELECT MODULE"}
        </span>
        <span className="dropdown-arrow">▼</span>
      </div>

      {isOpen === rowId && (
        <div className="data-module-popup">
          <div className="data-module-search">
            <FaSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search module..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              autoFocus
              onKeyDown={(e) => e.stopPropagation()} // Prevent table key events
            />
          </div>
          <div className="data-module-options">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <div
                  key={option}
                  className={`data-module-option ${option === value ? "highlighted" : ""}`}
                  onClick={() => handleSelect(option)}
                >
                  {option}
                </div>
              ))
            ) : (
              <div className="data-module-no-option">No modules found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

  return (
    <div className="piUpdateContainerol">
      {/* Header */}
      <div className="piHeaderSectionol">
        <div className="piTitleSectionol">
          <h2 className="piPageTitleol">Update Work Order</h2>
          <p className="piSubtitleol">
            Work Order: {order?.workOrder} (ID: {order?.orderId})
            {hasAssignments && (
              <span
                style={{
                  marginLeft: "16px",
                  backgroundColor: "#28a745",
                  color: "white",
                  padding: "4px 8px",
                  borderRadius: "12px",
                  fontSize: "12px",
                  fontWeight: "bold",
                }}
              >
                Assigned
              </span>
            )}
          </p>
        </div>

   <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "10px 14px",
      backgroundColor: fileMetadata ? "#dbeafe" : "#fee2e2",
      borderRadius: "8px",
      border: fileMetadata ? "1px solid #93c5fd" : "1px solid #fca5a5",
      minWidth: "320px",
      maxWidth: "420px",
      fontSize: "14px",
    }}
  >
    {fileLoading ? (
      <span style={{ color: "#666" }}>Loading file info...</span>
    ) : fileMetadata ? (
      <>
        <FaFilePdf size={22} style={{ color: "#1d4ed8", flexShrink: 0 }} />
        <span
          style={{
            fontWeight: "500",
            color: "#1e40af",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "200px",
          }}
          title={fileMetadata.fileName}
        >
          {fileMetadata.fileName}
        </span>

        {/* View in New Tab */}
        <button
          onClick={() => window.open(fileMetadata.viewUrl, "_blank")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            padding: "4px",
          }}
          title="View in new tab"
        >
          <AiFillEye size={22} style={{ color: "#059669" }} />
        </button>

        {/* Download */}
       <button
  onClick={() => {
    // Use the downloadUrl which has ?disposition=attachment → forces download
    window.open(fileMetadata.downloadUrl, "_blank");
    toast.success(`Downloading: ${fileMetadata.fileName}`);
  }}
  style={{
    background: "none",
    border: "none",
    cursor: "pointer",
    padding: "4px",
  }}
  title="Download file"
>
  <IoMdCloudDownload size={22} style={{ color: "#dc2626" }} />
</button>
      </>
    ) : (
      <>
        <CiFileOff size={26} style={{ color: "#dc2626" }} />
        <span style={{ fontWeight: "bold", color: "#dc2626", fontSize: "15px" }}>
          NO FILE ATTACHED
        </span>
      </>
    )}
  </div>

        <div className="piHeaderButtonsol">
          {!isEditing ? (
            <RestrictedRoles>
            <button className="piEditButtonol" onClick={handleEdit}>
              <MdEdit className="piButtonIconol" />
              Edit
            </button>
            </RestrictedRoles>
          ) : (
            <button className="piUpdateButtonol" onClick={handleUpdate} disabled={loading}>
              {loading ? (
                <>
                  <AiOutlineLoading3Quarters className="piSpinIconol" />
                  <span>Updating...</span>
                </>
              ) : (
                <>
                  <MdSave className="piButtonIconol" />
                  <span>Update</span>
                </>
              )}
            </button>
          )}
          <button className="piCancelButtonol" onClick={handleCancel}>
            <MdClose className="piButtonIconol" />
            Back
          </button>
        </div>
      </div>

      {/* Form Grid */}
      <div className="piFormContainerol">
        <div className="piFormHeaderol">
          <h4>Work Order Details</h4>
        </div>
        <div className="piFormGridol">
          <div className="piFormRowol">
            <div className="piFormFieldol">
              <label className="piFormLabelol">Client Name</label>
              {isEditing ? (
                <div className="customer-dropdown-container" style={{ position: "relative", width: "100%" }}>
                  <div
                    className="customer-dropdown-header"
                    onClick={() => setShowCustomerDropdown(!showCustomerDropdown)}
                    style={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      padding: "10px 12px",
                      cursor: "pointer",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      fontSize: "14px",
                      color: "#2d3748",
                      minHeight: "40px",
                    }}
                  >
                    <span>{selectedCustomer || formData.plantLocation || "Select Client Name"}</span>
                    <span style={{ fontSize: "12px", color: "#a0aec0" }}>▼</span>
                  </div>
                  {showCustomerDropdown && (
                    <div
                      style={{
                        position: "absolute",
                        top: "100%",
                        left: 0,
                        right: 0,
                        background: "white",
                        border: "1px solid #e2e8f0",
                        borderRadius: "8px",
                        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
                        zIndex: 1000,
                        maxHeight: "300px",
                        overflow: "hidden",
                      }}
                    >
                      <div style={{ padding: "12px", borderBottom: "1px solid #e2e8f0" }}>
                        <div style={{ position: "relative" }}>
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
                      </div>
                      <div style={{ maxHeight: "200px", overflowY: "auto" }}>
                        {filteredCustomers.map((customer) => (
                          <div
                            key={customer.id}
                            onClick={() => handleCustomerSelect(customer)}
                            style={{
                              padding: "12px 16px",
                              cursor: "pointer",
                              fontSize: "14px",
                              color: "#2d3748",
                              borderBottom: "1px solid #f7fafc",
                              display: "flex",
                              flexDirection: "column",
                              gap: "2px",
                            }}
                            onMouseEnter={(e) => (e.target.style.background = "#f7fafc")}
                            onMouseLeave={(e) => (e.target.style.background = "white")}
                          >
                            <div style={{ fontWeight: "500" }}>{customer.ledgerName}</div>
                            {customer.contactPersonName && (
                              <div style={{ fontSize: "12px", color: "#666" }}>{customer.contactPersonName}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <input
                  type="text"
                  value={formData.plantLocation}
                  className="piFormInputol piReadonlyol"
                  readOnly
                  placeholder="Client Name"
                />
              )}
            </div>
            <div className="piFormFieldol">
              <label className="piFormLabelol">Work Order</label>
              <input
                type="text"
                name="workOrder"
                value={formData.workOrder}
                onChange={handleInputChange}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                readOnly={!isEditing}
                placeholder="Enter Work Order"
              />
            </div>
          </div>
          <div className="piFormRowol">
             
            <div className="piFormFieldol">
              <label className="piFormLabelol">Branch Name</label>
              <input
                type="text"
                name="workLocation"
                value={formData.workLocation}
                onChange={handleInputChange}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                readOnly={!isEditing}
                placeholder="Enter Work Location"
              />
            </div>
            <div className="piFormFieldol">
              <label className="piFormLabelol">Department</label>
              <input
                type="text"
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                readOnly={!isEditing}
                placeholder="Enter Department"
              />
            </div>
            <div className="piFormRowol">
  <div className="piFormFieldol">
    <label className="piFormLabelol">Name of Work</label>
    <input
      type="text"
      name="workOrderName"
      value={formData.workOrderName}
      onChange={handleInputChange}
      className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
      readOnly={!isEditing}
      placeholder="Name of Work"
    />
  </div>
  <div className="piFormFieldol"></div>
</div>
          </div>
          <div className="piFormRowol">
            <div className="piFormFieldol">
              <label className="piFormLabelol">Work Order Date</label>
              <input
                type="date"
                name="workOrderDate"
                value={formData.workOrderDate}
                onChange={handleInputChange}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                readOnly={!isEditing}
              />
            </div>
            <div className="piFormFieldol">
              <label className="piFormLabelol">Completion Date</label>
              <input
                type="date"
                name="completionDate"
                value={formData.completionDate}
                onChange={handleInputChange}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                readOnly={!isEditing}
              />
            </div>
          </div>
          <div className="piFormRowol">
            <div className="piFormFieldol">
              <label className="piFormLabelol">Scrap Allowance Visible %</label>
              <input
                type="number"
                name="scrapAllowanceVisiblePercent"
                value={formData.scrapAllowanceVisiblePercent}
                onChange={(e) => {
                  const val = e.target.value
                  if (val === "" || Number(val) >= 0) {
                    handleInputChange(e)
                  }
                }}
                onKeyDown={(e) => e.key === "-" && e.preventDefault()}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                readOnly={!isEditing}
                placeholder="Enter Visible Scrap %"
                min="0"
                max="100"
              />
            </div>
            <div className="piFormFieldol">
              <label className="piFormLabelol">Scrap Allowance Invisible %</label>
              <input
                type="number"
                name="scrapAllowanceInvisiblePercent"
                value={formData.scrapAllowanceInvisiblePercent}
                onChange={(e) => {
                  const val = e.target.value
                  if (val === "" || Number(val) >= 0) {
                    handleInputChange(e)
                  }
                }}
                onKeyDown={(e) => e.key === "-" && e.preventDefault()}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                readOnly={!isEditing}
                placeholder="Enter Invisible Scrap %"
                min="0"
                max="100"
              />
            </div>
          </div>
          <div className="piFormRowol">
            <div className="piFormFieldol">
              <label className="piFormLabelol">Material Issue Type</label>
              <select
                name="materialIssueType"
                value={formData.materialIssueType || ""}
                onChange={handleInputChange}
                className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
                disabled={!isEditing}
              >
                <option value="">Select Type</option>
                <option value="with_material">With Material</option>
                <option value="without_material">Without Material</option>
              </select>
            </div>
            <div className="piFormFieldol">
              <label className="piFormLabelol">LD Applicable</label>
              <div className="piCheckboxContainerol">
                <input
                  type="checkbox"
                  name="ldApplicable"
                  checked={formData.ldApplicable}
                  onChange={handleInputChange}
                  className="piFormCheckboxol"
                  disabled={!isEditing}
                />
                <span className="piCheckboxLabelol">Yes</span>
              </div>
            </div>
          </div>
          <div className="piFormRowol">
            <div className="piFormFieldol">
              <label className="piFormLabelol">RCM Applicable</label>
              <div className="piCheckboxContainerol">
                <input
                  type="checkbox"
                  name="rcmApplicable"
                  checked={formData.rcmApplicable}
                  onChange={handleInputChange}
                  className="piFormCheckboxol"
                   disabled={!isEditing || !!formData.gstSelection}
                />
                <span className="piCheckboxLabelol">Yes</span>
              </div>
            </div>
            <div className="piFormFieldol">
  <label className="piFormLabelol">GST</label>
  <select
    name="gstSelection"
    value={formData.gstSelection}
    onChange={handleInputChange}
    className={`piFormInputol ${!isEditing ? "piReadonlyol" : ""}`}
    disabled={!isEditing || formData.rcmApplicable}
    style={{
      backgroundColor: !isEditing || formData.rcmApplicable ? "#f5f5f5" : "white",
      cursor: !isEditing || formData.rcmApplicable ? "not-allowed" : "pointer",
    }}
  >
    {gstOptions.map((option) => (
      <option
        key={option}
        value={option === "Select GST" ? "" : option}  
        style={{
          color: option === "Select GST" ? "#888" : "black",
          fontStyle: option === "Select GST" ? "italic" : "normal",
        }}
      >
        {option}
      </option>
    ))}
  </select>
</div>
          </div>
        </div>
      </div>

      {/* Service Order Details DataGrid */}
      <div className="piFormContainerol piServiceGridContainerol">
        <div className="piFormHeaderol">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h4>Service Order Details ({serviceOrders.length} records)</h4>
            <div className="piServiceEditButtonsol">
              <button
                className="piAssignButtonol"
                onClick={handleAssignClick}
                disabled={!canAssign() || assignLoading}
                style={{
                  marginRight: "12px",
                  padding: "8px 16px",
                  backgroundColor: canAssign() ? "#007bff" : "#6c757d",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: canAssign() ? "pointer" : "not-allowed",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  fontSize: "14px",
                  fontWeight: "500",
                }}
              >
                {assignLoading ? (
                  <>
                    <AiOutlineLoading3Quarters className="piSpinIconol" />
                    <span>Assigning...</span>
                  </>
                ) : (
                  <>
                    <FaCheck />
                    <span>Assign</span>
                  </>
                )}
              </button>

              {!isServiceEditMode ? (
                <RestrictedRoles>
                <button
                  className="piServiceEditModeButtonol"
                  onClick={handleServiceEditModeToggle}
                  disabled={serviceLoading}
                >
                  <MdEdit className="piButtonIconol" />
                  Edit
                </button>
                </RestrictedRoles>
              ) : (
                <div className="piServiceEditActionsol">
                  <button
                    className="piServiceSaveModeButtonol"
                    onClick={handleSaveAllServices}
                    disabled={serviceLoading}
                  >
                    {serviceLoading ? (
                      <AiOutlineLoading3Quarters className="piSpinIconol" />
                    ) : (
                      <MdSave className="piButtonIconol" />
                    )}
                    Save All
                  </button>
                  <button
                    className="piServiceCancelModeButtonol"
                    onClick={handleServiceEditModeToggle}
                    disabled={serviceLoading}
                  >
                    <MdClose className="piButtonIconol" />
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="piServiceGridol">
          {serviceLoading && (
            <div className="piServiceLoadingol">
              <AiOutlineLoading3Quarters className="piLoadingSpinnerol" />
              <span>Loading service details...</span>
            </div>
          )}
          <table className="piServiceTableol">
            <thead>
              <tr>
                <th>Line #</th>
                <th>Serial No</th>
                <th>Service Code</th>
                <th>Service Description</th>
                <th>QTY</th>
                <th>UOM</th>
                <th>Data Module</th> {/* New Column */}
                <th>Unit Price</th>
                <th>Total Price</th>
                <th>Actions</th>
                <th>Move To</th>
              </tr>
            </thead>
            <tbody>
              {/* Existing Service Orders */}
              {serviceOrders.length > 0 ? (
                serviceOrders.map((service) => (
                  <tr key={service.lineId}>
                    <td>
                      <span style={{ fontSize: "12px", color: "#666" }}>{service.lineNumber || "-"}</span>
                    </td>
                    <td>
                      {isServiceEditMode ? (
                        <input
                          type="text"
                          value={editableServices[service.lineId]?.serNo || ""}
                          onChange={(e) => {
                            const val = e.target.value
                            if (val === "" || Number(val) >= 0) {
                              handleEditableServiceChange(service.lineId, "serNo", val)
                            }
                          }}
                          onKeyDown={(e) => e.key === "-" && e.preventDefault()}
                          className="piServiceInputol"
                          placeholder="Serial No"
                        />
                      ) : (
                        service.serNo || "-"
                      )}
                    </td>
                    <td>
                      {isServiceEditMode ? (
                        <input
                          type="text"
                          value={editableServices[service.lineId]?.serviceCode || ""}
                          onChange={(e) => handleEditableServiceChange(service.lineId, "serviceCode", e.target.value)}
                          className="piServiceInputol"
                          placeholder="Service Code"
                        />
                      ) : (
                        service.serviceCode || "-"
                      )}
                    </td>
                    <td>
                      {isServiceEditMode ? (
                        <input
                          type="text"
                          value={editableServices[service.lineId]?.serviceDesc || ""}
                          onChange={(e) => handleEditableServiceChange(service.lineId, "serviceDesc", e.target.value)}
                          className="piServiceInputol"
                          placeholder="Service Description"
                        />
                      ) : (
                        service.serviceDesc || "-"
                      )}
                    </td>
                    <td>
                      {isServiceEditMode ? (
                        <input
                          type="number"
                          value={editableServices[service.lineId]?.qty || ""}
                          onChange={(e) => {
                            const val = e.target.value
                            if (val === "" || Number(val) >= 0) {
                              handleEditableServiceChange(service.lineId, "qty", val)
                            }
                          }}
                          onKeyDown={(e) => e.key === "-" && e.preventDefault()}
                          className="piServiceInputol"
                          placeholder="QTY"
                          min="0"
                          step="0.01"
                        />
                      ) : (
                        service.qty || "-"
                      )}
                    </td>
                    <td>
                      {isServiceEditMode ? (
                        <select
                          value={editableServices[service.lineId]?.uom || ""}
                          onChange={(e) => handleEditableServiceChange(service.lineId, "uom", e.target.value)}
                          className="piServiceInputol"
                        >
                          <option value="">SELECT UOM</option>
                          <option value="MT">MT (METRIC TONS)</option>
                          <option value="KG">KG (KILOGRAM)</option>
                          <option value="MTR">MTR (METER)</option>
                          <option value="RM">RM (RUNNING METER)</option>
                          <option value="INM">INM (INCH METER)</option>
                          <option value="SQM">SQM (SQUARE METER)</option>
                          <option value="CUM">CUM (CUBIC METER)</option>
                          <option value="NOS">NOS (NUMBERS)</option>
                          <option value="EA">EA (EACH)</option>
                          <option value="DAY">DAY (DAYS)</option>
                          <option value="MNT">MNT (MONTHS)</option>
                        </select>
                      ) : (
                        service.uom || "-"
                      )}
                    </td>
                    <td>
  {isServiceEditMode ? (
    <DataModuleDropdown
      value={editableServices[service.lineId]?.dataModule || ""}
      onChange={(val) => handleEditableServiceChange(service.lineId, "dataModule", val)}
      rowId={service.lineId}
      isOpen={openDataModuleDropdown}
      setOpen={setOpenDataModuleDropdown}
    />
  ) : (
    service.dataModule || "-"
  )}
</td>
                    <td>
                      {isServiceEditMode ? (
                        <input
                          type="number"
                          step="0.01"
                          name="unitPrice"
                          value={editableServices[service.lineId]?.unitPrice || ""}
                          onChange={(e) => {
                            const val = e.target.value
                            if (val === "" || Number(val) >= 0) {
                              handleEditableServiceChange(service.lineId, "unitPrice", val)
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "-") e.preventDefault()
                            handleServiceKeyDown(e, service.lineId)
                          }}
                          className="piServiceInputol"
                          placeholder="Unit Price"
                          min="0"
                        />
                      ) : (
                        service.unitPrice || "-"
                      )}
                    </td>
                    <td>
                      {isServiceEditMode ? (
                        <input
                          type="number"
                          step="0.01"
                          value={editableServices[service.lineId]?.totalPrice || ""}
                          className="piServiceInputol"
                          readOnly
                          style={{ backgroundColor: "#f8f9fa" }}
                        />
                      ) : (
                        service.totalPrice || "-"
                      )}
                    </td>
                     
                    <td>
                      {isServiceEditMode ? (
                        <button
                          className="piServiceDeleteol"
                          onClick={() => handleDeleteService(service.lineId)}
                          disabled={serviceLoading}
                        >
                          <MdDelete />
                        </button>
                      ) : (
                        <span style={{ fontSize: "12px", color: "#666" }}>-</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <select
                          value={assignedLevels[service.lineId] || ""}
                          onChange={(e) => handleAssignedLevelChange(service.lineId, e.target.value)}
                          style={{
                            padding: "4px 8px",
                            border: "1px solid #ddd",
                            borderRadius: "4px",
                            fontSize: "12px",
                            minWidth: "120px",
                          }}
                        >
                          <option value="">Select Service</option>
                          {getAvailableServiceDescriptions(service.lineId).map((desc, index) => (
                            <option key={index} value={desc}>
                              {desc}
                            </option>
                          ))}
                        </select>
                        {assignedLevels[service.lineId] && !service.assignedLevel && (
                          <span
                            style={{
                              backgroundColor: "#ffc107",
                              color: "white",
                              padding: "2px 6px",
                              borderRadius: "10px",
                              fontSize: "10px",
                              fontWeight: "bold",
                            }}
                          >
                            Selected
                          </span>
                        )}
                        {service.assignedLevel && (
                          <span
                            style={{
                              backgroundColor: "#28a745",
                              color: "white",
                              padding: "2px 6px",
                              borderRadius: "10px",
                              fontSize: "10px",
                              fontWeight: "bold",
                            }}
                          >
                            Assigned
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="11" className="piNoServiceDataol">
                    {serviceLoading ? "Loading..." : "No service orders found for this work order."}
                  </td>
                </tr>
              )}

              {/* New Service Rows */}
              {newServiceRows.map((row, index) => (
                <tr key={row.id} style={{ backgroundColor: "#f8f9fa" }}>
                  <td>
                    <span style={{ fontSize: "12px", color: "#28a745" }}>NEW</span>
                  </td>
                  <td>
                    <input
                      type="number"
                      name="serNo"
                      value={row.serNo}
                      onChange={(e) => handleNewServiceInputChange(row.id, e)}
                      className="piServiceInputol"
                      placeholder="Serial No"
                      step="any"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      name="serviceCode"
                      value={row.serviceCode}
                      onChange={(e) => handleNewServiceInputChange(row.id, e)}
                      className="piServiceInputol"
                      placeholder="Service Code"
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      name="serviceDesc"
                      value={row.serviceDesc}
                      onChange={(e) => handleNewServiceInputChange(row.id, e)}
                      className="piServiceInputol"
                      placeholder="Description"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      name="qty"
                      value={row.qty}
                      onChange={(e) => handleNewServiceInputChange(row.id, e)}
                      className="piServiceInputol"
                      placeholder="QTY"
                      min="0"
                      step="0.01"
                    />
                  </td>
                  <td>
                    <select
                      name="uom"
                      value={row.uom}
                      onChange={(e) => handleNewServiceInputChange(row.id, e)}
                      className="piServiceInputol"
                    >
                      <option value="">SELECT UOM</option>
                      <option value="MT">MT (METRIC TONS)</option>
                      <option value="KG">KG (KILOGRAM)</option>
                      <option value="MTR">MTR (METER)</option>
                      <option value="RM">RM (RUNNING METER)</option>
                      <option value="INM">INM (INCH METER)</option>
                      <option value="SQM">SQM (SQUARE METER)</option>
                      <option value="CUM">CUM (CUBIC METER)</option>
                      <option value="NOS">NOS (NUMBERS)</option>
                      <option value="EA">EA (EACH)</option>
                      <option value="DAY">DAY (DAYS)</option>
                      <option value="MNT">MNT (MONTHS)</option>
                    </select>
                  </td>
                  <td>
  <DataModuleDropdown
    value={row.dataModule}
    onChange={(val) => handleNewServiceInputChange(row.id, {
      target: { name: "dataModule", value: val }
    })}
    rowId={row.id}
    isOpen={openDataModuleDropdown}
    setOpen={setOpenDataModuleDropdown}
  />
</td>
                  <td>
                    <input
                      type="number"
                      name="unitPrice"
                      value={row.unitPrice}
                      onChange={(e) => handleNewServiceInputChange(row.id, e)}
                      onKeyDown={(e) => handleNewServiceKeyDown(e, row.id)}
                      className="piServiceInputol"
                      placeholder="Unit Price"
                      min="0"
                      step="0.01"
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      name="totalPrice"
                      value={row.totalPrice}
                      className="piServiceInputol"
                      readOnly
                      style={{ backgroundColor: "#e9ecef" }}
                    />
                  </td>
                  <td>
                    <button
                      className="piServiceDeleteol"
                      onClick={() => handleRemoveNewServiceRow(row.id)}
                      disabled={serviceLoading}
                    >
                      <MdDelete />
                    </button>
                  </td>
                  <td>
                    <span style={{ fontSize: "12px", color: "#666", fontStyle: "italic" }}>Save first</span>
                  </td>
                </tr>
              ))}

              {/* Subtotal Row */}
              {(serviceOrders.length > 0 || newServiceRows.length > 0) && (
                <tr style={{ backgroundColor: "#f8f9fa", fontWeight: "bold" }}>
                  <td colSpan="8" style={{ textAlign: "right", padding: "10px" }}>
                    <strong>Subtotal:</strong>
                  </td>
                  <td style={{ padding: "10px" }}>
                    <strong>₹{serviceTotal.toFixed(2)}</strong>
                  </td>
                  <td></td>
                  <td></td>
                </tr>
              )}
            </tbody>
          </table>

          {/* GST Calculation Section */}
          {formData && !formData.rcmApplicable && formData.gstSelection && serviceTotal > 0 && (
            <div className="piGstCalculationSectionol">
              <div className="piSelectedFiltersol">
                <h5 className="piFiltersHeaderol">Selected Filters & Calculations</h5>
                <div className="piFiltersContentol">
                  <div className="piFilterItemol">
                    <span className="piFilterLabelol">GST Type:</span>
                    <span className="piFilterValueol">{formData.gstSelection}</span>
                  </div>
                  <div className="piFilterItemol">
                    <span className="piFilterLabelol">Subtotal:</span>
                    <span className="piFilterValueol">₹{serviceTotal.toFixed(2)}</span>
                  </div>
                  {gstBreakdown ? (
                    <>
                      <div className="piFilterItemol">
                        <span className="piFilterLabelol">CGST:</span>
                        <span className="piFilterValueol">₹{gstBreakdown.cgst.toFixed(2)}</span>
                      </div>
                      <div className="piFilterItemol">
                        <span className="piFilterLabelol">SGST:</span>
                        <span className="piFilterValueol">₹{gstBreakdown.sgst.toFixed(2)}</span>
                      </div>
                    </>
                  ) : (
                    <div className="piFilterItemol">
                      <span className="piFilterLabelol">GST Amount:</span>
                      <span className="piFilterValueol">₹{gstAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="piFilterItemol piTotalItemol">
                    <span className="piFilterLabelol">Total (incl. GST):</span>
                    <span className="piFilterValueol">₹{totalWithGst.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Loading Overlay */}
      {loading && (
        <div className="piLoadingOverlayol">
          <div className="piLoadingContentol">
            <AiOutlineLoading3Quarters className="piLoadingSpinnerol" />
            <div className="piLoadingTextol">Updating work order...</div>
          </div>
        </div>
      )}

      <ToastContainer />
    </div>
  )
}

export default UpdatePoentryTable;