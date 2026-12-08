// Shows a module's guide like the style PDF's "routing.md - guide" pane.
export default function StudyGuideView({ module }) {
  return (
    <article className='guide'>
      <h2 className='guide-h2'>## Summary</h2>
      <p>{module.summary}</p>

      {module.keyTerms.length > 0 && (
        <>
          <h2 className='guide-h2'>## Key terms</h2>
          <ul className='guide-terms'>
            {module.keyTerms.map((item) => (
              <li key={item.term}>
                <code>{item.term}</code> - {item.definition}
              </li>
            ))}
          </ul>
        </>
      )}

      {module.codeExamples.length > 0 && (
        <>
          <h2 className='guide-h2'>## Code examples</h2>
          {module.codeExamples.map((example) => (
            <figure key={example.title} className='guide-code'>
              <figcaption className='muted'>{example.title}</figcaption>
              <pre>
                <code>{example.code}</code>
              </pre>
            </figure>
          ))}
        </>
      )}
    </article>
  );
}