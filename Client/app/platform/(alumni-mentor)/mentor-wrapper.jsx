import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import styled from "styled-components";
import "./mentor.css";
import { useAuth } from "@/components/auth-provider";

const ChatSection = styled.div`
  font-family: "Helvetica Neue";
  background-color: #f0f4ff;
  padding: 20px;
  flex: 2;
  display: flex;
  flex-direction: column;
  border: 1px solid #c3c3c3;
  border-radius: 31px;
  height: 500px;
  margin-top: 45px;
`;

const TabButton = styled.button`
  font-family: "Helvetica Neue";
  padding: 10px;
  font-size: 14px;
  background-color: ${({ active }) => (active ? "#A0C1FF" : "#f0f0f0")};
  color: ${({ active }) => (active ? "#333" : "#242424")};
  border: none;
  border-radius: 10px;
  cursor: pointer;
  margin-right: 5px;
`;

const ChatInput = styled.input`
  border: none;
  background-color: #fff;
  border-radius: 8px;
  padding: 10px;
  margin-top: 10px;
  font-size: 16px;
`;

const PlaceholderBox = styled.div`
  padding: 10px;
  background-color: #e0e0e0;
  border-radius: 8px;
  margin: 5px;
  cursor: pointer;
  font-size: 14px;
  text-align: center;
  &:hover {
    background-color: #c0c0c0;
  }
`;

const PlaceholderContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-top: 10px;
`;

const ScheduleWrapper = ({ loggedIn, email }) => {
  const [activeTab, setActiveTab] = useState("Academic");
  const [query, setQuery] = useState("");
  const [conversationHistory, setConversationHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const { user } = useAuth();

  const placeholderQuestions = [
    "How intense is the course load?",
    "What are the main topics covered?",
    "How does this apply to careers?",
    "What are some recommended resources?",
    "How do students perform in this course?",
    "What are the biggest challenges in this course?"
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
    <div className='chat-box'>
      <ChatSection>
        <div style={{ marginTop: "10px" }}>
          <TabButton active={activeTab === "Academic"} onClick={() => setActiveTab("Academic")}>
            Academic
          </TabButton>
          <TabButton active={activeTab === "Content"} onClick={() => setActiveTab("Content")}>
            Content
          </TabButton>
          <TabButton active={activeTab === "Professional"} onClick={() => setActiveTab("Professional")}>
            Professional
          </TabButton>
        </div>
        <div style={{ overflowY: "scroll", flex: 1, padding: "10px", marginTop: "15px", backgroundColor: "#fff", borderRadius: "8px" }}>
          {conversationHistory.map((msg, index) => (
            <div key={index} style={{ margin: "10px 0", textAlign: msg.role === "user" ? "right" : "left", font: "Helvetica Neue" }}>
              <strong>{msg.role === "user" ? "You:" : "Collage AI 🤖:"}</strong> {msg.content}
            </div>
          ))}
          {loading && <div style={{ font: "Helvetica Neue" }}>Thinking...</div>}
        </div>
        <ChatInput type='text' placeholder='Ask a question...' value={query} onChange={(e) => setQuery(e.target.value)} onKeyDown={handleKeyPress} />
        <button onClick={handleCourseFinder} style={{ padding: "10px", borderRadius: "8px", backgroundColor: "#333", color: "#fff", border: "none", marginTop: "10px", cursor: "pointer", font: "Helvetica Neue" }}>
          Ask Alumni Mentor
        </button>
        <PlaceholderContainer>
          {placeholderQuestions.map((question, index) => (
            <PlaceholderBox key={index} onClick={() => handlePlaceholderClick(question)}>
              {question}
            </PlaceholderBox>
          ))}
        </PlaceholderContainer>
      </ChatSection>
    </div>
  );
};

export default ScheduleWrapper;
