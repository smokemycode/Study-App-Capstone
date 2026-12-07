// /modules/new: create a module, then open it
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../services/api.js';
import ModuleForm from '../components/ModuleForm.jsx';

export default function AddModulePage() {
  const navigate = useNavigate();

  async function handleCreate(values) {
    const created = await apiFetch('/api/modules', { method: 'POST', body: values });
    navigate(`/modules/${created._id}`);
  }

  return (
    <div className='add-module-page'>
      <Link className='back-link' to='/dashboard'>‹ Back to Dashboard</Link>
      <h1>Add a module</h1>
      <p>Give it a name. You can add a link and your notes too.</p>
      <ModuleForm submitLabel='Create module' onSubmit={handleCreate} />
    </div>
  );
}