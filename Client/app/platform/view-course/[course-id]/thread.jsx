'use client'

import React, { useEffect, useState } from 'react';
import { useAuth } from "@/components/auth-provider";
import axios from 'axios';
import "../../../(css)/thread.css";

//TODO: 
// Scroll along as the textarea gets bigger during focus
// 

// For date formatting
function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  // e.g. "Jan 2, 2024"
  return date.toLocaleString('default', {
    month: 'short', day: 'numeric', year: 'numeric'
  });
}

function Threads({ courseId, fetchPreview }) {

  const [threads, setThreads] = useState([]);
  const [newThread, setNewThread] = useState("");
  const [courseData, setCourseData] = useState();
  const { user } = useAuth();

  useEffect(() => {
    const fetchComments = async () => {
      try {
        // First bring in course Data
        const course_preview = await fetchPreview();
        setCourseData(course_preview.data);
        const response = await axios.get(
          `/api/fetch-threads/${courseId}`,
          {
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${user.accessToken}`,
            },
          }
        );
        setThreads(response.data.threads || []);
      } catch (error) {
        console.error("Error fetching comments:", error); 
      }
    };
    if (user) {
      fetchComments();
    }
  }, [user, courseId]);

  const postThread = async () => {
    if (!newThread.trim()) return; // prevent empty posts

    try {
      await axios.post(
        "/api/post-thread", 
        {
          course_id: courseId,
          content: newThread,
          course_name: courseData.course_code
        },
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        }
      );
      setNewThread("");

      // either call fetch again or update only on ui -> updating on ui might be best
      const updatedThreads = await axios.get(
        `/api/fetch-threads/${courseId}`,
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        }
      );
      setThreads(updatedThreads.data.threads || []);
    } catch (error) {
      console.error("Error posting thread:", error);
    }
  };

  const deleteThread = async (thread_id) => {
    try {
      await axios.delete(
        `/api/delete-thread/${thread_id}`, 
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        }
      );
      const updatedThreads = await axios.get(
        `/api/fetch-threads/${courseId}`,
        {
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${user.accessToken}`,
          },
        }
      );
      setThreads(updatedThreads.data.threads || []);
    } catch (error) {
      console.error("Error deleting thread:", error);
    }
  }

  return (
    <div className="threads-container">
      {courseData && (
        <>
          <h3>Comments on {courseData.course_code} {`(${threads.length})`}</h3>

          <div className="thread-textarea">
            <textarea
              placeholder="Join the convo..."
              value={newThread}
              onChange={(e) => setNewThread(e.target.value)}
              onFocus={(e) => {
                // add smt here to make styling look good e.g. good transitions
              }}
            />
            <button onClick={() => postThread()}>Post</button>
          </div>

          <ul className="thread-list">
            {threads.map((thread) => (
              <li key={thread.thread_id} className="thread-item">

                <img
                  src={thread.profile_img_url}
                  alt='User profile picture'
                  className='thread_prof_pic'
                />

                <div className="thread-content">
                  <div className="thread-header">
                    <span className="thread-author">{thread.full_name}</span>
                    <span className="thread-date">
                      {formatDate(thread.created_at)}
                    </span>
                  </div>
                  <div className="thread-body">{thread.content}</div>
                </div>
                {thread.delete && (
                  <button 
                    className="thread-delete-button" 
                    onClick={() => deleteThread(thread.thread_id)}
                  >
                    🗑️
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export default Threads;
