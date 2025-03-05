import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import styled from "styled-components";
import "./mentor.css";
import { useAuth } from "@/components/auth-provider";

const ScheduleWrapper = ({ loggedIn, email }) => {
  const [query, setQuery] = useState("");
  const [conversationHistory, setConversationHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();

  const placeholderQuestions = [
    "What careers did alumni who loved EECS 281 go into?",
    "Show me alumni who work at McKinsey as a Business Analyst.",
    "What clubs should I join as a Pre-Law Transfer Student?",
    "What classes did alumni take who went to UMich Med School?",
    "How have alumni prepared for a Case Study Internship Interview?",
    "What was the most common major and minor for alumni who work at Google?"
  ];

  const handlePlaceholderClick = (question) => {
    setQuery(question);
  };

  const handleCourseFinder = async () => {
    if (!query.trim()) return;

    setLoading(true);
    const newMessage = { role: "user", content: query };
    const updatedHistory = [...conversationHistory, newMessage];

    try {
      const payload = { query, history: updatedHistory };
      setQuery("");

      const res = await axios.post("/api/ai-alumni-mentor", payload, {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${user.accessToken}`,
        },
      });
      const aiMessage = {
        role: "assistant",
        content: res.data.response || "No AI response available",
      };
      setConversationHistory([...updatedHistory, aiMessage]);
    } catch (error) {
      console.error("Error fetching AI response:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleCourseFinder();
    }
  };

  return (
    <div class='chat-section'>
      <div class="header-container">
        <img src="/icons/black-mentor.svg" style={{ width: "30px", height: "30px", marginRight: "5px"}} />
        AI Alumni Mentor
      </div>

      <div class='subheader-container'>
        Understand Alumni's secrets to success with our AI Alumni Portal! We've trained our AI on the career journeys of hundreds of  alumni across diverse industries. Discover the strategies they used to succeed in their education and career, and use those insights to pave your own path to success.
      </div>

      <div class="chat-box">
        {conversationHistory.map((msg, index) => (
          <div key={index} style={{ margin: "10px 0", textAlign: msg.role === "user" ? "right" : "left", font: "Helvetica Neue" }}>
            <strong>{msg.role === "user" ? "You:" : "Collage AI 🤖:"}</strong> {msg.content}
          </div>
        ))}
        {loading && <div style={{ font: "Helvetica Neue" }}>Thinking...</div>}
      </div>

      <input class="question-input" type='text' placeholder='Ask a question...' value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={handleKeyPress} />

      {/* <button onClick={handleCourseFinder} style={{ padding: "10px", borderRadius: "8px", backgroundColor: "#333", color: "#fff", border: "none", marginTop: "10px", cursor: "pointer", font: "Helvetica Neue" }}>
        Ask Alumni Mentor
      </button> */}

      <div class="example-header">
        Example Questions
      </div>

      <div class="placeholder-container">
        {placeholderQuestions.map((question, index) => (
          <div class="placeholder-box" key={index} onClick={() => handlePlaceholderClick(question)}>
            {question}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScheduleWrapper;
