import { useState } from "react";

// The "Make my study guide" form. For now it only takes pasted text.
export default function StudyGuideForm({ onGenerate, generating }) {
  const [notes, setNotes] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    onGenerate({ notes });
  }

  return (
    <form className="guide-form" onSubmit={handleSubmit}>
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

      <button type='submit' disabled={generating || !notes.trim()}>
        {generating ? 'Building your guide...' : 'Make my study guide'}
      </button>

      <div className='guide-output'>
        <p className='muted'>OUTPUT</p>
        <p>
          {generating 
            ? '> Reading your material and writing questions. This takes 10 to 30 seconds...'
            : '> Waiting for text...'}
        </p>
        <p className='muted'>
            AI will build: summary · key terms · code examples · 10 questions
        </p>
      </div>
    </form>
  );
}
