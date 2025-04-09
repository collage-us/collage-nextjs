import React from "react";
import Link from "next/link";
import { Image } from "@mantine/core";
import {IconX} from "@tabler/icons-react";
// import logo from "../images/logo.png";
import "./premium-popup.css";

function Premium({onClose}) {
    return(
        <div className='premium-popup-card'>
            <div className="premium-popup-right">
                <button className="premium-popup-close" onClick={onClose}><IconX /></button>
            </div>
            <div className="premium-popup-content">
                <h3>Sorry, this is a premium feature!</h3>
                <div className="premium-popup-subtext">
                    <p>Unlock Advanced Filtering and more with <span className='premium-popup-fancy'>Collage Premium</span></p>
                    {/* <img src={logo} alt="logo" className="logo" /> */}
                </div>
                <div className="premium-popup-subtext">
                    <img src="/icons/handshake.svg" className='premium-popup-icons' />
                    <p className="premium-popup-iconText premium-popup-icon1">Access 1000s of Alumni Insights</p>
                    <img src="/icons/activity-schedule-icon.svg" className='premium-popup-icons' />
                    <p className="premium-popup-iconText premium-popup-icon2">Advanced Class Filtering</p>
                    <img src="/icons/ai-icon.svg" className='premium-popup-icons' />
                    <p className="premium-popup-iconText premium-popup-icon3">AI Course Advising</p>
                </div>
                <div className="premium-popup-cta">
                    <Link 
                        href="https://billing.stripe.com/p/login/eVag2T4Cs4dC03SbII"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="premium-popup-unlock"
                    >
                        Unlock Collage Premium
                    </Link>
                    <button className="premium-popup-decline" onClick={onClose}>Not Today</button>
                </div>
            </div>
        </div>
    )};

export default Premium;
