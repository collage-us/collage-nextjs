import React, { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import styled from "styled-components";
import "./class-preview.css";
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
  background-color: ${({ $active }) => ($active ? "#A0C1FF" : "#f0f0f0")};
  color: ${({ $active }) => ($active ? "#333" : "#242424")};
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

const Header = styled.div`
  font-family: "Helvetica Neue", sans-serif;
  font-weight: 700;
  font-size: 20px;
  line-height: 24.42px;
  width: 79%;
  height: 24px;
  background: linear-gradient(90deg, #8dadff 0%, #ff7c7c 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  display: inline-block;
  margin-bottom: 10px;
`;

const SubHeader = styled.div`
  font-family: "Helvetica Neue", sans-serif;
  font-weight: 400;
  font-size: 14px;
  line-height: 18px;
  color: rgba(0, 0, 0, 0.6); /* #000000 with 60% opacity */
  width: 95%;
  height: 40px;
  margin-bottom: 10px;

  @media (max-width: 1500px) {
    width: 100%;
    font-size: 13px;
    line-height: 18px;
    height: 50px;
    margin-bottom: 15px;
  }

  @media (max-width: 1000px) {
    width: 100%;
    font-size: 13px;
    line-height: 18px;
    height: 60px;
    margin-bottom: 15px;
  }

  @media (max-width: 768px) {
    width: 100%;
    font-size: 13px;
    line-height: 18px;
    height: 40px;
    margin-bottom: 15px;
  }

  @media (max-width: 480px) {
    font-size: 13px;
    line-height: 16px;
    padding: 5px;
    height: 30px;
    margin-bottom: 20px;
  }
`;

const ChatBox = ({ courseId }) => {
  const [activeTab, setActiveTab] = useState("Academic");
  const [query, setQuery] = useState("");
  const [conversationHistory, setConversationHistory] = useState([]);
  const [courseData, setCourseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [usage, setUsage] = useState({
    subscribed: false,
    used: 0,
    remaining: 3,
  });
  const { user } = useAuth();

  const placeholderQuestions = {
    Academic: "How intense is the course load in this course?",
    Content: "Tell more about the main topics covered in this course?",
    Professional: "How does this course apply to real-world careers?",
  };

  const handleTabChange = (tab) => setActiveTab(tab);

  const fetchUsageData = async () => {
    try {
      const response = await axios.get("/api/ai-usage", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      });
      setUsage({
        subscribed: response.data.subscribed,
        used: response.data.used || 0,
        remaining: response.data.remaining || 3,
      });
      // console.log("AI usage data:", response.data);
    } catch (error) {
      console.error("Error fetching AI usage:", error);
    }
  };
  
  useEffect(() => {
    if (courseId) {
      const fetchCourseData = async () => {
        try {
          const response = await axios.get(
            `/api/individual-course/${courseId}`,
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${user.accessToken}`,
              },
            }
          );
          setCourseData(response.data);
        } catch (error) {
          console.error("Error fetching course data:", error);
        }
      };
      fetchCourseData();
    } else {
      console.warn("No course ID provided to fetch course data.");
    }
  }, [courseId]);

  const handleCourseFinder = async () => {
    if (!query.trim()) return;

    setLoading(true);
    const newMessage = { role: "user", content: query };
    const updatedHistory = [...conversationHistory, newMessage];

    try {
      const payload = {
        query,
        course: {
          name: courseData?.course_name,
          description: courseData?.course_description,
          credits: courseData?.credit_hours,
          department: courseData?.department,
          tags: [
            courseData?.tag_1,
            courseData?.tag_2,
            courseData?.tag_3,
            courseData?.tag_4,
            courseData?.tag_5,
          ].filter(Boolean),
        },
        tab: activeTab,
        history: updatedHistory,
      };
      setQuery("");

      const res = await axios.post("/api/ai-course-finder", payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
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
      fetchUsageData(); // Update usage count on the course page
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Tab") {
      e.preventDefault(); // Prevent the default tab behavior
      if (!query) setQuery(placeholderQuestions[activeTab]);
    } else if (e.key === "Enter") {
      e.preventDefault(); // Prevent default enter behavior
      handleCourseFinder();
    }
  };

  // Fetch AI usage data on component mount
  useEffect(() => {
    fetchUsageData();
  }, [courseId]);

  const HeaderContent = () => (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        width: "100%",
        alignItems: "center",
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <img
          src="/images/chatbot-icon.png"
          style={{ width: "18.86px", height: "18.86px", marginRight: "5px" }}
        />
        AI College Advisor
      </div>
      {!usage.subscribed && (
        <div className="ai-usage">{usage.used} of 3 Free Questions Used</div>
      )}
    </div>
  );

  return (
    <div className="chat-box">
      <ChatSection>
        <Header>
          <HeaderContent />
        </Header>

        <SubHeader>
          Get personalized answers to your questions in real time based on your
          academic needs and professional goals. Please meet with school advisor
          as well for best outcomes.
        </SubHeader>

        <div style={{ marginTop: "10px" }}>
          <TabButton
            $active={activeTab === "Academic"}
            onClick={() => handleTabChange("Academic")}
          >
            Academic
          </TabButton>
          <TabButton
            $active={activeTab === "Content"}
            onClick={() => handleTabChange("Content")}
          >
            Content
          </TabButton>
          <TabButton
            $active={activeTab === "Professional"}
            onClick={() => handleTabChange("Professional")}
          >
            Professional
          </TabButton>
        </div>
        <div
          style={{
            overflowY: "scroll",
            flex: 1,
            padding: "10px",
            marginTop: "15px",
            backgroundColor: "#fff",
            borderRadius: "8px",
          }}
        >
          {conversationHistory.map((msg, index) => (
            <div
              key={index}
              style={{
                margin: "10px 0",
                textAlign: msg.role === "user" ? "right" : "left",
                font: "Helvetica Neue",
              }}
            >
              <strong>{msg.role === "user" ? "You:" : "Collage AI 🤖:"}</strong>{" "}
              {msg.content}
            </div>
          ))}
          {loading && <div style={{ font: "Helvetica Neue" }}>Thinking...</div>}
        </div>
        <ChatInput
          type="text"
          placeholder={placeholderQuestions[activeTab]}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyPress} // Handle Tab and Enter keys
        />
        <button
          onClick={handleCourseFinder}
          style={{
            padding: "10px",
            borderRadius: "8px",
            backgroundColor: "#333",
            color: "#fff",
            border: "none",
            marginTop: "10px",
            cursor: "pointer",
            font: "Helvetica Neue",
          }}
        >
          Ask Collage AI
        </button>
      </ChatSection>
    </div>
  );
};

export default ChatBox;
