import { useState } from "react"
import PoentrydatabseseTable from "../POEntry Component/POentryDatabaseTable"
import OutEntryDatabaseTable from "../POEntry Component/OutEntryDatabaseTable"
import "../POEntry Component/workorderentry.css"

const WorkOrderEntry = () => {
  const [currentView, setCurrentView] = useState("selection")

  const handleWorkOrderIn = () => setCurrentView("workOrderIn")
  const handleWorkOrderOut = () => setCurrentView("workOrderOut")
  const handleBackToSelection = () => setCurrentView("selection")

  if (currentView === "workOrderIn") {
    return <PoentrydatabseseTable onBackToSelection={handleBackToSelection} />
  }

  if (currentView === "workOrderOut") {
    return <OutEntryDatabaseTable onBackToSelection={handleBackToSelection} />
  }

  return (
    <div className="wo-root">
      <div className="wo-shell">

        <div className="wo-eyebrow">
          <span className="wo-eyebrow-text">PURCHASE ORDER SYSTEM</span>
        </div>

        <div className="wo-heading-block">
          <h1 className="wo-title">Work Order Entry</h1>
          <p className="wo-desc">Select an operation to continue</p>
        </div>

        <div className="wo-divider" />

        <div className="wo-cards">
          <button className="wo-card" onClick={handleWorkOrderIn}>
            <div className="wo-card-left">
              <div className="wo-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 11l3 3L22 4" />
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
                </svg>
              </div>
              <div className="wo-card-body">
                <span className="wo-card-label">Work Order In</span>
                <span className="wo-card-sub">Manage incoming purchase orders</span>
              </div>
            </div>
            <div className="wo-card-arrow">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </div>
          </button>

          <button className="wo-card" onClick={handleWorkOrderOut}>
            <div className="wo-card-left">
              <div className="wo-icon-wrap">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 17l5-5-5-5" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                </svg>
              </div>
              <div className="wo-card-body">
                <span className="wo-card-label">Work Order Out</span>
                <span className="wo-card-sub">Process outgoing purchase orders</span>
              </div>
            </div>
            <div className="wo-card-arrow">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </div>
          </button>
        </div>

        <p className="wo-footer-text">Select an option above to proceed</p>

      </div>
    </div>
  )
}

export default WorkOrderEntry;