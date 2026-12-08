import { useState } from "react";

// The "Make my study guide" form: paste text, add a link, or upload a PDF.
const MODES = [
  { id: "text", label: "Paste text" },
  { id: "link", label: "Add a link" },
  { id: "pdf", label: "Upload a PDF" },
];

export default function StudyGuideForm({ onGenerate, generating }) {
  const [mode, setMode] = useState("text");
  const [notes, setNotes] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState(null);

  const ready =
    (mode === "text" && notes.trim()) ||
    (mode === "link" && url.trim()) ||
    (mode === "pdf" && file);

  function handleSubmit(e) {
    e.preventDefault();
    if (mode === "text") onGenerate({ notes });
    if (mode === "link") onGenerate({ url });
    if (mode === "pdf") {
      // Files have to be sent as form data, not JSON. The field name "pdf" must match uploadPdf on the server.
      const formData = new FormData();
      formData.append("pdf", file);
      onGenerate({ formData });
    }
  }

  return (
    <form className="guide-form" onSubmit={handleSubmit}>
      <div className="guide-modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className={mode === m.id ? "" : "btn-secondary"}
            aria-pressed={mode === m.id}
            onClick={() => setMode(m.id)}>
            {m.label}
          </button>
        ))}
      </div>

      {mode === "text" && (
        <div className="field">
          <label className="field-label" htmlFor="notes">
            Paste the text
          </label>
          <textarea
            id="notes"
            className="field-input"
            rows={10}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paste your class notes or a lesson here..."
          />
        </div>
      )}

      {mode === "link" && (
        <div className="field">
          <label className="field-label" htmlFor="url">
            Module Link
          </label>
          <input
            id="url"
            className="field-input"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
          />
        </div>
      )}

      {mode === "pdf" && (
        <div className="field">
          <label className="field-label" htmlFor="pdf">
            Upload a PDF (10 MB max)
          </label>
          <input
            id="pdf"
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files[0] || null)}
          />
        </div>
      )}

      <button type="submit" disabled={generating || !ready}>
        {generating ? "Building your guide..." : "Make my study guide"}
      </button>

      <div className="guide-output">
        <p className="muted">OUTPUT</p>
        <p>
          {generating
            ? "> Reading your material and writing questions. This takes 10 to 30 seconds..."
            : "> Waiting for text..."}
        </p>
        <p className="muted">
          AI will build: summary · key terms · code examples · 10 questions.
        </p>
      </div>
    </form>
  );
}
