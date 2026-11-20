import { useState, useEffect, useRef } from "react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdSave, MdAdd, MdSearch } from "react-icons/md";
import { FaChevronDown } from "react-icons/fa";
import { toast } from "react-toastify";
import RawMaterialEntry from "../RawMeterialEntry Component/RawMaterialEntry";
import "../RawMeterialEntry Component/rawmaterielentrywrapper.css";
import { BiSolidEdit } from "react-icons/bi";
import { FiPlus } from "react-icons/fi";
import axios from "axios";
import API_NATURAL from "../config/api";
import RestrictedRoles from "../restrictedrolescomponent/restrictedrolescode";
import api from "../config/apiinstance";
 

const RawMaterialEntryWrapper = ({ selectedReceiptOption }) => {
  const API_BASE_URL = `${API_NATURAL.MAIN_API}/api/V2.0`
  const API_BASE_URL2 = `${API_NATURAL.MAIN_API}`

  const [clientOptions, setClientOptions] = useState([])
  const [workOrderOptions, setWorkOrderOptions] = useState([])
  const [plantLocationOptions, setPlantLocationOptions] = useState([])
  const [filteredPlantLocationOptions, setFilteredPlantLocationOptions] = useState([])
  const [selectedClient, setSelectedClient] = useState("")
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedPlantLocation, setSelectedPlantLocation] = useState("")

  const [clientSearch, setClientSearch] = useState("")
  const [workOrderSearch, setWorkOrderSearch] = useState("")
  const [plantLocationSearch, setPlantLocationSearch] = useState("")
  const [showClientDropdown, setShowClientDropdown] = useState(false)
  const [showWorkOrderDropdown, setShowWorkOrderDropdown] = useState(false)
  const [showPlantLocationDropdown, setShowPlantLocationDropdown] = useState(false)

  const [showTransferredToDropdown, setShowTransferredToDropdown] = useState(false)
  const [transferredToSearch, setTransferredToSearch] = useState("")
  const [isTransferredToEditMode, setIsTransferredToEditMode] = useState(false)

  const [userRole, setUserRole] = useState("")
  const [canCreateRawMaterial, setCanCreateRawMaterial] = useState(false)
  const [roleLoaded, setRoleLoaded] = useState(false)
  const [showAccessPopup, setShowAccessPopup] = useState(false)


  const [detailFields, setDetailFields] = useState({
    transferredTo: "",
    vehicleNumber: "",
    documentNo: "",
    documentDate: "",
    receivedDate: "",
  })

  const detailFieldsEnabled = !!selectedReceiptOption

  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [saving, setSaving] = useState(false)

  const [triggerSearch, setTriggerSearch] = useState(false)
  const [triggerAdd, setTriggerAdd] = useState(false)
  const [triggerSave, setTriggerSave] = useState(false)

  const clientDropdownRef = useRef(null)
  const workOrderDropdownRef = useRef(null)
  const plantLocationDropdownRef = useRef(null)
  const transferredToDropdownRef = useRef(null)
  const detailInputRefs = useRef({})
  const detailFieldOrder = ["vehicleNumber", "documentNo", "documentDate", "receivedDate"]

   const fetchUserRole = async () => {
    try {
      const token = localStorage.getItem("authToken") || localStorage.getItem("token")
      if (!token) {
        setUserRole("guest")
        setCanCreateRawMaterial(false)
        setRoleLoaded(true)
        return
      }

      let parsedToken = token
      if (token.startsWith('"')) parsedToken = JSON.parse(token)

      const response = await axios.get(`${API_NATURAL.API_URL}/user/role`, {
        headers: { Authorization: `Bearer ${parsedToken}` },
      })

      const role = response.data.role?.toLowerCase()
      setUserRole(role || "")

      // ALLOWED ROLES
      const allowedRoles = []
      const allowed = allowedRoles.includes(role)
      setCanCreateRawMaterial(allowed)
    } catch (error) {
      console.error("Role search failed:", error)
      setUserRole("read-only")
      setCanCreateRawMaterial(false)
      toast.error("Permission check failed. Read-only mode activated.")
    } finally {
      setRoleLoaded(true)
    }
  }



  useEffect(() => {
    fetchUserRole()
    fetchClientsFromBitsHeader()
  }, [])

  useEffect(() => {
    if (selectedClient) {
      filterWorkOrdersByClient(selectedClient)
    } else {
      setWorkOrderOptions([])
    }
    setSelectedWorkOrder("")
    setSelectedPlantLocation("")
  }, [selectedClient])

  useEffect(() => {
    if (selectedWorkOrder) {
      filterPlantLocationsByWorkOrder(selectedWorkOrder)
    } else {
      setFilteredPlantLocationOptions([])
    }
    setSelectedPlantLocation("")
  }, [selectedWorkOrder])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (clientDropdownRef.current && !clientDropdownRef.current.contains(event.target)) {
        setShowClientDropdown(false)
      }
      if (workOrderDropdownRef.current && !workOrderDropdownRef.current.contains(event.target)) {
        setShowWorkOrderDropdown(false)
      }
      if (plantLocationDropdownRef.current && !plantLocationDropdownRef.current.contains(event.target)) {
        setShowPlantLocationDropdown(false)
      }
      if (transferredToDropdownRef.current && !transferredToDropdownRef.current.contains(event.target)) {
        setShowTransferredToDropdown(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])
 
  const isButtonsEnabled =
    selectedClient && selectedWorkOrder && selectedPlantLocation && selectedReceiptOption && !loading

  const filteredClientOptions = clientOptions.filter((option) =>
    option.label.toLowerCase().includes(clientSearch.toLowerCase()),
  )

  const filteredWorkOrderOptions = workOrderOptions.filter((option) =>
    option.label.toLowerCase().includes(workOrderSearch.toLowerCase()),
  )

  const filteredPlantLocationOptionsForSearch = filteredPlantLocationOptions.filter((option) =>
    option.label.toLowerCase().includes(plantLocationSearch.toLowerCase()),
  )

  const filteredTransferredToOptions = clientOptions.filter((option) =>
    option.label.toLowerCase().includes(transferredToSearch.toLowerCase()),
  )
  

  const fetchClientsFromBitsHeader = async () => {
    try {
      setLoading(true)
      const clientResponse = await api.get(`${API_BASE_URL}/rawmaterialentry/clients/distinct`)
      if (clientResponse) {
        const clientData = clientResponse.data
        if (Array.isArray(clientData) && clientData.length > 0) {
          const clientOptions = clientData.map((client) => ({
            value: client,
            label: client,
          }))
          setClientOptions(clientOptions)
        } else {
          setClientOptions([])
          toast.warning("No clients found.")
        }
      } else {
        setClientOptions([])
        toast.error("Failed to search clients from server")
      }
    } catch (error) {
      console.error("Error fetching clients:", error)
      setClientOptions([])
      toast.error(`Error connecting to server: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const filterWorkOrdersByClient = async (clientName) => {
    try {
      const response = await api.get(
        `${API_BASE_URL}/rawmaterialentry/workorders/byclient?clientName=${encodeURIComponent(clientName)}`,
      )
      if (response) {
        const data = response.data
        if (Array.isArray(data) && data.length > 0) {
          const workOrderOptions = data.map((workOrder) => ({
            value: workOrder,
            label: workOrder,
          }))
          setWorkOrderOptions(workOrderOptions)
        } else {
          setWorkOrderOptions([])
        }
      } else {
        setWorkOrderOptions([])
      }
    } catch (error) {
      console.error("Error filtering work orders:", error)
      setWorkOrderOptions([])
    }
  }

  const filterPlantLocationsByWorkOrder = async (workOrder) => {
    try {
      const response = await api.get(
        `${API_BASE_URL}/getDistinctBuildingNamesByWorkOrder/details?workOrder=${encodeURIComponent(workOrder)}`,
      )
      if (response) {
        const data = response.data
        if (Array.isArray(data) && data.length > 0) {
          const filteredPlantLocationOptions = data.map((location) => ({
            value: location,
            label: location,
          }))
          setFilteredPlantLocationOptions(filteredPlantLocationOptions)
        } else {
          setFilteredPlantLocationOptions([])
        }
      } else {
        setFilteredPlantLocationOptions([])
      }
    } catch (error) {
      console.error("Error filtering plant locations:", error)
      setFilteredPlantLocationOptions([])
    }
  }

 const handleDetailFieldChange = (field, value) => {
  // Transferred To - max 100 characters
  if (field === "transferredTo") {
    if (value.length > 100) {
      toast.error("Transferred To cannot exceed 100 characters");
      return;
    }
  }

  // Document No - Allow ANY characters (letters, numbers, symbols like / - _ etc.)
  // Only restrict length to 50
  if (field === "documentNo") {
    if (value.length > 50) {
      toast.error("Document Number cannot exceed 50 characters");
      return;
    }
  }

  // Document Date & Received Date - Block future dates
  if (field === "documentDate" || field === "receivedDate") {
    const today = new Date().toISOString().split("T")[0];
    if (value && value > today) {
      toast.error(
        field === "documentDate"
          ? "Document Date cannot be a future date"
          : "Received Date cannot be a future date"
      );
      return;
    }
  }

  // Vehicle Number - no restrictions (free text)

  // If all validations pass → update the state
  setDetailFields((prev) => ({
    ...prev,
    [field]: value,
  }));
};

  const handleTransferredToEditClick = () => {
    setIsTransferredToEditMode(true)
    setDetailFields((prev) => ({
      ...prev,
      transferredTo: "",
    }))
  }

  const handleSearchClick = () => {
    if (!selectedClient || !selectedWorkOrder || !selectedPlantLocation) {
      toast.warning("Please select Client, Work Order, and Building Name to search")
      return
    }
    setTriggerSearch(true)
  }

  const handleAddClick = () => {
    if (!isButtonsEnabled) return
    setTriggerAdd(true)
  }

   const handleAddClickPermission = () => {
    if (!roleLoaded) {
      toast.warning("Checking permissions...")
      return
    }
    if (canCreateRawMaterial) {
      if (!selectedClient || !selectedWorkOrder || !selectedPlantLocation || !selectedReceiptOption) {
        toast.warning("Please fill all required fields first")
        return
      }
      setTriggerAdd(true)
    } else {
      setShowAccessPopup(true)
    }
  }

  const isButtonsEnabledpermission = selectedClient && selectedWorkOrder && selectedPlantLocation && selectedReceiptOption && !loading


  const handleSaveClick = () => {
    if (!isButtonsEnabled) return
    setTriggerSave(true)
  }

  const handleDetailKeyDown = (e, fieldName) => {
    const currentIndex = detailFieldOrder.indexOf(fieldName)
    switch (e.key) {
      case "Enter":
      case "Tab":
      case "ArrowRight":
        e.preventDefault()
        const nextField = currentIndex < detailFieldOrder.length - 1 ? detailFieldOrder[currentIndex + 1] : null
        if (nextField && detailInputRefs.current[nextField]) {
          detailInputRefs.current[nextField].focus()
          detailInputRefs.current[nextField].select()
        }
        break
      case "ArrowLeft":
        e.preventDefault()
        const prevField = currentIndex > 0 ? detailFieldOrder[currentIndex - 1] : null
        if (prevField && detailInputRefs.current[prevField]) {
          detailInputRefs.current[prevField].focus()
          detailInputRefs.current[prevField].select()
        }
        break
      case "ArrowDown":
        e.preventDefault()
        const downField = currentIndex < detailFieldOrder.length - 1 ? detailFieldOrder[currentIndex + 1] : null
        if (downField && detailInputRefs.current[downField]) {
          detailInputRefs.current[downField].focus()
          detailInputRefs.current[downField].select()
        }
        break
      case "ArrowUp":
        e.preventDefault()
        const upField = currentIndex > 0 ? detailFieldOrder[currentIndex - 1] : null
        if (upField && detailInputRefs.current[upField]) {
          detailInputRefs.current[upField].focus()
          detailInputRefs.current[upField].select()
        }
        break
      default:
        break
    }
  }

  const renderCustomDropdown = (
    dropdownName,
    options,
    selectedValue,
    setSelectedValue,
    placeholder,
    searchValue,
    setSearchValue,
    showDropdown,
    setShowDropdown,
    dropdownRef,
    addButtonOnClick,
  ) => {
    return (
      <div className="wrapper_dropdown" ref={dropdownRef}>
        <div className="wrapper_dropdown_trigger" onClick={() => setShowDropdown(!showDropdown)}>
          <span className="wrapper_dropdown_value">{selectedValue || placeholder}</span>
          <FaChevronDown className={`wrapper_dropdown_arrow ${showDropdown ? "rotated" : ""}`} />
        </div>
        {showDropdown && (
          <div className="wrapper_dropdown_portal">
            <div className="wrapper_dropdown_search">
              <div className="search_with_icon">
                <input
                  type="text"
                  placeholder={`Search ${placeholder.toLowerCase()}...`}
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  className="wrapper_search_input"
                  onClick={(e) => e.stopPropagation()}
                />
                <button className="add_client_button" onClick={addButtonOnClick}>
                  <FiPlus size={18} />
                </button>
              </div>
            </div>
            <div className="wrapper_dropdown_options">
              {options.map((option) => (
                <div
                  key={option.value}
                  className="wrapper_dropdown_option"
                  onClick={() => {
                    setSelectedValue(option.value)
                    setShowDropdown(false)
                    setSearchValue("")
                  }}
                >
                  {option.label}
                </div>
              ))}
              {options.length === 0 && <div className="wrapper_dropdown_option disabled">No options found</div>}
            </div>
          </div>
        )}
      </div>
    )
  }

  const getReceiverLabel = () => {
    if (selectedReceiptOption === "receipt") {
      return "Receipt Received from Others"
    } else if (selectedReceiptOption === "transfer") {
      return "Transferred To"
    }
    return "Transferred To"
  }

  return (
    <div className="wrapper_container">
      <div className="wrapper_control_section">
        <div className="wrapper_controls_row">
          <div className="wrapper_field_group">
            <label htmlFor="client">Client:</label>
            {renderCustomDropdown(
              "client",
              filteredClientOptions,
              selectedClient,
              setSelectedClient,
              "Select Client",
              clientSearch,
              setClientSearch,
              showClientDropdown,
              setShowClientDropdown,
              clientDropdownRef,
              () => window.open("/client/management", "_blank"),
            )}
          </div>

          <div className="wrapper_field_group">
            <label htmlFor="workOrder">Work Order:</label>
            {renderCustomDropdown(
              "workOrder",
              filteredWorkOrderOptions,
              selectedWorkOrder,
              setSelectedWorkOrder,
              "Select Work Order",
              workOrderSearch,
              setWorkOrderSearch,
              showWorkOrderDropdown,
              setShowWorkOrderDropdown,
              workOrderDropdownRef,
              () => window.open("/workorder/management", "_blank"),
            )}
          </div>

          <div className="wrapper_field_group">
            <label htmlFor="plantLocation">Building:</label>
            {renderCustomDropdown(
              "plantLocation",
              filteredPlantLocationOptionsForSearch,
              selectedPlantLocation,
              setSelectedPlantLocation,
              "Select Building",
              plantLocationSearch,
              setPlantLocationSearch,
              showPlantLocationDropdown,
              setShowPlantLocationDropdown,
              plantLocationDropdownRef,
              () => window.open("/drawignentry/management", "_blank"),
            )}
          </div>

          <div className="wrapper_action_buttons">
          <RestrictedRoles>
            <button className="wrapper_save_button" onClick={handleSaveClick} disabled={!isButtonsEnabled || saving}>
              {saving ? <AiOutlineLoading3Quarters className="wrapper_loading_icon" /> : <MdSave />} Save
            </button>
            </RestrictedRoles>
            <button
              className="wrapper_search_button"
              onClick={handleSearchClick}
              disabled={!selectedClient || !selectedWorkOrder || !selectedPlantLocation || searching}
              title="Search Entries"
            >
              {searching ? <AiOutlineLoading3Quarters className="wrapper_loading_icon" /> : <MdSearch />}Search
            </button>

            <button
              className="wrapper_add_button"
              onClick={handleAddClickPermission}
              disabled={!roleLoaded || !isButtonsEnabledpermission}
              style={{
                backgroundColor: roleLoaded && canCreateRawMaterial ? "#2563eb" : "#94a3b8",
                cursor: roleLoaded && canCreateRawMaterial && isButtonsEnabled ? "pointer" : "not-allowed",
                opacity: roleLoaded ? (canCreateRawMaterial && isButtonsEnabled ? 1 : 0.7) : 0.6,
              }}
              title={roleLoaded ? (canCreateRawMaterial ? "New Raw Material Entry" : "Access Restricted") : "Loading permissions..."}
            >
              <MdAdd style={{ marginRight: "6px" }} />
              <span>{roleLoaded ? "New Raw Material Entry" : "Loading..."}</span>
            </button>

          </div>
        </div>

        {detailFieldsEnabled && (
          <div className="wrapper_detail_fields_section">
            <div className="wrapper_detail_fields_grid">
              <div className="wrapper_detail_field">
                <label className="wrapper_detail_label">
                  {getReceiverLabel()}
                  <span className="wrapper_required">*</span>
                </label>
                {isTransferredToEditMode ? (
                  <input
                    type="text"
                    value={detailFields.transferredTo}
                    onChange={(e) => handleDetailFieldChange("transferredTo", e.target.value)}
                    className="wrapper_detail_input"
                    placeholder="Enter transferred to"
                  />
                ) : (
                  <div className="wrapper_dropdown" ref={transferredToDropdownRef}>
                    <div
                      className="wrapper_dropdown_trigger"
                      onClick={() => setShowTransferredToDropdown(!showTransferredToDropdown)}
                    >
                      <span className="wrapper_dropdown_value">
                        {detailFields.transferredTo || "Select from clients"}
                      </span>
                      <FaChevronDown
                        className={`wrapper_dropdown_arrow ${showTransferredToDropdown ? "rotated" : ""}`}
                      />
                    </div>
                    {showTransferredToDropdown && (
                      <div className="wrapper_dropdown_portal">
                        <div className="wrapper_dropdown_search">
                          <div className="search_with_icon">
                            <input
                              type="text"
                              placeholder="Search clients..."
                              value={transferredToSearch}
                              onChange={(e) => setTransferredToSearch(e.target.value)}
                              className="wrapper_search_input"
                              onClick={(e) => e.stopPropagation()}
                            />
                            <button
                              className="add_client_button"
                              onClick={() => window.open("/client/management", "_blank")}
                            >
                              <FiPlus size={18} />
                            </button>
                          </div>
                        </div>
                        <div className="wrapper_dropdown_options">
                          {filteredTransferredToOptions.map((option) => (
                            <div
                              key={option.value}
                              className="wrapper_dropdown_option"
                              onClick={() => {
                                handleDetailFieldChange("transferredTo", option.value)
                                setShowTransferredToDropdown(false)
                                setTransferredToSearch("")
                              }}
                            >
                              {option.label}
                            </div>
                          ))}
                          {filteredTransferredToOptions.length === 0 && (
                            <div className="wrapper_dropdown_option disabled">No clients found</div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <BiSolidEdit
                  className="wrapper_edit_icon"
                  onClick={handleTransferredToEditClick}
                  title="Edit Transferred To"
                />
              </div>

              <div className="wrapper_detail_field">
                <label className="wrapper_detail_label">
                  Vehicle Number
                  <span className="wrapper_required">*</span>
                </label>
                <input
                  ref={(el) => (detailInputRefs.current["vehicleNumber"] = el)}
                  type="text"
                  value={detailFields.vehicleNumber}
                  onChange={(e) => {
                    handleDetailFieldChange("vehicleNumber", e.target.value)
                  }}
                  onKeyDown={(e) => handleDetailKeyDown(e, "vehicleNumber")}
                  className="wrapper_detail_input"
                  placeholder="Enter vehicle number"
                />
              </div>

              <div className="wrapper_detail_field">
                <label className="wrapper_detail_label">
                  Document No
                  <span className="wrapper_required">*</span>
                </label>
                <input
  ref={(el) => (detailInputRefs.current["documentNo"] = el)}
  type="text"
  value={detailFields.documentNo}
  onChange={(e) => handleDetailFieldChange("documentNo", e.target.value)}
  onKeyDown={(e) => handleDetailKeyDown(e, "documentNo")}
  className="wrapper_detail_input"
  placeholder="e.g. INV-2026/001, GRN/ABC-123"
/>
              </div>

              <div className="wrapper_detail_field">
                <label className="wrapper_detail_label">Document Date</label>
                <input
  ref={(el) => (detailInputRefs.current["documentDate"] = el)}
  type="date"
  value={detailFields.documentDate}
  onChange={(e) => handleDetailFieldChange("documentDate", e.target.value)}
  onKeyDown={(e) => handleDetailKeyDown(e, "documentDate")}
  className="wrapper_detail_input"
  max={new Date().toISOString().split("T")[0]}  // Prevents picking future dates
/>
              </div>

              <div className="wrapper_detail_field">
                <label className="wrapper_detail_label">Received Date</label>
                <input
                  ref={(el) => (detailInputRefs.current["receivedDate"] = el)}
                  type="date"
                  value={detailFields.receivedDate}
                  onChange={(e) => handleDetailFieldChange("receivedDate", e.target.value)}
                  onKeyDown={(e) => handleDetailKeyDown(e, "receivedDate")}
                  className="wrapper_detail_input"
                  max={new Date().toISOString().split("T")[0]}
                />
              </div>
            </div>
          </div>
        )}

        {showAccessPopup && (
        <div style={{
          position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.6)",
          display: "flex", justifyContent: "center", alignItems: "center", zIndex: 9999
        }}>
          <div style={{
            backgroundColor: "#fff", padding: "35px", borderRadius: "15px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.3)", textAlign: "center", width: "350px"
          }}>
            <h2 style={{ color: "#ef4444", marginBottom: "15px" }}>Access Restricted</h2>
            <p style={{ marginBottom: "25px", color: "#475569", fontSize: "15px" }}>
              Your role is <b>{userRole.toUpperCase()}</b>. <br />
              You don’t have permission to <b>create new raw material entries</b>.
            </p>
            <button
              onClick={() => setShowAccessPopup(false)}
              style={{
                backgroundColor: "#2563eb", color: "white", padding: "10px 25px",
                border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: "bold"
              }}
            >
              OK
            </button>
          </div>
        </div>
      )}
      </div>

      <RawMaterialEntry
        selectedClient={selectedClient}
        selectedWorkOrder={selectedWorkOrder}
        selectedPlantLocation={selectedPlantLocation}
        selectedReceiptOption={selectedReceiptOption}
        detailFields={detailFields}
        setDetailFields={setDetailFields}
        triggerSearch={triggerSearch}
        setTriggerSearch={setTriggerSearch}
        triggerAdd={triggerAdd}
        setTriggerAdd={setTriggerAdd}
        triggerSave={triggerSave}
        setTriggerSave={setTriggerSave}
        setSearching={setSearching}
        setSaving={setSaving}
      />
    </div>
  )
}

export default RawMaterialEntryWrapper;