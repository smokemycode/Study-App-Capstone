// One question in the list: shows it, or switches to an edit form
import { useState } from 'react';
import QuestionForm from './QuestionForm.jsx';
import Alert from './Alert.jsx';

export default function QuestionItem({ question, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  async function handleUpdate(values) {
    await onUpdate(question._id, values);
      setEditing(false);
    }

  async function handleDelete() {
    if (!window.confirm('Delete this question?')) return;
    try {
      await onDelete(question._id);
    } catch (err) {
      setError(err.message);
    }
  }

  if (editing) {
    return (
      <li className='question-item'>
        <QuestionForm initialValues={question} submitLabel='Save Changes' onSubmit={handleUpdate} onCancel={() => setEditing(false)} />
      </li>
    );
  }

  return (
    <li className='question-item'>
      <p className='question-prompt'>{question.prompt}</p>
      <ul className='question-choices'>
        {question.choices.map((choice) => (
          <li key={choice} className={choice === question.answer ? 'is-answer' : ''}>
            {choice}{choice === question.answer && ' ✓'}
          </li>
        ))}
      </ul>
      <p className='question-meta'>{question.status}{question.topic && ` · ${question.topic}`}</p>
      <button className='btn-secondary' type='button' onClick={() => setEditing(true)}>Edit</button>
      <button className='btn-danger' type='button' onClick={handleDelete}>Delete</button>
      <Alert>{error}</Alert>
    </li>
  );
}