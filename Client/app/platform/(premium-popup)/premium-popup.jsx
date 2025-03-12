import React from "react";
import { Image } from "@mantine/core";
// import logo from "../images/logo.png";
import "./premium-popup.css";

function Premium() {
    return(
        <div className='premium-popup-card'>
            <div className="premium-popup-right">
                <a href="#" className="premium-popup-close"></a>
            </div>
            <div className="premium-popup-content">
                <h3>Sorry, this is a premium feature!</h3>
                <div className="premium-popup-subtext">
                    <p>Unlock Advanced Filtering and more with <span className='premium-popup-fancy'>Collage Premium</span></p>
                    {/* <img src={logo} alt="logo" className="logo" /> */}
                </div>
                <div className="premium-popup-subtext">
                    <Image src="/public/icons/handshake.svg" className='premium-popup-icons' />
                    <p className="premium-popup-iconText premium-popup-icon1">Access 1000s of Alumni Insights</p>
                    <Image src="/public/icons/activity-schedule-icon.svg" className='premium-popup-icons' />
                    <p className="premium-popup-iconText premium-popup-icon2">Advanced Class Filtering</p>
                    <Image src="/public/icons/ai-icon.svg" className='premium-popup-icons' />
                    <p className="premium-popup-iconText premium-popup-icon3">AI Course Advising</p>
                </div>
                <div className="premium-popup-cta">
                    <button className="premium-popup-unlock">Unlock Collage Premium</button>
                    <button className="premium-popup-decline">Not Today</button>
                </div>
            </div>
        </div>
    )};

export default Premium;
