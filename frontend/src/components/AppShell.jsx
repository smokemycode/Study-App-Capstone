// The VS Code-style frame around every page. App.jsx uses this as a layout route
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import Logo from './Logo.jsx';
import './AppShell.css';

// The "file name" shown in the tab, based on the URL
function tabName(pathname) {
  if (pathname === '/') return 'welcome.md';
  if (pathname === '/register') return 'register.md';
  if (pathname === '/dashboard') return 'dashboard.md';
  if (pathname === '/progress') return 'progress.md';
  if (pathname === '/modules/new') return 'new-module.md';
  if (pathname.endsWith('/quiz')) return 'quiz.jsx';
  if (pathname.startsWith('/modules/')) return 'module.md';
  return '404.md';
}

export default function AppShell() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const tab = tabName(pathname);

  return (
    <div className={user ? 'shell' : 'shell shell-guest'}>
      <header className='titlebar'>
        <Logo />
        <div className='command-bar mono'>studyforge - {tab}</div>
        <div className='titlebar-right'>
          {user && <button type='button' className='btn-link' onClick={logout}>Log out</button>}
        </div>
      </header>

      {user && (
        <nav className='activitybar' aria-label='Main navigation'>
          <NavLink to='/dashboard' className='activity-link' title='Modules'>
            <span aria-hidden='true'>📄</span>
            <span className='activity-label'>Modules</span>
          </NavLink>
          <NavLink to='/progress' className='activity-link' title='Progress'>
            <span aria-hidden='true'>📊</span>
            <span className='activity-label'>Progress</span>
          </NavLink>
        </nav>
      )}

      <main className='editor' aria-label='Main content'>
        <div className='tabs' aria-label='Open tabs'>
          <span className='tab'>{tab}</span>
        </div>
        <div className='editor-body' aria-label='Page content'>
          <Outlet />
        </div>
      </main>

      <footer className='statusbar' aria-label='Status bar'>
        <span>{user ? `● Signed in as ${user.name}` : '○ Not signed in'}</span>
        <span>StudyForge · Dark</span>
      </footer>
    </div>
  );
}