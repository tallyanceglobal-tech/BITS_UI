 

import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdSave } from "react-icons/md"

const MoveToErectionPopup = ({
  showMoveToErectionPopup,
  setShowMoveToErectionPopup,
  availableMarkNosForErection,
  selectedMarkNosForErection,
  handleMarkNoSelection,
  handleSaveToErection,
  loading,
}) => {
  if (!showMoveToErectionPopup) return null
  return (
    <div className="fab-popup-overlay-shark">
      <div className="fab-popup-container-whale">
        <div className="fab-popup-header-dolphin">
          <h3>Mark No.</h3>
          <button onClick={() => setShowMoveToErectionPopup(false)} className="fab-popup-close-octopus">
            ✕
          </button>
        </div>
        <div className="fab-popup-content-squid">
          <div className="fab-multiselect-container-jellyfish">
            <div className="fab-multiselect-label-starfish">Select Mark No(s):</div>
            <div className="fab-multiselect-options-seahorse">
              {availableMarkNosForErection.map((markNo, index) => (
                <label key={`popup_mark_${index}`} className="fab-checkbox-label-crab">
                  <input
                    type="checkbox"
                    checked={selectedMarkNosForErection.includes(markNo)}
                    onChange={() => handleMarkNoSelection(markNo)}
                    className="fab-checkbox-input-lobster"
                  />
                  <span className="fab-checkbox-text-shrimp">{markNo}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="fab-popup-actions-turtle">
          <button
            onClick={() => setShowMoveToErectionPopup(false)}
            className="fab-popup-button-seal fab-cancel-button-walrus"
          >
            Cancel
          </button>
          <button
            onClick={handleSaveToErection}
            className="fab-popup-button-seal fab-save-button-penguin"
            disabled={loading || selectedMarkNosForErection.length === 0}
          >
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                <span>Moving...</span>
              </>
            ) : (
              <>
                <MdSave />
                <span>Finish All</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default MoveToErectionPopup;
