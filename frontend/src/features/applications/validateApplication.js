/** Client-side checks for instant feedback; the API validates again. */
export function validateApplication(values) {
  const errors = {};

  if (!values.company.trim()) errors.company = 'Company is required';
  if (!values.role.trim()) errors.role = 'Role is required';

  if (values.jobUrl && !/^https?:\/\/\S+$/i.test(values.jobUrl.trim())) {
    errors.jobUrl = 'Enter a full URL starting with http:// or https://';
  }

  return errors;
}
