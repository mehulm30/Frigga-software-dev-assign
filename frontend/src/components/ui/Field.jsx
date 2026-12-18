/**
 * Label + input + hint/error. Extra props go to the input (or textarea / select).
 * `trailing` renders an element inside the input on the right (e.g. a show-password button).
 */
export default function Field({
  label,
  name,
  error,
  hint,
  trailing,
  as: Component = 'input',
  children,
  ...props
}) {
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className={`input-wrap ${trailing ? 'has-trailing' : ''}`}>
        <Component id={id} name={name} aria-invalid={Boolean(error)} aria-describedby={describedBy} {...props}>
          {children}
        </Component>
        {trailing && <span className="input-trailing">{trailing}</span>}
      </div>
      {error ? (
        <span className="field-error" id={`${id}-error`}>
          {error}
        </span>
      ) : (
        hint && (
          <span className="field-hint" id={`${id}-hint`}>
            {hint}
          </span>
        )
      )}
    </div>
  );
}
