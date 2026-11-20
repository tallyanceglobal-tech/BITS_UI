import { FaExclamationTriangle, FaTimes } from "react-icons/fa"
import { BsFillExclamationTriangleFill } from "react-icons/bs"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdDelete } from "react-icons/md"
import "../Drawingentrydesign/DeleteDrawingEntryPopup.css"

const MODULE_LABELS = {
  fabricationOrRaNo: "Fabrication / RA No",
  erectionModules:   "Erection Modules",
  alignmentModules:  "Alignment Modules",
  paintingModules:   "Painting Modules",
  invoiceModules:    "Invoice Modules",
}

const DeleteDrawingEntryPopup = ({
  isOpen,
  onConfirm,
  onCancel,
  itemData,
  isDeleting = false,
  conflictDetails = null,
  conflictMessage = "",
}) => {
  if (!isOpen) return null

  const hasConflict = !!conflictDetails
  const activeModules = conflictDetails
    ? Object.entries(conflictDetails).filter(([_, val]) => val).map(([key]) => MODULE_LABELS[key] ?? key)
    : []

  return (
    <div className="ddepOverlay" onClick={(e) => e.target === e.currentTarget && !isDeleting && onCancel()}>
      <div className="ddepContainer">

        <div className={`ddepHeader ${hasConflict ? "ddepHeaderWarning" : "ddepHeaderDanger"}`}>
          <div className="ddepHeaderLeft">
            {hasConflict
              ? <BsFillExclamationTriangleFill className="ddepHeaderIcon" />
              : <FaExclamationTriangle className="ddepHeaderIcon" />
            }
            <span className="ddepHeaderTitle">
              {hasConflict ? "Deletion Blocked" : "Delete Drawing Entry"}
            </span>
          </div>
          <button className="ddepCloseBtn" onClick={onCancel} disabled={isDeleting}>
            <FaTimes />
          </button>
        </div>

        <div className="ddepBody">
          <div className="ddepInfoCard">
            <div className="ddepInfoRow">
              <span className="ddepInfoLabel">Drawing No</span>
              <span className="ddepInfoValue">{itemData?.drawingNo || "N/A"}</span>
            </div>
            <div className="ddepInfoDivider" />
            <div className="ddepInfoRow">
              <span className="ddepInfoLabel">Mark No</span>
              <span className="ddepInfoValue">{itemData?.markNo || "N/A"}</span>
            </div>
            <div className="ddepInfoDivider" />
            <div className="ddepInfoRow">
              <span className="ddepInfoLabel">Building</span>
              <span className="ddepInfoValue">{itemData?.attribute2V || "N/A"}</span>
            </div>
          </div>

          {!hasConflict && (
            <div className="ddepDangerNote">
              <FaExclamationTriangle className="ddepDangerNoteIcon" />
              <span>This action is permanent and cannot be undone.</span>
            </div>
          )}
        </div>

        {hasConflict && (
          <div className="ddepConflictBanner">
            <div className="ddepConflictTop">
              <BsFillExclamationTriangleFill className="ddepConflictIcon" />
              <span className="ddepConflictTitle">Active Data Found</span>
            </div>
            <p className="ddepConflictMsg">{conflictMessage}</p>
            {activeModules.length > 0 && (
              <div className="ddepModuleList">
                {activeModules.map((label) => (
                  <span key={label} className="ddepModuleTag">⚠ {label}</span>
                ))}
              </div>
            )}
            <p className="ddepConflictHint">
              Remove all related records from the modules above, then return here to delete this drawing entry.
            </p>
          </div>
        )}

        <div className="ddepFooter">
          <button className="ddepCancelBtn" onClick={onCancel} disabled={isDeleting}>
            {hasConflict ? "Close" : "Cancel"}
          </button>
          {!hasConflict && (
            <button className="ddepConfirmBtn" onClick={onConfirm} disabled={isDeleting}>
              {isDeleting
                ? <><AiOutlineLoading3Quarters className="ddepSpinner" />Deleting...</>
                : <><MdDelete />Confirm Delete</>
              }
            </button>
          )}
        </div>

      </div>
    </div>
  )
}

export default DeleteDrawingEntryPopup;