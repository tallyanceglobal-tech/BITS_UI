import { AiOutlineLoading3Quarters } from "react-icons/ai"
import { MdDelete } from "react-icons/md"

const DeleteModal = ({ showDeleteModal, handleDeleteCancel, handleDeleteConfirm, loading }) => {
  if (!showDeleteModal) return null
  return (
    <div className="fab-popup-overlay-shark">
      <div className="fab-popup-container-whale">
        <div className="fab-popup-header-dolphin">
          <h3>Confirm Delete</h3>
          <button onClick={handleDeleteCancel} className="fab-popup-close-octopus">
            ✕
          </button>
        </div>
        <div className="fab-popup-content-squid">
          <div className="fab-multiselect-container-jellyfish">
            <div className="fab-multiselect-label-starfish">
              Are you sure you want to delete this record? This action cannot be undone.
            </div>
          </div>
        </div>
        <div className="fab-popup-actions-turtle">
          <button onClick={handleDeleteCancel} className="fab-popup-button-seal fab-cancel-button-walrus">
            Cancel
          </button>
          <button
            onClick={handleDeleteConfirm}
            className="fab-popup-button-seal fab-delete-button-penguin"
            disabled={loading}
          >
            {loading ? (
              <>
                <AiOutlineLoading3Quarters className="fab-spin-icon-polar" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <MdDelete />
                <span>Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteModal
