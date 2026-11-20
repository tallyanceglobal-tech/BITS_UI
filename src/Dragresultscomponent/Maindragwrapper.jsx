import { useState, useRef } from "react"
import PivotFieldsSidebar from "../Dragresultscomponent/Pivotablefieldsidebar"
import PivotDataTable from "../Dragresultscomponent/PivotabelTable"
import PivotResultsView from "../Dragresultscomponent/Pivotresultsview"
import "../Dragresultscomponent/draganddropdesign.css"

const MainDragComponent = () => {
  const [currentView, setCurrentView] = useState("main")
  const [showToast, setShowToast] = useState(false)
  const [toastMessage, setToastMessage] = useState("")
  const [sidebarVisible, setSidebarVisible] = useState(true)

  // Excel navigation refs and state
  const inputRefs = useRef({})
  const [activeCell, setActiveCell] = useState({ row: 0, col: 0 })

  // Fields state
  const [selectedFields, setSelectedFields] = useState({
    "Drawing No": true,
    "Mark No": true,
    "Mark Qty": true,
    "Mark Weight": true,
    Section: true,
    "Item No": true,
    "Item Weight": true,
    "Total Item Weight": true,
    "Total Mark Weight": true,
    Remarks: true,
    // Additional fields (unchecked by default)
    "Building Name": false,
    "Work Order": false,
    "Client Name": false,
    "Service Description": false,
    Length: false,
    Status: false,
  })

  const [dropZones, setDropZones] = useState({
    filters: [],
    columns: [],
    rows: [],
    values: [],
  })

  const [filterValues, setFilterValues] = useState({})
  const [tableData, setTableData] = useState([{ id: 1, "S.NO": 1 }])
  const [savedTables, setSavedTables] = useState([])

  const showToastMessage = (message) => {
    setToastMessage(message)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  const handleSave = () => {
    if (dropZones.columns.length === 0) {
      return
    }

    const newTable = {
      id: Date.now(),
      timestamp: new Date().toLocaleString(),
      columns: ["S.NO", ...dropZones.columns],
      data: tableData.filter((row) => dropZones.columns.some((col) => row[col] && row[col].toString().trim() !== "")),
      filters: { ...filterValues },
    }

    setSavedTables((prev) => [...prev, newTable])
    showToastMessage("Data saved successfully!")
  }

  const handleClearSearch = () => {
    setDropZones({
      filters: [],
      columns: [],
      rows: [],
      values: [],
    })
    setFilterValues({})
    setTableData([{ id: 1, "S.NO": 1 }])
  }

  if (currentView === "results") {
    return (
      <div className="tettle-banana-main-wrapper">
        <PivotResultsView
          savedTables={savedTables}
          setSavedTables={setSavedTables}
          setCurrentView={setCurrentView}
          showToastMessage={showToastMessage}
        />
      </div>
    )
  }

  return (
    <div className="tettle-banana-main-wrapper">
      {/* Hamburger Menu Button */}
      {!sidebarVisible && (
        <button className="tettle-orange-menu-trigger" onClick={() => setSidebarVisible(true)}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      )}

      {/* Main Content */}
      <div className="tettle-grape-content-area">
        <div className="tettle-kiwi-header-section">
          <h1>PivotTable</h1>
          <div className="tettle-lime-action-group">
            <button className="tettle-peach-results-button" onClick={() => setCurrentView("results")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
              View Results ({savedTables.length})
            </button>
            <button className="tettle-cherry-clear-button" onClick={handleClearSearch}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
              Clear Search
            </button>
            <button className="tettle-plum-save-button" onClick={handleSave}>
              Save
            </button>
          </div>
        </div>

        <PivotDataTable
          dropZones={dropZones}
          filterValues={filterValues}
          setFilterValues={setFilterValues}
          tableData={tableData}
          setTableData={setTableData}
          activeCell={activeCell}
          setActiveCell={setActiveCell}
          inputRefs={inputRefs}
          showToastMessage={showToastMessage}
        />
      </div>

      {/* Right Sidebar */}
      {sidebarVisible && (
        <PivotFieldsSidebar
          selectedFields={selectedFields}
          setSelectedFields={setSelectedFields}
          dropZones={dropZones}
          setDropZones={setDropZones}
          filterValues={filterValues}
          setFilterValues={setFilterValues}
          tableData={tableData}
          setTableData={setTableData}
          setSidebarVisible={setSidebarVisible}
          showToastMessage={showToastMessage}
        />
      )}

      {/* Toast Notification */}
      {showToast && (
        <div className="tettle-strawberry-toast-notification">
          <div className="tettle-blueberry-toast-content">
            <span>✅ {toastMessage}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default MainDragComponent;
