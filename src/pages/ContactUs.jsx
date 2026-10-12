import React from "react";
import Page from "../components/Page";
import { buttonClass } from "../components/ui";

export default function ContactUs() {
  return (
    <Page title="Contact Us">
      <div className="space-y-4">
        <p>Tell us what went wrong or what you would like to have.</p>
        <a href="mailto:kunalsingh203001@gmail.com?subject=Mee%20Matadar" className={`block ${buttonClass}`}>Email</a>
        <a href="https://github.com/72897/me-matdar-webapp/issues" target="_blank" rel="noreferrer" className={`block ${buttonClass}`}>
          Report on GitHub
        </a>
      </div>
    </Page>
  );
}
