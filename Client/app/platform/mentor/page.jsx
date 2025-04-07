"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { TextInput, Image } from "@mantine/core";
import "../(premium-popup)/premium-popup";
import { IconSearch } from "@tabler/icons-react";
import "./mentor.css";
import { useAuth } from "@/components/auth-provider";
import { marked } from "marked";
import DOMPurify from "dompurify";

const renderMarkdown = (markdownText) => {
  const rawHtml = marked(markdownText); // Convert Markdown to HTML
  return DOMPurify.sanitize(rawHtml); // Sanitize the HTML output
};

const MentorWrapper = ({ loggedIn, email }) => {
  const [query, setQuery] = useState("");
  const [conversationHistory, setConversationHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dots, setDots] = useState("");
  const [premiumUser, setPremiumUser] = useState(false);
  const [introLoaded, setIntroLoaded] = useState(false);

  // Reference to the chat box container
  const chatBoxRef = useRef(null);

  const { user } = useAuth();

  const placeholderQuestions = [
    "Show me alumni who work at McKinsey as a Business Analyst.",
    "What careers did alumni who were EECS 485 IA go into?",
    "Are there any alumni in the game industry?",
    "Should I consider taking Professor Chris Proulx's classes?",
    "What clubs should I join as a Pre-Law Transfer Student?",
    "Who am I?",
  ];

  const image_paths = [
    "/icons/alum_1.svg",
    "/icons/alum_2.svg",
    "/icons/alum_3.svg",
    "/icons/alum_4.svg",
    "/icons/alum_1.svg",
    "/icons/alum_4.svg",
  ];

  useEffect(() => {
    // Select all links inside AI response text and add target="_blank"
    const links = document.querySelectorAll(".ai-response-text a");
    links.forEach((link) => {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    });
  }, [conversationHistory]);

  useEffect(() => {
    axios
      .get("/api/check-premium-user", {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      })
      .then((response) => {
        setPremiumUser(
          response.data.premium === "active" ||
            response.data.premium === "canceled"
        );
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (!loading) return;

    const interval = setInterval(() => {
      setDots((prev) => (prev.length < 3 ? prev + "." : ""));
    }, 400); // update every 500ms

    return () => clearInterval(interval);
  }, [loading]);

  // Fetch mentor intro when component mounts
  useEffect(() => {
    if (premiumUser && !introLoaded) {
      fetchMentorIntro();
    }
  }, [premiumUser, introLoaded]);

  // Scroll to bottom when conversation history changes
  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [conversationHistory]);

  const fetchMentorIntro = async () => {
    try {
      setLoading(true);
      const res = await axios.post(
        "/api/ai-alumni-mentor",
        {
          query: "mentor_intro",
          history: [],
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.accessToken}`,
          },
        }
      );

      // Add the AI response to the conversation history
      const aiMessage = {
        role: "assistant",
        content: res.data.response || "No AI response available",
      };

      setConversationHistory([aiMessage]);
      setIntroLoaded(true);
    } catch (error) {
      console.error("Error fetching mentor intro:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceholderClick = (question) => {
    setQuery(question);
  };

  const handleCourseFinder = async () => {
    if (!query.trim()) return;

    setLoading(true);
    const newMessage = { role: "user", content: query };
    // Store the current query
    const currentQuery = query;
    setQuery("");

    // Add the user's message to the conversation history immediately
    setConversationHistory([...conversationHistory, newMessage]);

    try {
      // Don't include the new message in the history sent to the API
      const payload = { query: currentQuery, history: conversationHistory };
      // console.log("payload", payload);

      const res = await axios.post("/api/ai-alumni-mentor", payload, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.accessToken}`,
        },
      });

      // Now add only the AI response to the history
      const aiMessage = {
        role: "assistant",
        content: res.data.response || "No AI response available",
      };

      // Update history with the AI response
      setConversationHistory((prevHistory) => [...prevHistory, aiMessage]);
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
    <div>
      {!premiumUser && (
        <div className="premium-warning-banner">
          <h1 className="limited-premium-text-h1">
            Sorry, this is a premium feature!
          </h1>
          <p className="limited-premium-text-p">
            Unlock AI Alumni Mentor and more with Collage Premium
          </p>
          <br />
          <div className="premium-popup-subtext">
            <Image src="/icons/handshake.svg" className="premium-popup-icons" />
            <p
              className="premium-popup-iconText premium-popup-icon1"
              style={{ marginRight: "25px" }}
            >
              Access 1000s of Alumni Insights
            </p>

            <Image
              src="/icons/activity-schedule-icon.svg"
              className="premium-popup-icons"
            />
            <p
              className="premium-popup-iconText premium-popup-icon2"
              style={{ marginRight: "25px" }}
            >
              Advanced Class Filtering
            </p>

            <Image src="/icons/ai-icon.svg" className="premium-popup-icons" />
            <p className="premium-popup-iconText premium-popup-icon3">
              AI Course Advising
            </p>
          </div>
        </div>
      )}
      {premiumUser && (
        <div className="mentor-chat-section">
          <div className="mentor-header-container">
            <img
              src="/icons/black-mentor.svg"
              style={{ width: "30px", height: "30px", marginRight: "5px" }}
            />
            AI Mentor
          </div>

          <div className="mentor-subheader-container">
            Understand the secrets to success in college and beyond with our AI
            Mentor! We've trained our AI to be knowledgeable about your school's
            unique alumni network, student body, degree requirements, professor
            reviews, and more! Discover the strategies students and alumni used
            to succeed in their education and career, and use those insights to
            make the most of your college experience.
          </div>

          <div className="alumni-mentor-chat-box-outer">
            <div className="alumni-mentor-chat-box-inner" ref={chatBoxRef}>
              {conversationHistory.map((msg, index) => (
                <div
                  key={index}
                  style={{
                    margin: "10px 0",
                    textAlign: msg.role === "user" ? "right" : "left",
                    font: "Helvetica Neue",
                  }}
                >
                  <strong>
                    {msg.role === "user" ? "You:" : "Collage AI 🤖:"}
                  </strong>{" "}
                  <div
                    className="ai-response-text"
                    dangerouslySetInnerHTML={{
                      __html: renderMarkdown(msg.content),
                    }}
                  />
                </div>
              ))}
              {loading && (
                <div style={{ font: "Helvetica Neue" }}>
                  <b>Collage AI 🤖:</b> <br /> 🔍{" "}
                  <i>Searching the web, knowledge base, and database {dots}</i>
                </div>
              )}
            </div>
          </div>

          <TextInput
            className="question-input"
            leftSection={<IconSearch />}
            type="text"
            size="lg"
            placeholder="Ask a question..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyPress}
            radius="xl"
          />

          <div className="example-header">Example Questions</div>

          <div className="placeholder-container">
            {placeholderQuestions.map((question, index) => (
              <div
                className="placeholder-box"
                key={index}
                onClick={() => handlePlaceholderClick(question)}
              >
                <img
                  src={image_paths[index]}
                  style={{ height: "60px", marginRight: "5px" }}
                />
                <div className="prompt">{question}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default MentorWrapper;
