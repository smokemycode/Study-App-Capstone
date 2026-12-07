// One form for adding AND editing a multiple-choice question
import { useState } from "react";
import TextField from "./TextField.jsx";
import Alert from "./Alert.jsx";

const LETTERS = ["A", "B", "C", "D"];

export default function QuestionForm({
  initialValues,
  submitLabel = "Save question",
  onSubmit,
  onCancel,
}) {
  const [prompt, setPrompt] = useState(initialValues?.prompt || "");
  const [topic, setTopic] = useState(initialValues?.topic || "");
  const [choices, setChoices] = useState(
    initialValues?.choices || ["", "", "", ""],
  );
  const [correctIndex, setCorrectIndex] = useState(
    initialValues
      ? Math.max(initialValues.choices.indexOf(initialValues.answer), 0)
      : 0,
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  function updateChoice(index, value) {
    setChoices((current) => current.map((c, i) => (i === index ? value : c)));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanChoices = choices.map((c) => c.trim());
    if (!prompt.trim()) return setError("Write the question");
    if (cleanChoices.some((c) => !c)) return setError("Fill in all 4 choices");
    setError("");
    setSaving(true);
    try {
      await onSubmit({
        prompt: prompt.trim(),
        topic: topic.trim(),
        choices: cleanChoices,
        answer: cleanChoices[correctIndex],
      });
      if (!initialValues) {
        setPrompt("");
        setChoices(["", "", "", ""]);
        setCorrectIndex(0);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="question-form" onSubmit={handleSubmit}>
      <Alert>{error}</Alert>
      <TextField
        label="Question"
        name="prompt"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="What does next() do in Express middleware?"
      />
      <TextField
        label="Topic (optional)"
        name="topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        placeholder="middleware"
      />

      <fieldset className="choices">
        <legend>Choices (select the right one)</legend>
        {choices.map((choice, i) => (
          <label key={i} className="choice-row">
            <input
              type="radio"
              name="correct"
              checked={correctIndex === i}
              onChange={() => setCorrectIndex(i)}
            />
            <span>{LETTERS[i]}.</span>
            <input
              className="field-input"
              value={choice}
              onChange={(e) => updateChoice(i, e.target.value)}
              placeholder={`Choice ${LETTERS[i]}`}
            />
          </label>
        ))}
      </fieldset>

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : submitLabel}
      </button>
      {onCancel && (
        <button className='btn-secondary' type="button" onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}
