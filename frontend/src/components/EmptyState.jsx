// A friendly "nothing here yet" box: an icon, a title, a hint and an option button
export default function EmptyState({ icon = '📭', title, children, action }) {
  return (
    <div className='empty'>
      <span className='empty-icon' aria-hidden='true'>{icon}</span>
      <h2 className='empty-title'>{title}</h2>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}