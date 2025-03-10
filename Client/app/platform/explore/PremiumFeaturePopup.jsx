import React from "react";
import ".../(css)/PremiumFeaturePopup.css";
import ".../(css)/global.css";
import collage from ".../(static-assets)/collage.svg";
import PremiumFeaturePopup1 from "../(static-assets)/premiumFeaturePopup1.svg";
import PremiumFeaturePopup2 from "../(static-assets)/premiumFeaturePopup2.svg";
import PremiumFeaturePopup3 from "../(static-assets)/premiumFeaturePopup3.svg";

const PremiumFeaturePopup = ({ onClose }) => {
    return (
        <div className="premium-popup-overlay">
            <div className="premium-popup">
                <button className="close-btn" onClick={onClose}>
                    &times;
                </button>
                <div className="headtext">Sorry, this is a premium feature!</div>
                <div className="subtext">
                    Unlock Advanced Filtering and more with <span className="highlight"> Collage Premium </span> 
                    <img src={collage} className="collage-icon" alt="Collage Logo" />
                </div>
                <div className="premium-benefits">
                    <div className="benefit">
                        <div className="benefit">
                            <img className="icon" src={PremiumFeaturePopup1} />
                            <span style={{ color: "#8DADFF" }}>Access 1000s of Alumni Insights</span>
                        </div>
                        <div className="benefit">
                            <img className="icon" src={PremiumFeaturePopup2} />
                            <span style={{ color: "#FFE6C1" }}>Advanced Class Filtering</span>
                        </div>
                        <div className="benefit">
                            <img className="icon" src={PremiumFeaturePopup3} />
                            <span style={{ color: "#FFC3C3" }}>AI Course Advising</span>
                        </div>
                    </div>
                </div>
                <div className="popup-actions">
                    <button className="unlock-btn">Unlock Collage Premium</button>
                    <button className="not-today-btn" onClick={onClose}>Not Today</button>
                </div>
            </div>
        </div>
    );
};

export default PremiumFeaturePopup;
