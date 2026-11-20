import "../InvoiceComponent/Letterhead.css"
import logob from '../assets/Letterhead FINAL logo.jpg'

const LetterHead = ({ children }) => {
  return (
    <div className="letterhead-container">
      {/* Header Section */}
      <div className="header-section">
        <div className="logo-and-cin">
          <div className="logo-container">
            <img src={logob} alt="BIPL Logo" className="company-logo" />
          </div>
          <div className="cin-number">
            <strong>CIN : U45309KA2019PTC127399</strong>
          </div>
        </div>

        <div className="company-details">
          <h1 className="company-name">BELLARY INFRASTRUCTURE PRIVATE LIMITED</h1>
          <div className="address-info">
            <p>
              <strong>No. 122/B, Ashwini Nilaya, Sonthalinganna Colony, Near MBSL School,</strong>
            </p>
            <p>
              <strong>Gandhi Nagar, Bellary - 583 103.</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Vertical Color Strips */}
      

      {/* Main Content Area with Watermark */}
      <div className="content-area">
        <div className="watermark-logo">
          <img src="/bipl-logo.png" alt="BIPL Watermark" />
        </div>
        {/* Content goes here - this is where invoice will be rendered */}
        {children}
      </div>

      {/* Footer Section */}
      <div className="footer-section">
        <div className="footer-content">
          <div className="footer-left">
            <div className="phone-info">
              <span className="icon">📱</span>
              <div className="phone-numbers">
                <p>
                  <strong>+91 90352 99266</strong>
                </p>
                <p>
                  <strong>+91 90085 43794</strong>
                </p>
              </div>
            </div>
          </div>

          <div className="footer-center">
            <div className="website-info">
              <span className="icon">🌐</span>
              <p>
                <strong>www.bellaryinfrastructure.com</strong>
              </p>
            </div>
          </div>

          <div className="footer-right">
            <div className="email-info">
              <span className="icon">✉️</span>
              <div className="email-addresses">
                <p>
                  <strong>info@bellaryinfrastructure.com</strong>
                </p>
                <p>
                  <strong>srinivas@bellaryinfrastructure.com</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LetterHead;
