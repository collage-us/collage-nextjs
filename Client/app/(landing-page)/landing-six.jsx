import React from "react";
import "../(css)/landing.css"

const LandingSix = () => {

  return (
    <div className="section-six">
      <h2 className="section-six-header">Your peers use Collage 
        <span className="section-three-rainbow-text"> for a reason </span> 
      </h2>

      <div className="section-six-reviews">

        <div className="section-six-review">
          <p className="section-six-review-text">“Collage made this year’s registration stress free for the first time in my 7 semesters here...it recommended classes to me based on my interests so that I didn’t have to spend hours thumbing through the course catalog. My favorite part is I can see what my friends’ schedules look like!”</p>

          <div className="section-six-review-bio">
            <img src="/images/annalee-pfp.png" alt="" className="reviewer-pic"/>
            <div className="reviewer-info">
              <p className="reviewer-name">Annalee Miner</p>
              <p className="reviewer-school">University of Michigan</p>
              <p className="reviewer-major-year">Psychology ‘26</p>
            </div>
          </div>
        </div>

        <div className="section-six-review">
          <p className="section-six-review-text">“As a freshman, I wasn’t sure what classes to take that would be helpful for my next three years. Collage helped me narrow down what classes to take based on what my peers had thought of them, as well as which school the class was a part of. The AI responses for each class made it easier to decide on what class to take.”</p>

          <div className="section-six-review-bio">
            <img src="/images/jacob-pfp.png" alt="" className="reviewer-pic"/>
            <div className="reviewer-info">
              <p className="reviewer-name">Jacob Kestenbaum</p>
              <p className="reviewer-school">University of Michigan</p>
              <p className="reviewer-major-year">Undecided ‘28</p>
            </div>
          </div>
        </div>

        <div className="section-six-review">
          <p className="section-six-review-text">"Collage helped me learn about CS minor elective course options and ultimately decide on EECS 445. By matching me with classes that suit my interests, I was able to find the best option that’ll help me develop my SaaS startup!"</p>

          <div className="section-six-review-bio">
            <img src="/images/kevin-pfp.png" alt="" className="reviewer-pic"/>
            <div className="reviewer-info">
              <p className="reviewer-name">Kevin Toledo</p>
              <p className="reviewer-school">University of Michigan</p>
              <p className="reviewer-major-year">BBA '27</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default LandingSix;