 

import React from "react"

import { useState, useEffect } from "react"
import axios from "axios"
import "../ReportsNewComponent/Reportemplatethree.css"
import API_NATURAL from "../config/api"

const BASE_URL = `${API_NATURAL.MAIN_API}`

const ReportTemplateThreeNefty = () => {
  // State for dropdown options
  const [workOrders, setWorkOrders] = useState([])
  const [departments, setDepartments] = useState([])
  const [serviceDescriptions, setServiceDescriptions] = useState([])
  const [raNumbers, setRaNumbers] = useState([])

  // State for selected values
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [selectedDepartment, setSelectedDepartment] = useState("")
  const [selectedServiceDescription, setSelectedServiceDescription] = useState("")
  const [selectedRaNo, setSelectedRaNo] = useState("")

  // State for results
  const [searchResults, setSearchResults] = useState([])
  const [filteredResults, setFilteredResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // State for pagination/smart filtering
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(20) // Show 20 items per page initially
  const [showAll, setShowAll] = useState(false)

  // State for order ID mapping
  const [orderIdMapping, setOrderIdMapping] = useState({})
  const [bitsSessionData, setBitsSessionData] = useState([])

  // Fetch work orders on component mount
  useEffect(() => {
    fetchWorkOrders()
  }, [])

  // Fetch work orders
  const fetchWorkOrders = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${BASE_URL}/api/V2.0/getworkorder/number`)
      console.log("Work orders response:", response.data)
      setWorkOrders(response.data || [])
    } catch (error) {
      console.error("Error fetching work orders:", error)
      setError("Failed to fetch work orders")
    } finally {
      setLoading(false)
    }
  }

  // Fetch departments when work order is selected
  const fetchDepartments = async (workOrder) => {
    try {
      setLoading(true)
      // Encode work order for Base64 API
      const encodedWorkOrder = btoa(workOrder)
      const response = await axios.get(`${BASE_URL}/api/V2.0/getworkorder/base64/${encodedWorkOrder}`)
      console.log("Work order details response:", response.data)

      if (response.data && response.data.department) {
        setDepartments([response.data.department])
        setSelectedDepartment(response.data.department)

        // Store order ID mapping
        if (response.data.orderId) {
          setOrderIdMapping((prev) => ({
            ...prev,
            [workOrder]: response.data.orderId,
          }))
        }
      }
    } catch (error) {
      console.error("Error fetching departments:", error)
      setError("Failed to fetch departments")
      setDepartments([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch service descriptions when work order is selected
  const fetchServiceDescriptions = async (workOrder) => {
    try {
      setLoading(true)
      const response = await axios.get(`${BASE_URL}/api/V2.0/getServiceDescriptionsByWorkOrder/details`, {
        params: { workOrder },
      })
      console.log("Service descriptions response:", response.data)
      setServiceDescriptions(response.data || [])
    } catch (error) {
      console.error("Error fetching service descriptions:", error)
      setError("Failed to fetch service descriptions")
      setServiceDescriptions([])
    } finally {
      setLoading(false)
    }
  }

  // Fetch RA numbers when work order is selected
  const fetchRaNumbers = async (workOrder) => {
    try {
      setLoading(true)
      const response = await axios.get(`${BASE_URL}/api/V2.0/getRaNumbersByWorkOrder/details`, {
        params: { workOrder },
      })
      console.log("RA numbers response:", response.data)
      setRaNumbers(response.data || [])
    } catch (error) {
      console.error("Error fetching RA numbers:", error)
      setError("Failed to fetch RA numbers")
      setRaNumbers([])
    } finally {
      setLoading(false)
    }
  }

  // NEW: Fetch bits session data using the new API
  const fetchBitsSessionData = async (workOrder, raNo) => {
    try {
      console.log("Fetching bits session data for:", { workOrder, raNo })
      const response = await axios.get(`${BASE_URL}/api/V2.0/getBitsSessionNamesByWorkOrderAndRaNo/details`, {
        params: {
          workOrder: workOrder,
          raNo: raNo,
        },
      })
      console.log("Bits session data response:", response.data)

      if (response.data && response.data.success) {
        setBitsSessionData(response.data.data || [])
        return response.data.data || []
      } else {
        console.warn("No bits session data found or API returned error")
        setBitsSessionData([])
        return []
      }
    } catch (error) {
      console.error("Error fetching bits session data:", error)
      // Fallback: try to get from work order only
      try {
        console.log("Trying fallback API for bits session data...")
        const fallbackResponse = await axios.get(`${BASE_URL}/api/V2.0/getBitsSessionNamesByWorkOrder/details`, {
          params: { workOrder },
        })
        console.log("Fallback bits session data:", fallbackResponse.data)

        if (fallbackResponse.data && fallbackResponse.data.success) {
          const fallbackData = fallbackResponse.data.data || []
          // Filter by RA number if available
          const filteredData = raNo ? fallbackData.filter((item) => item.raNo === raNo) : fallbackData
          setBitsSessionData(filteredData)
          return filteredData
        } else {
          setBitsSessionData([])
          return []
        }
      } catch (fallbackError) {
        console.error("Error fetching fallback bits session data:", fallbackError)
        setBitsSessionData([])
        return []
      }
    }
  }

  // Handle work order selection
  const handleWorkOrderChange = (e) => {
    const workOrder = e.target.value
    setSelectedWorkOrder(workOrder)
    setSelectedDepartment("")
    setSelectedServiceDescription("")
    setSelectedRaNo("")
    setDepartments([])
    setServiceDescriptions([])
    setRaNumbers([])
    setSearchResults([])
    setFilteredResults([])
    setBitsSessionData([])
    setCurrentPage(1)
    setShowAll(false)

    if (workOrder) {
      fetchDepartments(workOrder)
      fetchServiceDescriptions(workOrder)
      fetchRaNumbers(workOrder)
    }
  }

  // Handle search
  const handleSearch = async () => {
    if (!selectedWorkOrder || !selectedDepartment || !selectedServiceDescription || !selectedRaNo) {
      setError("Please select all dropdown options before searching")
      return
    }

    try {
      setLoading(true)
      setError("")

      console.log("Starting search with:", {
        workOrder: selectedWorkOrder,
        department: selectedDepartment,
        serviceDescription: selectedServiceDescription,
        raNo: selectedRaNo,
      })

      // Fetch bits session data first using the new API
      const bitsData = await fetchBitsSessionData(selectedWorkOrder, selectedRaNo)
      console.log("Fetched bits data:", bitsData)

      // Fetch data from fabrication_drawing_entry
      const fabricationResponse = await axios.get(`${BASE_URL}/api/V2.0/getFabricationDataByWorkOrderAndRaNo/details`, {
        params: {
          workOrder: selectedWorkOrder,
          raNo: selectedRaNo,
        },
      })

      const fabricationData = fabricationResponse.data?.data || []
      console.log("Fabrication data:", fabricationData)

      // Process and combine the data
      const results = fabricationData.map((item, index) => {
        // Find matching bits session data by drawing number, mark number, or item number
        const matchingBitsData = bitsData.find(
          (bits) =>
            (bits.drawingNo && item.drawingNo && bits.drawingNo === item.drawingNo) ||
            (bits.markNo && item.markNo && bits.markNo === item.markNo) ||
            (bits.itemNo && item.itemNo && bits.itemNo === item.itemNo),
        )

        const bitsSessionName = matchingBitsData?.sessionName || ""
        const fabricationSessionName = item.sessionName || ""

        console.log("Matching data for item:", {
          itemIndex: index,
          drawingNo: item.drawingNo,
          markNo: item.markNo,
          itemNo: item.itemNo,
          bitsSessionName,
          fabricationSessionName,
          matchingBitsData,
        })

        // Calculate remarks based on session name comparison
        let remarks = ""
        if (bitsSessionName && fabricationSessionName) {
          remarks = bitsSessionName === fabricationSessionName ? "0" : fabricationSessionName
        } else if (fabricationSessionName) {
          remarks = fabricationSessionName
        } else if (bitsSessionName) {
          remarks = "No Fab Match"
        } else {
          remarks = "No Data"
        }

        // Calculate total mark weight
        const markWgt = Number.parseFloat(item.totalItemWeight) || 0
        const markQty = Number.parseInt(item.markedQty) || 1
        const totalMarkWgt = markWgt * markQty

        return {
          id: index + 1,
          drawingNo: item.drawingNo || "",
          markNo: item.markNo || "",
          itemNo: item.itemNo || "",
          sectionBits: bitsSessionName, // Session name from bits_drawing_entry
          sectionFab: fabricationSessionName, // Session name from fabrication_drawing_entry
          width: Number.parseFloat(item.width) || 0,
          length: Number.parseFloat(item.length) || 0,
          sectionWeight: Number.parseFloat(item.sessionWeight) || 0,
          itemWgt: Number.parseFloat(item.itemWeight) || 0,
          itemQty: Number.parseInt(item.itemQty) || 0,
          markWgt: markWgt,
          markQty: markQty,
          totalMarkWgt: totalMarkWgt,
          remarks: remarks,
        }
      })

      console.log("Final processed results:", results)

      setSearchResults(results)
      setFilteredResults(results)
      setCurrentPage(1)
      setShowAll(false)
    } catch (error) {
      console.error("Error during search:", error)
      setError("Failed to fetch search results: " + (error.response?.data?.message || error.message))
    } finally {
      setLoading(false)
    }
  }

  // Smart filtering - show items with pagination
  const getDisplayedResults = () => {
    if (showAll) {
      return filteredResults
    }

    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return filteredResults.slice(startIndex, endIndex)
  }

  // Calculate totals
  const calculateTotals = () => {
    const displayedResults = getDisplayedResults()
    const totalMarkWgt = displayedResults.reduce((sum, item) => sum + (item.markWgt || 0), 0)
    const totalMarkQty = displayedResults.length > 0 ? displayedResults[0].markQty : 0
    const grandTotal = totalMarkWgt * totalMarkQty

    // Also calculate grand totals for all results
    const allTotalMarkWgt = filteredResults.reduce((sum, item) => sum + (item.markWgt || 0), 0)
    const allGrandTotal = allTotalMarkWgt * (filteredResults.length > 0 ? filteredResults[0].markQty : 0)

    return {
      totalMarkWgt: totalMarkWgt.toFixed(2),
      totalMarkQty,
      grandTotal: grandTotal.toFixed(2),
      allTotalMarkWgt: allTotalMarkWgt.toFixed(2),
      allGrandTotal: allGrandTotal.toFixed(2),
    }
  }

  const totals = calculateTotals()
  const displayedResults = getDisplayedResults()
  const totalPages = Math.ceil(filteredResults.length / itemsPerPage)

  // Group results by drawing number and mark number for smart display
  const groupedResults = displayedResults.reduce((acc, item) => {
    const key = `${item.drawingNo}-${item.markNo}`
    if (!acc[key]) {
      acc[key] = []
    }
    acc[key].push(item)
    return acc
  }, {})

  return (
    <div className="report-template-three">
      <div className="header">
        <h1>Report Template Three</h1>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="filters-section">
        <div className="filter-row">
          <div className="filter-group">
            <label htmlFor="workOrder">Work Order:</label>
            <select id="workOrder" value={selectedWorkOrder} onChange={handleWorkOrderChange} disabled={loading}>
              <option value="">Select Work Order</option>
              {workOrders.map((workOrder, index) => (
                <option key={index} value={workOrder}>
                  {workOrder}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="department">Department:</label>
            <select
              id="department"
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              disabled={loading || !selectedWorkOrder}
            >
              <option value="">Select Department</option>
              {departments.map((dept, index) => (
                <option key={index} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="serviceDescription">Service Description:</label>
            <select
              id="serviceDescription"
              value={selectedServiceDescription}
              onChange={(e) => setSelectedServiceDescription(e.target.value)}
              disabled={loading || !selectedWorkOrder}
            >
              <option value="">Select Service Description</option>
              {serviceDescriptions.map((service, index) => (
                <option key={index} value={service}>
                  {service}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="raNo">RA NO:</label>
            <select
              id="raNo"
              value={selectedRaNo}
              onChange={(e) => setSelectedRaNo(e.target.value)}
              disabled={loading || !selectedWorkOrder}
            >
              <option value="">Select RA NO</option>
              {raNumbers.map((raNo, index) => (
                <option key={index} value={raNo}>
                  {raNo}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="search-section">
          <button
            className="search-button"
            onClick={handleSearch}
            disabled={
              loading || !selectedWorkOrder || !selectedDepartment || !selectedServiceDescription || !selectedRaNo
            }
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>
      </div>

      {filteredResults.length > 0 && (
        <div className="results-section">
          <div className="results-header">
            <h2>Search Results</h2>
            <div className="results-info">
              <span>
                Total Records: {filteredResults.length} | Showing: {displayedResults.length}
              </span>
              {!showAll && totalPages > 1 && (
                <button className="show-all-button" onClick={() => setShowAll(true)}>
                  Show All Records
                </button>
              )}
              {showAll && (
                <button className="show-paginated-button" onClick={() => setShowAll(false)}>
                  Show Paginated
                </button>
              )}
            </div>
          </div>

          <div className="table-container">
            <table className="results-table">
              <thead>
                <tr>
                  <th>Drawing No</th>
                  <th>Mark No</th>
                  <th>Item No</th>
                  <th>Section Bits</th>
                  <th>Section Fab</th>
                  <th>Width</th>
                  <th>Length</th>
                  <th>Section Weight</th>
                  <th>Item Wgt</th>
                  <th>Item Qty</th>
                  <th>Mark Wgt</th>
                  <th>Mark Qty</th>
                  <th>Total Mark Wgt</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(groupedResults).map(([key, items], groupIndex) => (
                  <React.Fragment key={key}>
                    {items.map((item, itemIndex) => (
                      <tr key={`${key}-${itemIndex}`} className={itemIndex === 0 ? "first-row" : "subsequent-row"}>
                        <td>{itemIndex === 0 ? item.drawingNo : ""}</td>
                        <td>{itemIndex === 0 ? item.markNo : ""}</td>
                        <td>{item.itemNo}</td>
                        <td>{item.sectionBits}</td>
                        <td>{item.sectionFab}</td>
                        <td>{item.width}</td>
                        <td>{item.length}</td>
                        <td>{item.sectionWeight}</td>
                        <td>{item.itemWgt}</td>
                        <td>{item.itemQty}</td>
                        <td>{item.markWgt}</td>
                        <td>{itemIndex === 0 ? item.markQty : ""}</td>
                        <td>{item.totalMarkWgt.toFixed(2)}</td>
                        <td>{item.remarks}</td>
                      </tr>
                    ))}
                    {/* Add gap rows between groups */}
                    {groupIndex < Object.entries(groupedResults).length - 1 && (
                      <>
                        <tr className="gap-row">
                          <td colSpan="14"></td>
                        </tr>
                        <tr className="gap-row">
                          <td colSpan="14"></td>
                        </tr>
                      </>
                    )}
                  </React.Fragment>
                ))}
                <tr className="totals-row">
                  <td colSpan="10">
                    <strong>Page Total:</strong>
                  </td>
                  <td>
                    <strong>{totals.totalMarkWgt}</strong>
                  </td>
                  <td></td>
                  <td>
                    <strong>{totals.grandTotal}</strong>
                  </td>
                  <td></td>
                </tr>
                {showAll && (
                  <tr className="grand-totals-row">
                    <td colSpan="10">
                      <strong>Grand Total (All Records):</strong>
                    </td>
                    <td>
                      <strong>{totals.allTotalMarkWgt}</strong>
                    </td>
                    <td></td>
                    <td>
                      <strong>{totals.allGrandTotal}</strong>
                    </td>
                    <td></td>
                  </tr>
                )}
                <tr className="calculation-row">
                  <td colSpan="14">
                    <strong>
                      Calculation: Mark Wgt ({showAll ? totals.allTotalMarkWgt : totals.totalMarkWgt}) × Mark Qty (
                      {totals.totalMarkQty}) = Total Mark Wgt ({showAll ? totals.allGrandTotal : totals.grandTotal})
                    </strong>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {!showAll && totalPages > 1 && (
            <div className="pagination">
              <button
                className="pagination-button"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                Previous
              </button>
              <span className="pagination-info">
                Page {currentPage} of {totalPages}
              </span>
              <button
                className="pagination-button"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      {loading && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading...</p>
        </div>
      )}
    </div>
  )
}

export default ReportTemplateThreeNefty;
