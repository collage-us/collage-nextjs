import React from "react";
import Link from "next/link";
import "../(css)/footer.css";
import { DEMO_MODE } from "@/config/demo-mode";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <img
          src="/images/box-logo-white.png"
          alt="Collage logo"
          className="footer-logo"
        />
        <span>© 2025 Collage, Inc.</span>
        {!DEMO_MODE && (
          <>
            <Link
              href="/legal/terms-conditions"
              className="footer-link"
              style={{ color: "white" }}
            >
              Terms
            </Link>
            <Link
              href="/legal/privacy-policy"
              className="footer-link"
              style={{ color: "white" }}
            >
              Privacy
            </Link>
          </>
        )}
        <a
          href="https://www.instagram.com/collage.us/"
          className="footer-link"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "white" }}
        >
          Instagram
        </a>
        <a
          href="https://www.linkedin.com/company/collageus/"
          className="footer-link"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "white" }}
        >
          LinkedIn
        </a>
      </div>
    </footer>
  );
};

export default Footer;
