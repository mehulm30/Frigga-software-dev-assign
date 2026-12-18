import { useState } from 'react';

/**
 * Shared form state for the login, register and application forms.
 *
 * - `validate(values)` runs on submit and returns { field: message } for client-side errors.
 * - `submit(values)` performs the request. If it throws an ApiError, the server's
 *   field errors are shown next to the inputs and its message at the top of the form.
 */
export function useForm({ initialValues, validate, submit }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    // Clear a field's error as soon as the user edits it.
    setErrors((errs) => ({ ...errs, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const clientErrors = validate ? validate(values) : {};
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length) return;

    setSubmitting(true);
    try {
      await submit(values);
    } catch (err) {
      setErrors(err.fieldErrors || {});
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return { values, errors, formError, submitting, handleChange, handleSubmit };
}
