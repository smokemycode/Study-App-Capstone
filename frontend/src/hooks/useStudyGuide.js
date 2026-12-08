import { useState } from 'react';
import { apiFetch } from '../services/api.js';

// Makes or deletes a module's AI study guide, and tracks loading and errors. onSaved gets the updated module so the page can show it.
export default function useStudyGuide(moduleId, onSaved) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  // body is { notes }, { url }, or a FormData holding a "pdf" file.
  async function generate(body) {
    setGenerating(true);
    setError('');
    try {
      const data = await apiFetch(`/api/modules/${moduleId}/study-guide`, { method: 'POST', body });
      onSaved(data.module);
    } catch (err) {
      setError(err.message);
    } finally {
      setGenerating(false);
    }
  }

  async function removeGuide() {
    setError('');
    try {
      const data = await apiFetch(`/api/modules/${moduleId}/study-guide`, { method: 'DELETE' });
      onSaved(data.module);
    } catch (err) {
      setError(err.message);
    }
  }

  return { generating, error, generate, removeGuide };
}