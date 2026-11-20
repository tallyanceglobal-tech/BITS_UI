import { useState, useEffect } from "react"
import { FiRefreshCw, FiEdit, FiTrash2, FiCheckCircle, FiX } from "react-icons/fi"
import { toast, ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"
import API_NATURAL from "../config/api"
import "../Fabrication Design/prefabriactedatabledatadesing.css"
import { deduplicateResults } from "../Productionwrappercomponent/deduplicatedresults"  

export const PrefabricatedTable = ({ filterCriteria, onClearResults, onEdit }) => { // NEW: Add onEdit prop
  const [loading, setLoading] = useState(false)
  const [meterData, setMeterData] = useState([])
  const [inchMeterData, setInchMeterData] = useState([])
  const [squareMeterData, setSquareMeterData] = useState([])
  const [cubicMeterData, setCubicMeterData] = useState([])
  const [filteredMeterData, setFilteredMeterData] = useState([])
  const [filteredInchMeterData, setFilteredInchMeterData] = useState([])
  const [filteredSquareMeterData, setFilteredSquareMeterData] = useState([])
  const [filteredCubicMeterData, setFilteredCubicMeterData] = useState([])

  // ... (fetchAllPrefabricatedData and filterData remain the same)

  useEffect(() => {
    fetchAllPrefabricatedData()
  }, [])

  const handleEdit = (id, dataSource, workOrder, raNo, serviceDescription) => { // UPDATED: Use global criteria or row data
    console.log("Edit prefab entry clicked for ID:", id, "from source:", dataSource)
    if (onEdit) {
      // Pass search criteria (from filterCriteria prop or row)
      onEdit(filterCriteria.workOrder, filterCriteria.raNo, filterCriteria.serviceDescription)
    }
  }

  const handleDelete = (id, dataSource) => {
    if (window.confirm("Are you sure you want to delete this record?")) {
      console.log("Delete prefab entry clicked for ID:", id, "from source:", dataSource)
      toast.success(`Record deleted successfully - ID: ${id}`)
      // Add actual delete logic here
    }
  }

  const renderTableRow = (row, globalIndex, dataSource) => {
    return (
      <tr key={`${dataSource}_${row.id || globalIndex}`} className="prefab-table-row">
        <td className="prefab-serial-cell">{globalIndex + 1}</td>
        <td className="prefab-drawing-cell">
          <div className="prefab-drawing-wrapper">
            <span className="prefab-drawing-number">{row.drawingNo || "-"}</span>
          </div>
        </td>
        <td className="prefab-mark-cell">{row.markNo || "-"}</td>
        <td className="prefab-qty-cell">{row.markQty || 0}</td>
        <td className="prefab-vehicle-cell">{row.vehicleNumber || "-"}</td>
        <td className="prefab-plot-cell">{row.plotNumber || "-"}</td>
        <td className="prefab-load-cell">{row.loadNumber || "-"}</td>
        <td className="prefab-each-length-cell">
          {row.eachMarkLength ? Number.parseFloat(row.eachMarkLength).toFixed(3) : "0.000"}
        </td>
        <td className="prefab-total-length-cell">
          {row.totalMarkLength ? Number.parseFloat(row.totalMarkLength).toFixed(3) : "0.000"}
        </td>
        <td className="prefab-remarks-cell">
          <div className="prefab-remarks-wrapper">{row.remarks || "-"}</div>
        </td>
        <td className="prefab-status-cell">
          <div className="prefab-status-badge">
            <FiCheckCircle className="prefab-status-icon" />
            <span>Pre-Fabricated</span>
          </div>
        </td>
        <td className="prefab-actions-cell">
          <div className="prefab-actions">
            <button
              className="prefab-action-btn prefab-edit-btn"
              onClick={() => handleEdit(row.id, dataSource, filterCriteria.workOrder, filterCriteria.raNo, filterCriteria.serviceDescription)} // UPDATED
              title="Edit Record"
            >
              <FiEdit />
            </button>
            <button
              className="prefab-action-btn prefab-delete-btn"
              onClick={() => handleDelete(row.id, dataSource)}
              title="Delete Record"
            >
              <FiTrash2 />
            </button>
          </div>
        </td>
      </tr>
    )
  }

  const totalFilteredRecords =
    filteredMeterData.length +
    filteredInchMeterData.length +
    filteredSquareMeterData.length +
    filteredCubicMeterData.length
  const allFilteredData = [
    ...filteredMeterData,
    ...filteredInchMeterData,
    ...filteredSquareMeterData,
    ...filteredCubicMeterData,
  ]

  // If loading, show loading state
  if (loading) {
    return (
      <div className="prefab-loading-container">
        <div className="prefab-loading-content">
          <FiRefreshCw className="prefab-loading-spinner" />
          <span>Loading prefabricated data...</span>
        </div>
      </div>
    )
  }

  // If no filtered data, show no results message
  if (totalFilteredRecords === 0) {
    return <div></div>
  }

  // Show filtered results table
  return (
    <div className="prefab-results-container">
      <ToastContainer position="top-right" autoClose={3000} />

      <div className="prefab-table-header">
        <h3 className="prefab-results-title">Records ({totalFilteredRecords})</h3>
        <button className="prefab-clear-results-btn" onClick={onClearResults}>
          <FiX /> Clear Results
        </button>
      </div>

      <div className="prefab-table-wrapper">
        <table className="prefab-modern-table">
          <thead>
            <tr>
              <th className="prefab-th-serial">S.No</th>
              <th className="prefab-th-drawing">Drawing No</th>
              <th className="prefab-th-mark">Mark No</th>
              <th className="prefab-th-qty">Mark Qty</th>
              <th className="prefab-th-vehicle">Vehicle No</th>
              <th className="prefab-th-plot">Plot No</th>
              <th className="prefab-th-load">Load No</th>
              <th className="prefab-th-each-length">Each Mark Length</th>
              <th className="prefab-th-total-length">Total Mark Length</th>
              <th className="prefab-th-remarks">Remarks</th>
              <th className="prefab-th-status">Status</th>
              <th className="prefab-th-actions">Actions</th>
            </tr>
          </thead>
          <tbody>
            {deduplicateResults(allFilteredData, true).map((row, index) => {
              let dataSource = "unknown"
              if (index < filteredMeterData.length) {
                dataSource = "post_meter_pre_fabricated_module"
              } else if (index < filteredMeterData.length + filteredInchMeterData.length) {
                dataSource = "post_inch_meter_pre_fabricated_module"
              } else if (
                index <
                filteredMeterData.length + filteredInchMeterData.length + filteredSquareMeterData.length
              ) {
                dataSource = "post_square_meter_pre_fabricated_module"
              } else {
                dataSource = "post_cubic_meter_pre_fabricated_module"
              }
              return renderTableRow(row, index, dataSource)
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}