import { X, Star } from 'lucide-react';
import { useState } from "react";
import AssignRole from "../Main Mech Component/AssignRole";
import UserRolesModal from "../Main Mech Component/UserRolesModal";  
import '../Design Component/user-administration.css';

const UserAdminTwo = ({ onBackToHome }) => {
  const [showAssignRole, setShowAssignRole] = useState(false);
  const [showUserRolesModal, setShowUserRolesModal] = useState(false);  

  const cards = [
    { title: "Assign Roles", icon: <Star size={16} className="userBananaAdmin-icon" />, highlight: true },
    { title: "Profile", icon: <Star size={16} className="userBananaAdmin-icon" />, highlight: true },
    { title: "Sales Rep", icon: <Star size={16} className="userBananaAdmin-icon" />, highlight: true },
    { title: "User Roles", icon: <Star size={16} className="userBananaAdmin-icon" />, highlight: true },
    { title: "Users", icon: <Star size={16} className="userBananaAdmin-icon" />, highlight: true },
  ];

  const handleCardClick = (cardTitle) => {
    if (cardTitle === "Assign Roles") {
      setShowAssignRole(true);
    } else if (cardTitle === "User Roles") { // Handle click for User Roles card
      setShowUserRolesModal(true);
    }
  };

  const handleBackToMain = () => {
    setShowAssignRole(false);
  };

  const handleCloseUserRolesModal = () => { // Handler to close the User Roles modal
    setShowUserRolesModal(false);
  };

  if (showAssignRole) {
    return <AssignRole onBack={handleBackToMain} onBackToHome={onBackToHome} />;
  }

  return (
    <div className="userAppleAdmin-container">
      <div className="userOrangeAdmin-header">
        <h2 className="userGrapeAdmin-title">User Administration</h2>
        <button className="userMangoAdmin-backButton" onClick={onBackToHome} aria-label="Back to Home">
          <X size={20} style={{ color: "red", fontWeight: "bold" }} />
        </button>
      </div>
      <div className="userPeachAdmin-grid">
        {cards.map((card, index) => (
          <div
            key={index}
            className={`userPineappleAdmin-card ${card.highlight ? "userCherryAdmin-highlight" : ""}`}
            onClick={() => handleCardClick(card.title)}
            style={{ cursor: "pointer" }}
          >
            <div className="userStrawberryAdmin-header">
              <h3 className="userLemonAdmin-title">{card.title}</h3>
              {card.icon}
            </div>
            <div className="userWatermelonAdmin-content">
              <p className="userKiwiAdmin-noItems">Click Here to Know More</p>
            </div>
          </div>
        ))}
      </div>

      {showUserRolesModal && (
        <UserRolesModal
          onClose={handleCloseUserRolesModal}
          onSave={() => {
            alert("Save functionality would go here!");
            handleCloseUserRolesModal();
          }}
        />
      )}
    </div>
  );
};

export default UserAdminTwo;
