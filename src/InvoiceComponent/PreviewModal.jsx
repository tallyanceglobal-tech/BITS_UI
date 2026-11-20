 

const PreviewModal = ({
  isOpen,
  onClose,
  onContinue,
  invoiceDetails,
  customerDetails,
  vendorDetails,
  workOrderDetails,
  tableData,
  totals,
  amountInWords,
  remarks,
  preparedBy,
  checkedBy,
  formatCurrency,
}) => {
  if (!isOpen) return null

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: "90%", height: "90%" }}>
        <div className="modal-header">
          <h3>Invoice Preview</h3>
          <button className="close-btn" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body" style={{ padding: "20px", overflow: "auto" }}>
          <div style={{ border: "1px solid #ccc", padding: "20px", background: "white" }}>
            <h2 style={{ textAlign: "center", marginBottom: "20px" }}>TAX INVOICE</h2>
            <p>
              <strong>Invoice No:</strong> {invoiceDetails?.invoiceNumber}
            </p>
            <p>
              <strong>Invoice Date:</strong> {invoiceDetails?.invoiceDate}
            </p>
            <p>
              <strong>Work Order:</strong> {invoiceDetails?.workOrder}
            </p>
            <p>
              <strong>Customer:</strong> {customerDetails?.ledgerName}
            </p>
            <p>
              <strong>Total Amount:</strong> ₹{formatCurrency(totals?.grandTotal || 0)}
            </p>
          </div>
        </div>
        <div className="modal-footer">
          <button className="cancel-btn" onClick={onClose}>
            Cancel
          </button>
          <button className="submit-btn" onClick={onContinue}>
            Continue & Download
          </button>
        </div>
      </div>
    </div>
  )
}

export default PreviewModal
