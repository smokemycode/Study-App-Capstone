import useStudyGuide from "../hooks/useStudyGuide.js";
import Alert from "./Alert.jsx";
import StudyGuideForm from "./StudyGuideForm.jsx";
import StudyGuideView from "./StudyGuideView.jsx";

// Bottom of the Guide pane: the AI guide if there is one, else the form.
export default function StudyGuidePanel({ module, onChange }) {
  const { generating, error, generate, removeGuide } = useStudyGuide(module._id, onChange,);
  const hasGuide = Boolean(module.summary);

  return (
    <div className='guide-panel'>
      <Alert>{error}</Alert>

      {hasGuide ? (
        <>
          <StudyGuideView module={module} />
          <details className='guide-redo'>
            <summary>Make a new guide</summary>
            <p className='muted'>
              This replaces the guide and the AI questions. Yours stay.
            </p>
            <StudyGuideForm onGenerate={generate} generating={generating} />
            <button className='btn-danger' type='button' onClick={removeGuide}>
              Delete this guide
            </button>
          </details>
        </>
      ) : (
        <StudyGuideForm onGenerate={generate} generating={generating} />
      )}
    </div>
  );
}