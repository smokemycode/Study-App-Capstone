export default function TextField({ label, name, type = 'text', value, onChange, ...rest }) {
  return (
    <label className='field'>
      <span className='field-label'>{label}</span>
      <input className='field-input' name={name} type={type} value={value} onChange={onChange} {...rest} />
    </label>
  )
}