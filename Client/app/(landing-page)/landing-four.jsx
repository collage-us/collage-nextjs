import React from "react";
import Link from "next/link";
import "../(css)/landing.css"

const LandingFour = () => {
  return (
    <div className="section-four">
      <div className="section-four-header">
        <h2 className="section-four-title">Go above and beyond with Collage Premium.</h2>
      </div>

      <div className="section-four-plans-container">
        <div className="section-four-premium-plan">
          <div style={{borderRadius: "20px 20px 0px 0px", borderBottom: "1px solid #E0E2E8", background: "#F0F0F0"}} className="section-four-plan-header">
            <p style={{color: "#747474", fontSize: "28px", fontWeight: "700"}}>
              Basic
            </p>
            <p className="premium-plan-cost">Free</p>
          </div>

          <div className="section-four-plan-stats">
            <p>✔️ 3 AI Alumni Mentor chats</p>
            <p>✔️ 3 AI Course Advisor chats</p>
            <p>✔️ Unlimited access to basic AI Advisor</p>
            <p>✔️ Personalized course recommendations based on your resume, transcript, and schedule</p>
            <p>✔️ Standard class filtering</p>
          </div>

          <Link href="/login" style={{background: "#EFF4FF"}} className="section-four-button">Go to Basic</Link>
        </div>

        <div className="section-four-premium-plan">
          <div style={{borderRadius: "20px 20px 0px 0px", borderBottom: "1px solid #E0E2E8", background: "linear-gradient(90deg, #8DADFF 0%, #FF7C7C 100%)"}} className="section-four-plan-header">
            <p style={{color: "#FFF", fontSize: "28px", fontWeight: "700"}}>Premium</p>
            <p style={{background: "#FFF", color: "#242424"}} className="premium-plan-cost">$3.99/month</p>
          </div>

          <div className="section-four-plan-stats">
            <p style={{fontWeight: "500", fontSize: "15px"}}>Everything from Basic plus:</p>
            <p>✔️ Unlimited AI Alumni Mentor chats trained on thousands of successful alumni profiles</p>
            <p>✔️ Unlimited AI Course Advisor chats trained on your school's unique degree requirements</p>
            <p>✔️ Advanced class filtering (7+ personalized filters)</p>
            {/* <p>✔️ Alumni insights at your fingertips - connect with grads from your dream company or grad school</p> */}
          </div>
          
          <Link href="/login" style={{background: "linear-gradient(90deg, rgba(141, 173, 255, 0.35) 0%, rgba(255, 124, 124, 0.35) 100%)"}} className="section-four-button">Go to Premium</Link>
        </div>
      </div>
    </div>
  );
};

export default LandingFour