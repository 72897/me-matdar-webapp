import React, { useState } from "react";
import Page from "../components/Page";
import { Button } from "../components/ui";
import logo from "../images/logo.jpg";

export default function ShareApp() {
  const [note, setNote] = useState("");

  async function share() {
    const url = window.location.origin;
    try {
      if (navigator.share) await navigator.share({ title: "Mee Matadar", url });
      else {
        await navigator.clipboard.writeText(url);
        setNote("Link copied");
      }
    } catch (error) {
      if (error.name !== "AbortError") setNote(`Copy this link: ${url}`);
    }
  }

  return (
    <Page title="Share App">
      <img src={logo} alt="Mee Matadar" className="mx-auto w-50 mb-6" />
      <Button onClick={share}>Share App</Button>
      <p role="status" className="mt-3 text-center">{note}</p>
    </Page>
  );
}
