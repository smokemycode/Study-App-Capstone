// One form for adding AND editing a module. This page decided what "save" means.
import { useState } from 'react';
import { useForm } from '../hooks/useForm.js';
import TextField from './TextField.jsx';
import Alert from './Alert.jsx';

export default function ModuleForm({ initialValues, submitLabel = 'Save module', onSubmit, onCancel }) {
  const { values, handleChange } = useForm({
    title: initialValues?.title || '',
    link: initialValues?.link || '',
    text: initialValues?.text || '',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!values.title.trim()) {
      setError('Give your module a title.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form className='module-form' onSubmit={handleSubmit}>
      <Alert>{error}</Alert>
      <TextField label='Module title' name='title' value={values.title} onChange={handleChange} placeholder='Express routing' />
      <TextField label='Module link (optional)' name='link' type='url' value={values.link} onChange={handleChange} placeholder='https://...' />
      <label className='field'>
        <span className='field-label'>Notes (optional)</span>
        <textarea className='field-input' name='text' value={values.text} onChange={handleChange} rows='6' placeholder='Paste your notes for this module' />
      </label>
      <button type='submit' disabled={saving}>
        {saving ? 'Saving...' : submitLabel}
      </button>
      {onCancel && (
        <button className='btn-secondary' type='button' onClick={onCancel} disabled={saving}>
          Cancel
        </button>
      )}
    </form>
  );
}