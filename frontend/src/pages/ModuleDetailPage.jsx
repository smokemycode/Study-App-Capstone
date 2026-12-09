// /modules/:moduleId: one module. Edit or delete it here
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import { useApi } from '../hooks/useApi.js';
import ModuleForm from '../components/ModuleForm.jsx';
import Alert from '../components/Alert.jsx';
import QuestionForm from '../components/QuestionForm.jsx';
import QuestionItem from '../components/QuestionItem.jsx';
import StudyGuidePanel from '../components/StudyGuidePanel.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Loading from '../components/Loading.jsx';

export default function ModuleDetailPage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const {
    data: module,
    setData: setModule,
    loading,
    error,
    reload,
  } = useApi(`/api/modules/${moduleId}`);
  const [editing, setEditing] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const questionsReq = useApi(`/api/modules/${moduleId}/questions`);
  const questions = questionsReq.data || [];
  const [adding, setAdding] = useState(false);
  const [pane, setPane] = useState('guide');

  async function handleAddQuestion(values) {
    const created = await apiFetch(`/api/modules/${moduleId}/questions`, {
      method: 'POST',
      body: values,
    });
    questionsReq.setData([...questions, created]);
  }

  async function handleUpdateQuestion(questionId, values) {
    const saved = await apiFetch(
      `/api/modules/${moduleId}/questions/${questionId}`,
      {
        method: 'PUT',
        body: values,
      },
    );
    questionsReq.setData(
      questions.map((q) => (q._id === questionId ? saved : q)),
    );
  }

  async function handleDeleteQuestion(questionId) {
    await apiFetch(`/api/modules/${moduleId}/questions/${questionId}`, {
      method: 'DELETE',
    });
    questionsReq.setData(questions.filter((q) => q._id !== questionId));
  }

  //After a new guide: show it and reload the questions on the right
  function handleGuideChange(updatedModule) {
    setModule(updatedModule);
    questionsReq.reload();
  }

  async function handleUpdate(values) {
    const saved = await apiFetch(`/api/modules/${moduleId}`, {
      method: 'PUT',
      body: values,
    });
    setModule(saved);
    setEditing(false);
  }

  async function handleDelete() {
    if (
      !window.confirm(
        `Delete '${module.title}' and all of its questions? This cannot be undone.`,
      )
    )
      return;
    try {
      await apiFetch(`/api/modules/${moduleId}`, { method: 'DELETE' });
      navigate('/dashboard');
    } catch (err) {
      setDeleteError(err.message);
    }
  }

  if (loading) return <Loading message='Opening module...' />;

  if (error) {
    return (
      <div className='module-page'>
        <Alert>{error}</Alert>
        <button type='button' onClick={reload}>
          Try again
        </button>
        <Link className='back-link' to='/dashboard'>
          ‹ Back to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className='module-page'>
      <Link className='back-link' to='/dashboard'>
        ‹ Back to dashboard
      </Link>

      <div className='pane-tabs'>
        <button
          type='button'
          className={pane === 'guide' ? 'active' : ''}
          aria-pressed={pane === 'guide'}
          onClick={() => setPane('guide')}>
          Guide
        </button>
        <button
          type='button'
          className={pane === 'practice' ? 'active' : ''}
          aria-pressed={pane === 'practice'}
          onClick={() => setPane('practice')}>
          Practice ({questions.length})
        </button>
      </div>

      <div className={`split show-${pane}`}>
        <section className='split-guide'>
          {editing ? (
            <ModuleForm
              initialValues={module}
              submitLabel='Save changes'
              onSubmit={handleUpdate}
              onCancel={() => setEditing(false)}
            />
          ) : (
            <div className='module-info'>
              <h1>{module.title}</h1>
              {module.link && (
                <p>
                  <a href={module.link} target='_blank' rel='noreferrer'>
                    {module.link}
                  </a>
                </p>
              )}
              {module.text && <p className='module-text'>{module.text}</p>}
              <button
                className='btn-secondary'
                type='button'
                onClick={() => setEditing(true)}>
                Edit
              </button>
              <button
                className='btn-danger'
                type='button'
                onClick={handleDelete}>
                Delete
              </button>
              <Alert>{deleteError}</Alert>
            </div>
          )}
          <StudyGuidePanel module={module} onChange={handleGuideChange} />
        </section>

        <section className='split-practice'>
          <h2>Practice questions ({questions.length})</h2>
          {questions.length > 0 && (
            <Link className='start-quiz' to={`/modules/${moduleId}/quiz`}>
              Start quiz
            </Link>
          )}
          {questions.some((q) => q.status !== 'Mastered') && (
            <Link className='progress-link' to={`/modules/${moduleId}/quiz?mode=weak`}>
              Weak-spot quiz
            </Link>
          )}
          {!adding && (
            <button type='button' onClick={() => setAdding(true)}>
              + Add question
            </button>
          )}

          {adding && (
            <QuestionForm
              submitLabel='+ Add question'
              onSubmit={handleAddQuestion}
              onCancel={() => setAdding(false)}
            />
          )}

          {questionsReq.loading && (
            <Loading message='Loading questions...' />
          )}
          {questionsReq.error && (
            <div>
              <Alert>{questionsReq.error}</Alert>
              <button type='button' onClick={questionsReq.reload}>
                Try again
              </button>
            </div>
          )}
          {!questionsReq.loading &&
            !questionsReq.error &&
            questions.length === 0 &&
            !adding && (
              <EmptyState icon='✏️' title='No questions yet'>
                Click Add question above, or make an AI study guide to get about 10 at once.
              </EmptyState>
            )}

          <ol className='question-list'>
            {questions.map((q) => (
              <QuestionItem
                key={q._id}
                question={q}
                onUpdate={handleUpdateQuestion}
                onDelete={handleDeleteQuestion}
              />
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
