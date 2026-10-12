import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { Button, Field } from "../components/ui";
import { DESIGNS, drawBanner, OCCASIONS } from "../banner";
import { showMobile } from "../store";

export default function BannerMaker() {
  const { user } = useApp();
  const canvas = useRef(null);
  const [banner, setBanner] = useState({
    title: OCCASIONS[0],
    message: "Wishing you and your family joy and good health.",
    name: user.businessName || user.fullName,
    contact: showMobile(user.mobileNo),
    design: "Purple",
  });
  const change = (key) => (event) => setBanner((prev) => ({ ...prev, [key]: event.target.value }));

  useEffect(() => drawBanner(canvas.current, banner), [banner]);

  function download() {
    canvas.current.toBlob((blob) => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "banner.png";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    });
  }

  return (
    <Page title="Daily Banner">
      <canvas ref={canvas} role="img" aria-label={`Banner: ${banner.title}. ${banner.message}`} className="w-full rounded-lg" />
      <div className="mt-4 space-y-3">
        <Field label="Heading" list="occasions" value={banner.title} onChange={change("title")} maxLength={40} />
        <datalist id="occasions">{OCCASIONS.map((name) => <option key={name} value={name} />)}</datalist>
        <Field label="Message" value={banner.message} onChange={change("message")} maxLength={120} />
        <Field label="Name" value={banner.name} onChange={change("name")} maxLength={40} />
        <Field label="Contact" value={banner.contact} onChange={change("contact")} maxLength={50} />
        <div className="flex gap-3" role="group" aria-label="Colours">
          {Object.entries(DESIGNS).map(([name, colours]) => (
            <button
              key={name}
              aria-label={name}
              aria-pressed={banner.design === name}
              onClick={() => setBanner((prev) => ({ ...prev, design: name }))}
              style={{ background: `linear-gradient(135deg, ${colours})` }}
              className={`w-12 h-12 rounded-full border-4 ${banner.design === name ? "border-black" : "border-transparent"}`}
            />
          ))}
        </div>
        <Button onClick={download}>Download picture</Button>
      </div>
    </Page>
  );
}
