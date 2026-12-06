import { useNavigate } from 'react-router-dom';

export default function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <main className='auth-page'>
      <h1>404: Page not Found</h1>
      <p className='muted'>That page doesn't exist in StudyForge.</p>
      <button type='button' onClick={() => navigate('/')}>Go home </button>
    </main>
  );
}