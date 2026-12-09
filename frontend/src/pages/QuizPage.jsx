// /modules/:moduleId/quiz: answer the module's questions one at a time
import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiFetch } from "../services/api.js";
import { useApi } from "../hooks/useApi.js";
import Alert from "../components/Alert.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Loading from "../components/Loading.jsx";

export default function QuizPage() {
  const { moduleId } = useParams();
  const {
    data: questions,
    loading,
    error,
    reload,
  } = useApi(`/api/modules/${moduleId}/questions`);
  const [index, setIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [picked, setPicked] = useState("");
  const [score, setScore] = useState(0);
  const [sending, setSending] = useState(false);
  const [answerError, setAnswerError] = useState("");

  if (loading) return <Loading message="Loading quiz..." />;
  if (error) {
    return (
      <div className="quiz-page">
        <Alert>{error}</Alert>
        <button type="button" onClick={reload}>
          Try again
        </button>
      </div>
    );
  }

  const backLink = (
    <Link className="back-link" to={`/modules/${moduleId}`}>
      ‹ Back to module
    </Link>
  );

  if (questions.length === 0) {
    return (
      <div className="quiz-page">
        {backLink}
        <EmptyState
          icon="🧠"
          title="No questions to quiz"
          action={
            <Link to={`/modules/${moduleId}`} className="button-link">
              Add questions
            </Link>
          }>
          This module has no questions yet. Add some first.
        </EmptyState>
      </div>
    );
  }

  if (index >= questions.length) {
    return (
      <div className="quiz-page">
        {backLink}
        <h1>Quiz done!</h1>
        <p className="quiz-score">
          You got {score} out of {questions.length} right.
        </p>
        <button type="button" onClick={restart}>
          Quiz again
        </button>
      </div>
    );
  }

  const question = questions[index];

  async function handlePick(choice) {
    if (result || sending) return;
    setPicked(choice);
    setSending(true);
    setAnswerError("");
    try {
      const res = await apiFetch(
        `/api/modules/${moduleId}/questions/${question._id}/answer`,
        { method: "POST", body: { choice } },
      );
      setResult(res);
      if (res.correct) setScore((s) => s + 1);
    } catch (err) {
      setAnswerError(err.message);
      setPicked("");
    } finally {
      setSending(false);
    }
  }

  function handleNext() {
    setIndex((i) => i + 1);
    setResult(null);
    setPicked("");
  }

  function restart() {
    setIndex(0);
    setScore(0);
    setResult(null);
    setPicked("");
  }

  function choiceClass(choice) {
    if (!result) return "quiz-choice";
    if (choice === result.answer) return "quiz-choice is-correct";
    if (choice === picked) return "quiz-choice is-wrong";
    return "quiz-choice";
  }

  return (
    <div className="quiz-page">
      {backLink}
      <p className="quiz-progress">
        Question {index + 1} of {questions.length}
      </p>
      <h1 className="quiz-prompt">{question.prompt}</h1>

      <div className="quiz-choices">
        {question.choices.map((choice) => (
          <button
            key={choice}
            type="button"
            className={choiceClass(choice)}
            onClick={() => handlePick(choice)}
            disabled={!!result || sending}>
            {choice}
          </button>
        ))}
      </div>

      <Alert>{answerError}</Alert>

      {result && (
        <div className="quiz-feedback">
          <p>
            {result.correct
              ? "✅ Correct!"
              : `❌ Not quite. The answer is: ${result.answer}`}
          </p>
          <p className="question-meta">Status is now: {result.status}</p>
          <button type="button" onClick={handleNext}>
            {index + 1 === questions.length ? "See score" : "Next question"}
          </button>
        </div>
      )}
    </div>
  );
}
