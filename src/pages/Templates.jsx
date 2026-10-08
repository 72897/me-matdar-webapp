import React, { useState } from "react";
import { useApp } from "../AppContext";
import Page from "../components/Page";
import { Button, Field, Form } from "../components/ui";

const MAX_FILE = 1024 * 1024; // browsers keep only about 5 MB for a whole site

const readFile = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, url: reader.result });
    reader.onerror = () => reject(new Error("The file could not be read"));
    reader.readAsDataURL(file);
  });

export default function Templates() {
  const { data, save } = useApp();
  const [saved, setSaved] = useState(false);
  const { sms, whatsapp, file } = data.templates;

  async function submit(form, element) {
    setSaved(false);
    let next = file;
    if (form.file.size > MAX_FILE) throw new Error("Choose a file smaller than 1 MB");
    if (form.file.size > 0) next = await readFile(form.file);
    save({ templates: { sms: form.sms, whatsapp: form.whatsapp, file: next } });
    element.elements.file.value = "";
    setSaved(true);
  }

  return (
    <Page title="Message Templates">
      <Form submit="Save" action={submit}>
        <Field label="SMS text" name="sms" area defaultValue={sms} maxLength={1000} />
        <Field label="WhatsApp text" name="whatsapp" area defaultValue={whatsapp} maxLength={1000} />
        <Field label="Picture or PDF, up to 1 MB" name="file" type="file" accept="image/*,application/pdf" />
      </Form>
      {saved && <p role="status" className="mt-3 text-green-800">Saved</p>}
      {file && (
        <div className="mt-6 space-y-2">
          <p>Saved file: <a href={file.url} download={file.name} className="underline break-all">{file.name}</a></p>
          <Button onClick={() => save({ templates: { ...data.templates, file: null } })}>Remove file</Button>
        </div>
      )}
    </Page>
  );
}
