import { useState, useRef, useEffect } from "react"
import { FiArrowLeft, FiSearch, FiCalendar, FiDatabase, FiChevronDown, FiX, FiClock, FiEdit3 } from "react-icons/fi"
import { MdAssignmentInd } from "react-icons/md"
import "../Design Component/dataauditingpage.css"
import api from "../config/apiinstance"
import API_NATURAL from "../config/api"

const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0`

const SearchableDropdown = ({ options, value, onChange, placeholder, loading }) => {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener("mousedown", handler)
    return () => document.removeEventListener("mousedown", handler)
  }, [])

  useEffect(() => { if (!open) setQuery("") }, [open])

  const filtered = options.filter(o => String(o ?? "").toLowerCase().includes(query.toLowerCase()))

  const handleSelect = (opt) => { onChange(opt); setOpen(false); setQuery("") }
  const handleClear = (e) => { e.stopPropagation(); onChange(""); setQuery("") }

  return (
    <div className="da-dropdown" ref={ref}>
      <div
        className={`da-dropdown-trigger ${open ? "da-dropdown-open" : ""}`}
        onClick={() => setOpen(p => !p)}
      >
        <span className={`da-dropdown-value ${!value ? "da-placeholder" : ""}`}>
          {loading ? "Loading..." : value || placeholder}
        </span>
        <div className="da-dropdown-icons">
          {value && (
            <span className="da-dropdown-clear" onClick={handleClear}><FiX size={12} /></span>
          )}
          <FiChevronDown className={`da-chevron ${open ? "da-chevron-up" : ""}`} size={13} />
        </div>
      </div>

      {open && (
        <div className="da-dropdown-menu">
          <div className="da-dropdown-search">
            <FiSearch size={12} />
            <input
              autoFocus
              className="da-dropdown-search-input"
              placeholder="Search..."
              value={query}
              onChange={e => setQuery(e.target.value)}
              onClick={e => e.stopPropagation()}
            />
          </div>
          <div className="da-dropdown-list">
            {filtered.length === 0 ? (
              <div className="da-dropdown-empty">No results</div>
            ) : (
              filtered.map((opt, i) => (
                <div
                  key={i}
                  className={`da-dropdown-item ${value === opt ? "da-dropdown-item-active" : ""}`}
                  onClick={() => handleSelect(opt)}
                >
                  {opt}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

const DATE_TYPE_OPTIONS = [
  { key: "creation", label: "Creation Date", icon: <FiCalendar size={11} />, color: "#4f46e5", bg: "#eef2ff", border: "#c7d2fe" },
  { key: "updating", label: "Last Updated",  icon: <FiEdit3 size={11} />,   color: "#0284c7", bg: "#e0f2fe", border: "#bae6fd" },
]

const DataAuditing = ({ onBack }) => {
  const [workOrders, setWorkOrders] = useState([])
  const [selectedWorkOrder, setSelectedWorkOrder] = useState("")
  const [dateType, setDateType] = useState("creation")
  const [selectedDate, setSelectedDate] = useState("")
  const [tableData, setTableData] = useState([])
  const [searched, setSearched] = useState(false)
  const [loadingWorkOrders, setLoadingWorkOrders] = useState(false)
  const [loadingResults, setLoadingResults] = useState(false)
  const [error, setError] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const rowsPerPage = 10

  useEffect(() => {
    setLoadingWorkOrders(true)
    api.get(`${API_BASE}/drawingworkorderattributes`)
      .then(res => setWorkOrders(res.data || []))
      .catch(() => setError("Failed to load work orders."))
      .finally(() => setLoadingWorkOrders(false))
  }, [])

  const resetResults = () => { setSearched(false); setTableData([]); setCurrentPage(1) }

  const handleWorkOrderChange = (val) => { setSelectedWorkOrder(val); resetResults() }
  const handleDateTypeChange = (key) => { setDateType(key); setSelectedDate(""); resetResults() }
  const handleDateChange = (val) => { setSelectedDate(val); resetResults() }

  const handleSearch = () => {
    if (!selectedWorkOrder) { setError("Please select a Work Order."); return }
    if (!selectedDate) { setError("Please select a date."); return }
    setError("")
    setLoadingResults(true)
    setSearched(false)

    const endpoint = dateType === "creation"
      ? `${API_BASE}/drawingentrycreationauditing`
      : `${API_BASE}/drawingentryupdationgauditing`

    api.get(endpoint, { params: { attribute1V: selectedWorkOrder, date: selectedDate } })
      .then(res => {
        setTableData(res.data || [])
        setSearched(true)
        setCurrentPage(1)
      })
      .catch(() => setError("Failed to fetch audit records. Please try again."))
      .finally(() => setLoadingResults(false))
  }

  const handleReset = () => {
    setSelectedWorkOrder("")
    setDateType("creation")
    setSelectedDate("")
    setTableData([])
    setSearched(false)
    setError("")
    setCurrentPage(1)
  }

  const totalPages = Math.ceil(tableData.length / rowsPerPage)
  const paginatedData = tableData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage)

  const totals = tableData.reduce(
    (acc, row) => ({
      totalItemWeight: acc.totalItemWeight + (Number(row.totalItemWeight) || 0),
      markQty: acc.markQty + (Number(row.markQty) || 0),
      totalMarkWeight: acc.totalMarkWeight + (Number(row.totalMarkWeight) || 0),
    }),
    { totalItemWeight: 0, markQty: 0, totalMarkWeight: 0 }
  )

  const activeDateType = DATE_TYPE_OPTIONS.find(d => d.key === dateType)

  return (
    <div className="da-root">
      <div className="da-topbar">
        <div className="da-topbar-left">
          <button className="da-back-btn" onClick={onBack}>
            <FiArrowLeft size={15} /> Back
          </button>
          <div className="da-topbar-divider" />
          <span className="da-topbar-icon"><MdAssignmentInd size={16} /></span>
          <div>
            <h1 className="da-topbar-title">Data Auditing</h1>
            <p className="da-topbar-sub">Track and verify Drawing Entry Auditing</p>
          </div>
        </div>
        <span className="da-badge">
          <span className="da-dot" />
          {searched ? `${tableData.length} Records` : "Live"}
        </span>
      </div>

      <div className="da-body">
        <div className="da-filter-card">
          <div className="da-filter-label-row">
            <FiDatabase size={12} />
            <span>Filter Records</span>
          </div>

          <div className="da-filter-row">
            <div className="da-field">
              <label className="da-label">Work Order</label>
              <SearchableDropdown
                options={workOrders}
                value={selectedWorkOrder}
                onChange={handleWorkOrderChange}
                placeholder="Select work order"
                loading={loadingWorkOrders}
              />
            </div>

            <div className="da-field" style={{ flex: "0 0 auto", minWidth: 0 }}>
              <label className="da-label">Filter By</label>
              <div style={{
                display: "flex",
                border: "1px solid #dde1e9",
                borderRadius: "7px",
                overflow: "hidden",
                background: "#f8fafc",
                height: "34px",
              }}>
                {DATE_TYPE_OPTIONS.map((opt, i) => {
                  const isActive = dateType === opt.key
                  return (
                    <button
                      key={opt.key}
                      onClick={() => handleDateTypeChange(opt.key)}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "5px",
                        padding: "0 12px",
                        border: "none",
                        borderRight: i === 0 ? "1px solid #dde1e9" : "none",
                        background: isActive ? opt.color : "transparent",
                        color: isActive ? "#fff" : "#64748b",
                        fontSize: "11.5px",
                        fontWeight: isActive ? 700 : 500,
                        cursor: "pointer",
                        transition: "background 0.18s, color 0.18s",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {opt.icon} {opt.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="da-field">
              <label className="da-label" style={{ display: "flex", alignItems: "center", gap: "5px" }}>
                <span style={{ color: activeDateType.color }}>{activeDateType.icon}</span>
                {activeDateType.label}
              </label>
              <div className="da-date-wrap">
                <FiCalendar size={13} className="da-date-icon" style={{ color: activeDateType.color }} />
                <input
                  className="da-input"
                  type="date"
                  value={selectedDate}
                  onChange={e => handleDateChange(e.target.value)}
                  style={{ borderColor: selectedDate ? activeDateType.border : undefined }}
                />
                {selectedDate && (
                  <span className="da-date-clear" onClick={() => handleDateChange("")}>
                    <FiX size={12} />
                  </span>
                )}
              </div>
            </div>

            <div className="da-field da-field-actions">
              <button className="da-search-btn" onClick={handleSearch} disabled={loadingResults}>
                <FiSearch size={13} /> {loadingResults ? "Searching..." : "Search"}
              </button>
              <button className="da-reset-btn" onClick={handleReset}>
                <FiX size={13} /> Reset
              </button>
            </div>
          </div>

          {(selectedWorkOrder || selectedDate) && (
            <div className="da-active-filters">
              {selectedWorkOrder && (
                <span className="da-filter-chip">
                  <FiDatabase size={10} /> {selectedWorkOrder}
                  <span onClick={() => { handleWorkOrderChange("") }}><FiX size={10} /></span>
                </span>
              )}
              <span className="da-filter-chip" style={{ background: activeDateType.bg, color: activeDateType.color, borderColor: activeDateType.border }}>
                {activeDateType.icon} {activeDateType.label}
              </span>
              {selectedDate && (
                <span className="da-filter-chip da-filter-chip-date">
                  <FiCalendar size={10} /> {selectedDate}
                  <span onClick={() => handleDateChange("")}><FiX size={10} /></span>
                </span>
              )}
            </div>
          )}

          {error && <div className="da-error-msg">{error}</div>}
        </div>

        {loadingResults && (
          <div className="da-idle">
            <div className="da-idle-icon da-spin-wrap"><FiSearch size={28} /></div>
            <p className="da-idle-title">Fetching records...</p>
            <p className="da-idle-sub">Please wait while we load audit data</p>
          </div>
        )}

        {searched && !loadingResults && (
          <div className="da-table-card">
            <div className="da-table-header">
              <div className="da-table-header-left">
                <span className="da-table-title">Audit Results</span>
                <span
                  className="da-date-note"
                  style={{ background: activeDateType.bg, color: activeDateType.color, border: `1px solid ${activeDateType.border}` }}
                >
                  {activeDateType.icon} {activeDateType.label}: {selectedDate}
                </span>
                <span className="da-date-note">
                  <FiDatabase size={11} /> {selectedWorkOrder}
                </span>
              </div>
              <span className="da-table-count">{tableData.length} rows</span>
            </div>

            {tableData.length === 0 ? (
              <div className="da-empty">
                <FiSearch size={24} />
                <p>No records found for the selected filters.</p>
              </div>
            ) : (
              <>
                <div className="da-table-scroll">
                  <table className="da-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Building Name</th>
                        <th>Drawing No</th>
                        <th>Mark No</th>
                        <th>Total Item Wt. (kg)</th>
                        <th>Mark Qty</th>
                        <th>Total Mark Wt. (kg)</th>
                        <th>Username</th>
                        <th>Full Name</th>
                        <th>Role</th>
                        <th>Creation Date</th>
                        <th>Last Updated</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedData.map((row, idx) => (
                        <tr key={idx} className={idx % 2 === 0 ? "da-row-even" : "da-row-odd"}>
                          <td className="da-cell-num">{(currentPage - 1) * rowsPerPage + idx + 1}</td>
                          <td><span className="da-building-tag">{row.attribute2V || "-"}</span></td>
                          <td className="da-mono">{row.drawingNo || "-"}</td>
                          <td><span className="da-mark-badge">{row.markNo || "-"}</span></td>
                          <td className="da-weight">{Number(row.totalItemWeight || 0).toFixed(2)} <span className="da-unit">kg</span></td>
                          <td className="da-qty">{Number(row.markQty || 0).toFixed(0)}</td>
                          <td className="da-qty da-qty-total">{Number(row.totalMarkWeight || 0).toFixed(2)}</td>
                          <td className="da-mono">{row.username || "-"}</td>
                          <td className="da-fullname">{row.fullname || "-"}</td>
                          <td>
                            <span className={`da-role-badge ${row.role === "admin" ? "da-role-admin" : "da-role-user"}`}>
                              {row.role || "-"}
                            </span>
                          </td>
                          <td className={`da-date ${dateType === "creation" ? "da-date-highlight" : ""}`}>
                            {row.creationDate || "-"}
                          </td>
                          <td className={`da-date ${dateType === "updating" ? "da-date-highlight" : ""}`}>
                            {row.lastUpdatingDate || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr className="da-tfoot-row">
                        <td colSpan="4" className="da-tfoot-label">Totals</td>
                        <td className="da-tfoot-val">{totals.totalItemWeight.toFixed(2)}</td>
                        <td className="da-tfoot-val">{totals.markQty.toFixed(0)}</td>
                        <td className="da-tfoot-val">{totals.totalMarkWeight.toFixed(2)}</td>
                        <td colSpan="5"></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="da-pagination">
                    <button className="da-page-btn" onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>‹</button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        className={`da-page-btn ${currentPage === page ? "da-page-active" : ""}`}
                        onClick={() => setCurrentPage(page)}
                      >
                        {page}
                      </button>
                    ))}
                    <button className="da-page-btn" onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>›</button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {!searched && !loadingResults && (
          <div className="da-idle">
            <div className="da-idle-icon"><FiDatabase size={28} /></div>
            <p className="da-idle-title">Select filters and search</p>
            <p className="da-idle-sub">Choose a work order, filter type, and date to audit records</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default DataAuditing;