import React, { useState } from "react";
import "./course-tag.css";
import tinycolor from "tinycolor2";
import { redirect, useRouter } from "next/navigation";

function CourseTag({ id, data }) {
  const router = useRouter();

  const handleRedirect = () => {
    const query = new URLSearchParams({
      percentMatch: data.percent_match,
    }).toString();

    router.push(`/platform/view-course/${data.course_id}?${query}`);
  };

  // Calculate total length of characters in tags
  let totalLength = 0;
  // data.tags = data.tags.map((tag) => {
  //   tag.toLowerCase(); 
  //   totalLength += tag.length;
  // })
  data.tags.forEach((tag) => {
    totalLength += tag.length;
  });

  // Remove tags until total length is under 200
  while (totalLength > 50) {
    const removedTag = data.tags.pop(); // Remove last tag
    totalLength -= removedTag.length; // Update total length
  }

  const darkCreditColor = tinycolor(data.credit_color).darken(30).toString();
  const stars = Array(5)
    .fill(0)
    .map((_, index) => (
      <span key={index} className='star'>
        {index < data.rating ? (
          <img className='star' src="/icons/star-filled.svg" alt='S' />
        ) : (
          <img src="/icons/star-empty.svg" alt='E' />
        )}
      </span>
    ));

  const getFontSize = (text) => {
    // if (text.length > 20) return "9px";
    if (text.length > 10) return "10px";
    return "11px";
  };

  const getHeaderFontSize = (text) => {
    if (text.length > 11) return "13px";
    if (text.length > 8) return "14px";
    return "16px";
  }

  return (
    <div className='course-tag' onClick={handleRedirect}>
      <div className='header' style={{ backgroundColor: data.header_color }}>
        <img
          src={data.icon_url || "/icons/catalog-icon.svg"}
          alt='Course Icon'
          style={{ color: data.icon_color }}
          className='course-icon'
        />

        <div className='course-info'>
          <div className='top-row'>
            <h3 className='course-number' 
              style={{fontSize: getHeaderFontSize(data.course_code)}}
            > 
              {data.course_code}
            </h3>

            {data.credit_hours != 1 && (
              <div
                className='tag-credits'
                style={{ backgroundColor: data.credit_color }}
              >
                {data.credit_hours} credits
              </div>
            )}

            {data.credit_hours == 1 && (
              <div
                className='tag-credits'
                style={{ backgroundColor: data.credit_color }}
              >
                {data.credit_hours} credit
              </div>
            )}
          </div>

          <h4
            className='course-name'
            style={{ fontSize: "13px" }}
          >
            {data.course_name}
          </h4>
        </div>
      </div>

      <div className='course-body'>
        {/* <div className='rating-text'>
                Rating
            </div> */}

        <div className='top-section'>
          <div className='match'>
            <p>{data.percent_match}% match</p>
          </div>

          <div className='rating'>
            <div>{stars}</div>
            {data.num_ratings != 1 && (
              <span className='star-text'>
                (Out of {data.num_ratings} people)
              </span>
            )}
            {data.num_ratings == 1 && (
              <span className='star-text'>
                (Out of {data.num_ratings} person)
              </span>
            )}
          </div>
        </div>

        <span className='course-tag-text'>Course tags</span>

        <div className='tags'>
          {data.tags.map((tag, index) => (
            <span
              key={index}
              className='tag'
              style={{ fontSize: getFontSize(tag) }}
            >
              {tag.toLowerCase()}
            </span>
          ))}
        </div>

        {/* <button
          className="show-more-btn"
          onClick={(e) => {
            e.stopPropagation(); // Prevent onClick on the course card
            setShowAllTags(!showAllTags);
          }}
        >
          {showAllTags ? 'Show Less' : 'Show More'}
        </button> */}
      </div>
    </div>
  );
}

export default CourseTag;
