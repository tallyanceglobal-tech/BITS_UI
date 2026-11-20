import { useState, useEffect, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../ReportsNewComponent/Reportemplatethree.css";
import API_NATURAL from "../config/api";


const API_NATURAL_ONE = `${API_NATURAL.MAIN_API}/api/V2.0`;

const ReportTemplateSquareMeterErectionOriginal = ({
  clientName,
  workOrder,
  department,
  serviceDescription,
  raNo,
  orderId,
  dataModule,
  onBack,
}) => {
  // Hi bill: State for data, loading, and preview
  const [data, setData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const componentRef = useRef(null);

  // Hi bill: Fetch data from square_meter_erection_module and process correctly
  useEffect(() => {
    const fetchData = async () => {
      if (!orderId || !raNo) return;
      setIsLoading(true);
      try {
        const response = await fetch(
          `${API_NATURAL_ONE}/getSquareMeterErectionData/details?orderId=${encodeURIComponent(orderId)}&raNo=${encodeURIComponent(raNo)}`
        );
        if (!response.ok) {
          throw new Error(response.statusText);
        }
        const result = await response.json();
        if (Array.isArray(result) && result.length > 0) {
          // Hi bill: Group data by drawingNo and markNo to calculate each_mark_length
          const groupedData = result.reduce((acc, item) => {
            const key = `${item.drawingNo}-${item.markNo}`;
            if (!acc[key]) {
              acc[key] = {
                drawing_no: item.drawingNo || "N/A",
                mark_no: item.markNo || "N/A",
                each_mark_length: 0,
                mark_qty: item.markQty || 1, // Take mark_qty from first row
                remarks: item.remarks || "N/A",
              };
            }
            acc[key].each_mark_length += parseFloat(item.totalVolume || 0);
            return acc;
          }, {});
          // Hi bill: Convert grouped data to array and calculate total_mark_length
          const formattedData = Object.values(groupedData).map((item) => ({
            ...item,
            each_mark_length: parseFloat(item.each_mark_length).toFixed(2),
            total_mark_length: (item.each_mark_length * item.mark_qty).toFixed(2),
          }));
          setData(formattedData);
        } else {
          setData([]);
          toast.warning("No data found for the selected criteria.");
        }
      } catch (error) {
        console.error("Error fetching square meter erection data:", error);
        toast.error("Unable to load report data. Please try again.");
        setData([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [orderId, raNo]);

  // Hi bill: Handle preview button click
  const handlePreview = () => {
    setShowPreview(true);
    setTimeout(() => {
      window.print();
      setShowPreview(false);
    }, 500);
  };

  return (
    <div className="measurement-reports-container">
      <ToastContainer />
      {isLoading && (
        <div className="measurement-loading">
          <div className="measurement-loading-spinner" />
          <span>Loading...</span>
        </div>
      )}

      <div className="measurement-report-detail-view">
        {/* Hi bill: Header section */}
        <div className="measurement-report-detail-header">
          <div className="measurement-report-detail-title">
            <div className="measurement-report-icon">📊</div>
            <h2>Square Meter Erection Report</h2>
          </div>
          <button className="measurement-back-button" onClick={onBack}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M15 18l-6-6 6-6" />
            </svg>
            Back
          </button>
        </div>

        {/* Hi bill: Filters section */}
        <div className="measurement-detail-section">
          <div className="measurement-filter-section">
            <div className="measurement-work-order-group">
              <label className="measurement-filter-label">Client Name</label>
              <div className="measurement-multi-select-display">
                {clientName || "N/A"}
              </div>
            </div>
            <div className="measurement-work-order-group">
              <label className="measurement-filter-label">Work Order</label>
              <div className="measurement-multi-select-display">
                {workOrder || "N/A"}
              </div>
            </div>
            <div className="measurement-work-order-group">
              <label className="measurement-filter-label">Department</label>
              <div className="measurement-multi-select-display">
                {department || "N/A"}
              </div>
            </div>
            <div className="measurement-work-order-group">
              <label className="measurement-filter-label">Service Description</label>
              <div className="measurement-multi-select-display">
                {serviceDescription || "N/A"}
              </div>
            </div>
            <div className="measurement-work-order-group">
              <label className="measurement-filter-label">RA No</label>
              <div className="measurement-multi-select-display">
                {raNo || "N/A"}
              </div>
            </div>
            <div className="measurement-button-group">
              <button className="measurement-preview-btn" onClick={handlePreview}>
                Preview
              </button>
            </div>
          </div>

          {/* Hi bill: Active filters display */}
          <div className="measurement-active-filters">
            <div className="measurement-filters-header">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v4M12 18v4M4 10h16M4 14h16" />
              </svg>
              Active Filters
            </div>
            <div className="measurement-filters-list">
              {clientName && (
                <div className="measurement-filter-tag">
                  <span className="measurement-filter-label">Client:</span>
                  <span className="measurement-filter-value">{clientName}</span>
                </div>
              )}
              {workOrder && (
                <div className="measurement-filter-tag">
                  <span className="measurement-filter-label">Work Order:</span>
                  <span className="measurement-filter-value">{workOrder}</span>
                </div>
              )}
              {department && (
                <div className="measurement-filter-tag">
                  <span className="measurement-filter-label">Department:</span>
                  <span className="measurement-filter-value">{department}</span>
                </div>
              )}
              {serviceDescription && (
                <div className="measurement-filter-tag">
                  <span className="measurement-filter-label">Service:</span>
                  <span className="measurement-filter-value">{serviceDescription}</span>
                </div>
              )}
              {raNo && (
                <div className="measurement-filter-tag">
                  <span className="measurement-filter-label">RA No:</span>
                  <span className="measurement-filter-value">{raNo}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Hi bill: Table section */}
        <div className="measurement-table-section">
          {data.length > 0 ? (
            <div className="measurement-table-wrapper">
              <table className="measurement-data-table">
                <thead>
                  <tr>
                    <th>Drawing No</th>
                    <th>Mark No</th>
                    <th>Each Mark Length</th>
                    <th>Mark Qty</th>
                    <th>Total Mark Length</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {data.map((item, index) => (
                    <tr key={index}>
                      <td>{item.drawing_no}</td>
                      <td>{item.mark_no}</td>
                      <td>{item.each_mark_length}</td>
                      <td>{item.mark_qty}</td>
                      <td>{item.total_mark_length}</td>
                      <td>{item.remarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="measurement-no-data">
              <div className="measurement-no-data-content">
                <svg
                  className="measurement-no-data-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2v4M12 18v4M4 10h16M4 14h16" />
                </svg>
                No data available for the selected criteria.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hi bill: Preview modal for printing */}
      {showPreview && (
        <div className="measurement-preview-modal-overlay">
          <div className="measurement-preview-modal-content" ref={componentRef}>
            <div className="measurement-preview-content">
              <div className="measurement-preview-report-header">
                <h2 className="measurement-preview-report-title">Square Meter Erection Report</h2>
                <p className="measurement-preview-report-subtitle">Generated on {new Date().toLocaleDateString()}</p>
              </div>
              <div className="measurement-preview-project-info">
                <div className="measurement-preview-info-row">
                  <span className="measurement-preview-info-label">Client Name</span>
                  <span className="measurement-preview-info-value">{clientName || "N/A"}</span>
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
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((item, index) => (
                      <tr key={index}>
                        <td>{item.drawing_no}</td>
                        <td>{item.mark_no}</td>
                        <td>{item.each_mark_length}</td>
                        <td>{item.mark_qty}</td>
                        <td>{item.total_mark_length}</td>
                        <td>{item.remarks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="measurement-preview-footer">
                <div className="measurement-preview-vendor-info">
                  <div className="measurement-preview-vendor-label">Client Name</div>
                  <div className="measurement-preview-vendor-value">{clientName || "N/A"}</div>
                </div>
                <div className="measurement-preview-signature">
                  <div className="measurement-preview-signature-company">Your Company Name</div>
                  <div className="measurement-preview-signature-line"></div>
                  <div className="measurement-preview-signature-text">Authorized Signatory</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportTemplateSquareMeterErectionOriginal;