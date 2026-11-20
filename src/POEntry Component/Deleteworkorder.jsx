import { MdClose, MdDelete, MdWarning } from "react-icons/md"
import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { BsFillExclamationTriangleFill } from "react-icons/bs"
import "../POEntry Component/deleteworkorderpopup.css"

const MODULE_LABELS = {
  linesOrDrawingEntry: "Drawing Entry",
  fabricationOrRaNo:   "Fabrication / RA No",
  erectionModules:     "Erection Modules",
  alignmentModules:    "Alignment Modules",
  paintingModules:     "Painting Modules",
  invoiceModules:        "Invoice Modules",
}

const DeleteWorkOrderPopup = ({
  isOpen,
  onClose,
  onConfirm,
  workOrder,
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
    <div className="dwpOverlay" onClick={(e) => e.target === e.currentTarget && !isDeleting && onClose()}>
      <div className="dwpContainer">

        <div className={`dwpHeader ${hasConflict ? "dwpHeaderWarning" : "dwpHeaderDanger"}`}>
          <div className="dwpHeaderLeft">
            {hasConflict
              ? <BsFillExclamationTriangleFill className="dwpHeaderIcon" />
              : <MdWarning className="dwpHeaderIcon" />
            }
            <span className="dwpHeaderTitle">
              {hasConflict ? "Deletion Blocked" : "Delete Work Order"}
            </span>
          </div>
          <button className="dwpCloseBtn" onClick={onClose} disabled={isDeleting}>
            <MdClose />
          </button>
        </div>

        <div className="dwpBody">
          <div className="dwpInfoCard">
            <div className="dwpInfoRow">
              <span className="dwpInfoLabel">Work Order</span>
              <span className="dwpInfoValue">{workOrder?.workOrder ?? "—"}</span>
            </div>
            <div className="dwpInfoDivider" />
            <div className="dwpInfoRow">
              <span className="dwpInfoLabel">Client</span>
              <span className="dwpInfoValue">{workOrder?.plantLocation || "N/A"}</span>
            </div>
          </div>

          {!hasConflict && (
            <div className="dwpDangerNote">
              <MdWarning className="dwpDangerNoteIcon" />
              <span>This action is permanent and cannot be undone.</span>
            </div>
          )}
        </div>

        {hasConflict && (
          <div className="dwpConflictBanner">
            <div className="dwpConflictTop">
              <BsFillExclamationTriangleFill className="dwpConflictIcon" />
              <span className="dwpConflictTitle">Active Data Found</span>
            </div>
            <p className="dwpConflictMsg">{conflictMessage}</p>
            {activeModules.length > 0 && (
              <div className="dwpModuleList">
                {activeModules.map((label) => (
                  <span key={label} className="dwpModuleTag">⚠ {label}</span>
                ))}
              </div>
            )}
            <p className="dwpConflictHint">
              Remove all related records from the modules above, then return here to delete this work order.
            </p>
          </div>
        )}

        <div className="dwpFooter">
          <button className="dwpCancelBtn" onClick={onClose} disabled={isDeleting}>
            {hasConflict ? "Close" : "Cancel"}
          </button>
          {!hasConflict && (
            <button className="dwpConfirmBtn" onClick={onConfirm} disabled={isDeleting}>
              {isDeleting
                ? <><AiOutlineLoading3Quarters className="dwpSpinner" />Deleting...</>
                : <><MdDelete />Confirm Delete</>
              }
            </button>
          )}
        </div>

      </div>
    </div>
  )
}

export default DeleteWorkOrderPopup;