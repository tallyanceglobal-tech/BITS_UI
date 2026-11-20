export const SelectedValuesDisplay = ({
  selectedClientName,
  selectedWorkOrder,
  selectedServiceDescription,
  selectedRaNo,
  getWorkOrderDisplayLabel,
  getServiceDescDisplayLabel,
  getRaNoDisplayLabel,
}) => {
  // Only show if at least one value is selected
  if (!selectedClientName && !selectedWorkOrder && !selectedServiceDescription && !selectedRaNo) {
    return null
  }

  return (
    <div className="prodwrap-selected-section prodwrap-selected-compressed">
      <div className="prodwrap-selected-container">
        <h4>Selected Configuration:</h4>
        <div className="prodwrap-selected-grid prodwrap-selected-grid-compressed">
          {selectedClientName && (
            <div className="prodwrap-selected-item prodwrap-selected-item-compressed">
              <span className="prodwrap-selected-label">Client:</span>
              <span className="prodwrap-selected-value">{selectedClientName}</span>
            </div>
          )}
          {selectedWorkOrder && (
            <div className="prodwrap-selected-item prodwrap-selected-item-compressed">
              <span className="prodwrap-selected-label">Work Order:</span>
              <span className="prodwrap-selected-value">{getWorkOrderDisplayLabel(selectedWorkOrder)}</span>
            </div>
          )}
          {selectedServiceDescription && (
            <div className="prodwrap-selected-item prodwrap-selected-item-compressed">
              <span className="prodwrap-selected-label">Service:</span>
              <span className="prodwrap-selected-value">{getServiceDescDisplayLabel(selectedServiceDescription)}</span>
            </div>
          )}
          {selectedRaNo && (
            <div className="prodwrap-selected-item prodwrap-selected-item-compressed">
              <span className="prodwrap-selected-label">RA NO:</span>
              <span className="prodwrap-selected-value">{getRaNoDisplayLabel(selectedRaNo)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
