import { useState, useEffect } from "react";
import { FiChevronDown, FiSearch } from "react-icons/fi";
import { IoSearch, IoClose } from "react-icons/io5";
import { MdRefresh } from "react-icons/md";
import "../designdatawisereportscomponent/designdatawisereport.css";
import api from "../config/apiinstance";
import API_NATURAL from "../config/api";

const API_BASE = `${API_NATURAL.MAIN_API}/api/V2.0`;

const SearchableMultiSelect = ({ label, options, selected, onChange, placeholder }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const filteredOptions = options.filter(opt =>
    String(opt ?? "").toLowerCase().includes(String(searchTerm ?? "").toLowerCase())
  );

  const toggleOption = (value) => {
    if (selected.includes(value)) {
      onChange(selected.filter(v => v !== value));
    } else {
      onChange([...selected, value]);
    }
    setIsOpen(false);
  };

  return (
    <div className="data-wise-report-orchid-field">
      <label>{label}</label>
      <div className="custom-multi-select-container">
        <div
          className="custom-multi-select-trigger"
          onClick={() => setIsOpen(!isOpen)}
        >
          <div className="selected-items">
            {selected.length > 0 ? (
              selected.map(item => (
                <span key={item} className="selected-tag">
                  {item}
                  <IoClose
                    className="tag-remove"
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleOption(item);
                    }}
                  />
                </span>
              ))
            ) : (
              <span className="placeholder-text">{placeholder}</span>
            )}
          </div>
          <FiChevronDown className="chevron-icon" />
        </div>

        {isOpen && (
          <div className="custom-multi-select-dropdown">
            <div className="search-input-wrapper">
              <FiSearch className="search-icon" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search..."
                className="dropdown-search-input"
                onClick={(e) => e.stopPropagation()}
              />
            </div>

            <div className="options-list">
              {filteredOptions.length > 0 ? (
                filteredOptions.map(opt => (
                  <div
                    key={opt ?? Math.random()} // fallback key if opt is null/undefined
                    className={`option-item ${selected.includes(opt) ? "selected" : ""}`}
                    onClick={() => toggleOption(opt)}
                  >
                    <input
                      type="checkbox"
                      checked={selected.includes(opt)}
                      readOnly
                      className="option-checkbox"
                    />
                    <span>{opt ?? "(empty)"}</span>
                  </div>
                ))
              ) : (
                <div className="no-results">No options found</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const DrawingEntryReport = ({ selectedType }) => {
  const isAlignmentDrawing = selectedType === "Alignment Drawing Entry";
  const isPaintingDrawing = selectedType === "Painting Drawing Entry";
  const isErectionDrawing = selectedType === "Erection Drawing Entry";
  const isDrawingEntry = selectedType === "Drawing Entry";

  const [plantOptions, setPlantOptions] = useState([]);
  const [workOrderOptions, setWorkOrderOptions] = useState([]);
  const [serviceOptions, setServiceOptions] = useState([]);

  const [filters, setFilters] = useState({
    clients: [],
    workOrders: [],
    services: [],
    fromDate: "",
    toDate: "",
  });

  const [data, setData] = useState([]);
  const [showTable, setShowTable] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    api.get(`${API_BASE}/plantlocations`)
      .then(res => setPlantOptions(res.data || []))
      .catch(err => console.error("Plant locations fetch failed:", err));
  }, []);

  useEffect(() => {
    if (filters.clients.length === 0) {
      setWorkOrderOptions([]);
      setFilters(prev => ({ ...prev, workOrders: [], services: [] }));
      return;
    }

    api.get(`${API_BASE}/workorders`, {
      params: { plantLocations: filters.clients },
      paramsSerializer: (params) => {
        const parts = [];
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
          } else if (value != null) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
          }
        });
        return parts.join('&');
      }
    })
      .then(res => setWorkOrderOptions(res.data || []))
      .catch(err => console.error("Work orders fetch failed:", err));
  }, [filters.clients]);

  useEffect(() => {
    if (filters.workOrders.length === 0) {
      setServiceOptions([]);
      setFilters(prev => ({ ...prev, services: [] }));
      return;
    }

    api.get(`${API_BASE}/servicedescriptions`, {
      params: { workOrders: filters.workOrders },
      paramsSerializer: (params) => {
        const parts = [];
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
          } else if (value != null) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
          }
        });
        return parts.join('&');
      }
    })
      .then(res => {
        const services = res.data || [];
        setServiceOptions(services);
        setFilters(prev => ({ ...prev, services })); // Auto-select all
      })
      .catch(err => console.error("Service descriptions fetch failed:", err));
  }, [filters.workOrders]);

  const handleSearch = () => {
    if (
      filters.clients.length === 0 ||
      filters.workOrders.length === 0 ||
      !filters.fromDate ||
      !filters.toDate
    ) {
      alert("Please select Client Name, Work Order, From Date and To Date!");
      return;
    }

    let endpoint = "/drawingentrydatewisereport";
    if (isErectionDrawing) endpoint = "/erectiondrawingentryreport";
    if (isAlignmentDrawing) endpoint = "/alignmentdrawingentryreport";
    if (isPaintingDrawing) endpoint = "/paintingdrawingentryreport";

    api.get(`${API_BASE}${endpoint}`, {
      params: {
        plantLocations: filters.clients,
        workOrders: filters.workOrders,
        ...(filters.services.length > 0 && { serviceDescs: filters.services }),
        fromDate: filters.fromDate,
        toDate: filters.toDate,
      },
      paramsSerializer: (params) => {
        const parts = [];
        Object.entries(params).forEach(([key, value]) => {
          if (Array.isArray(value)) {
            value.forEach(v => parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`));
          } else if (value != null) {
            parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
          }
        });
        return parts.join('&');
      },
    })
      .then(res => {
        let processedData = res.data || [];

        // Only for Drawing Entry: Group by drawingNo + markNo + creationDate, sum totalItemWeight
        if (isDrawingEntry) {
          const grouped = processedData.reduce((acc, row) => {
            const key = `${row.drawingNo}-${row.markNo}-${row.creationDate}`;
            if (!acc[key]) {
              acc[key] = {
                ...row,
                totalItemWeight: 0,
                markedQty: row.markedQty || 0,
                totalMarkedWgt: row.totalMarkedWgt || 0
              };
            }
            acc[key].totalItemWeight += Number(row.totalItemWeight) || 0;
            return acc;
          }, {});

          processedData = Object.values(grouped);
        }

        setData(processedData);
        setShowTable(true);
        setCurrentPage(1);
      })
      .catch(err => {
        console.error("Report fetch failed:", err);
        alert("Failed to load report. Check console.");
      });
  };

  const handleReset = () => {
    setFilters({
      clients: [],
      workOrders: [],
      services: [],
      fromDate: "",
      toDate: "",
    });
    setData([]);
    setShowTable(false);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const totals = data.reduce(
    (acc, row) => ({
      markWeight: acc.markWeight + (Number(row.totalItemWeight) || Number(row.markWeight) || 0),
      markQty: acc.markQty + (Number(row.markedQty) || Number(row.markQty) || 0),
      totalMarkWeight: acc.totalMarkWeight + (Number(row.totalMarkedWgt) || Number(row.totalMarkWeight) || 0),
    }),
    { markWeight: 0, markQty: 0, totalMarkWeight: 0 }
  );

  return (
    <div className="data-wise-report-sunflower-filters">
      {selectedType && (
        <h3
          style={{
            fontSize: '1.2em',
            textAlign: 'center',
            marginBottom: '1rem',
            color: '#333',
            fontWeight: '500'
          }}
        >
          {selectedType} Date wise report
        </h3>
      )}
      <div className="data-wise-report-sunflower-filters-grid">
        <SearchableMultiSelect
          label="Client Name"
          options={plantOptions}
          selected={filters.clients}
          onChange={vals => setFilters(prev => ({ ...prev, clients: vals }))}
          placeholder="Select Clients..."
        />

        <SearchableMultiSelect
          label="Work Order"
          options={workOrderOptions}
          selected={filters.workOrders}
          onChange={vals => setFilters(prev => ({ ...prev, workOrders: vals }))}
          placeholder="Select Work Orders..."
        />

        <SearchableMultiSelect
          label="Service Description (Optional)"
          options={serviceOptions}
          selected={filters.services}
          onChange={vals => setFilters(prev => ({ ...prev, services: vals }))}
          placeholder="Select Services (optional)"
        />

        <div className="data-wise-report-orchid-field">
          <label>From Date</label>
          <input
            type="date"
            value={filters.fromDate}
            onChange={e => setFilters(prev => ({ ...prev, fromDate: e.target.value }))}
            className="data-wise-report-lily-search"
          />
        </div>

        <div className="data-wise-report-orchid-field">
          <label>To Date</label>
          <input
            type="date"
            value={filters.toDate}
            onChange={e => setFilters(prev => ({ ...prev, toDate: e.target.value }))}
            className="data-wise-report-lily-search"
          />
        </div>
      </div>

      <div className="data-wise-report-peony-buttons">
        <button className="data-wise-report-peony-btn-search" onClick={handleSearch}>
          <IoSearch size={18} /> Search
        </button>
        <button className="data-wise-report-peony-btn-reset" onClick={handleReset}>
          <MdRefresh size={18} /> Reset
        </button>
      </div>

      {showTable && (
        <div className="table-fade-in" style={{ marginTop: "1.5rem" }}>
          <div className="data-wise-report-carnation-table-wrapper">
            <table className="data-wise-report-carnation-table">
              <thead>
                <tr>
                  <th>S No</th>
                  <th>Drawing No</th>
                  <th>Mark No</th>
                  <th>{isDrawingEntry ? "Total Item Weight (kg)" : "Mark Weight (kg)"}</th>
                  <th>Mark Qty</th>
                  <th>Total Mark Weight (kg)</th>
                  <th>RA No</th>
                  <th>Creation Date</th>
                </tr>
              </thead>
              <tbody>
                {paginatedData.map((row, idx) => (
                  <tr key={idx}>
                    <td>{(currentPage - 1) * rowsPerPage + idx + 1}</td>
                    <td>{row.drawingNo || '-'}</td>
                    <td>{row.markNo || '-'}</td>
                    <td>{Number(row.totalItemWeight || row.markWeight)?.toFixed(2) || '-'}</td>
                    <td>{row.markedQty || row.markQty || 0}</td>
                    <td>{Number(row.totalMarkedWgt || row.totalMarkWeight)?.toFixed(2) || '-'}</td>
                    <td>{row.raNo || '-'}</td>
                    <td>{row.creationDate || '-'}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan="3"><strong>Total</strong></td>
                  <td><strong>{totals.markWeight.toFixed(2)}</strong></td>
                  <td><strong>{totals.markQty}</strong></td>
                  <td><strong>{totals.totalMarkWeight.toFixed(2)}</strong></td>
                  <td colSpan="2"></td>
                </tr>
              </tfoot>
            </table>
          </div>

          {data.length > rowsPerPage && (
            <div className="pagination-container">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  className={`pagination-btn ${currentPage === page ? "active" : ""}`}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DrawingEntryReport;