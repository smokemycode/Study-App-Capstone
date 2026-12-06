// /modules/:moduleId: one module. Edit or delete it here
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import { useApi } from '../hooks/useApi.js';
import ModuleForm from '../components/ModuleForm.jsx';
import Alert from '../components/Alert.jsx';

export default function ModuleDetailPage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { data: module, setData: setModule, loading, error, reload } = useApi(`/api/modules/${moduleId}`);
  const [editing, setEditing]= useState(false);
  const [deleteError, setDeleteError] = useState('');

  async function handleUpdate(values) {
    const saved = await apiFetch(`/api/modules/${moduleId}`, { method: 'PUT', body: values });
    setModule(saved);
    setEditing(false);
  }

  async function handleDelete() {
    if (!window.confirm(`Delete '${module.title}' and all of its questions? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/modules/${moduleId}`, { method: 'DELETE' });
      navigate('/dashboard');
    } catch (err) {
      setDeleteError(err.message);
    }
  }

  if (loading) return <p className='loading'>Opening module...</p>;

  if (error) {
    return (
      <main className='module-page'>
        <Alert>{error}</Alert>
        <button type='button' onClick={reload}>Try again</button>
        <Link to='/dashboard'>‹ Back to dashboard</Link>
      </main>
    );
  }

  return (
    <main className='module-page'>
      <Link to='/dashboard'>‹ Back to dashboard</Link>

      {editing ? (
        <ModuleForm 
          initialValues={module}
          submitLabel='Save changes'
          onSubmit={handleUpdate}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <section className='module-info'>
          <h1>{module.title}</h1>
          {module.link && (
            <p><a href={module.link} target='_blank' rel='noreferrer'>{module.link}</a></p>
          )}
          {module.text && <p className='module-text'>{module.text}</p>}
          <button type='button' onClick={() => setEditing(true)}>Edit</button>
          <button type='button' onClick={handleDelete}>Delete</button>
          <Alert>{deleteError}</Alert>
        </section>
      )}
    </main>
  );
}