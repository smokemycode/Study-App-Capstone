export default function Alert({ type = 'error', children }) {
  if (!children) return null;
  return <p className={`alert alert-${type}`} role='alert'>{children}</p>
}