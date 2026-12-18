import Alert from '../../../components/ui/Alert.jsx';
import Field from '../../../components/ui/Field.jsx';
import Modal from '../../../components/ui/Modal.jsx';
import { useForm } from '../../../hooks/useForm.js';
import { toDateInput } from '../../../utils/dates.js';
import { EMPTY_APPLICATION } from '../constants.js';
import { validateApplication } from '../validateApplication.js';
import StatusOptions from './StatusOptions.jsx';

/** Converts an application from the API into string values for the form inputs. */
function toFormValues(application) {
  if (!application) return EMPTY_APPLICATION;
  return {
    ...Object.fromEntries(
      Object.keys(EMPTY_APPLICATION).map((key) => [key, application[key] ?? '']),
    ),
    appliedDate: toDateInput(application.appliedDate),
    followUpDate: toDateInput(application.followUpDate),
  };
}

/**
 * Modal used for both "add" (no `application`) and "edit".
 * `onSubmit(values)` returns a promise; API field errors are shown next to the inputs.
 */
export default function ApplicationForm({ application, onSubmit, onClose }) {
  const isEdit = Boolean(application);

  const { values, errors, formError, submitting, handleChange, handleSubmit } = useForm({
    initialValues: toFormValues(application),
    validate: validateApplication,
    submit: (v) => onSubmit({ ...v, jobUrl: v.jobUrl.trim() }),
  });

  const field = (name) => ({ name, value: values[name], onChange: handleChange, error: errors[name] });

  return (
    <Modal
      title={isEdit ? 'Edit application' : 'New application'}
      description={isEdit ? `${application.company} · ${application.role}` : 'Add a job you want to track.'}
      onClose={onClose}
      size="lg"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="modal-body">
          <Alert message={formError} />

          <fieldset className="form-section">
            <legend>Position</legend>
            <div className="grid-2">
              <Field label="Company" {...field('company')} placeholder="e.g. Acme Corp" autoFocus />
              <Field label="Role" {...field('role')} placeholder="e.g. Software Developer Intern" />
              <Field label="Location" {...field('location')} placeholder="e.g. Remote, Pune" />
              <Field label="Job posting URL" type="url" {...field('jobUrl')} placeholder="https://" />
            </div>
          </fieldset>

          <fieldset className="form-section">
            <legend>Progress</legend>
            <div className="grid-3">
              <Field label="Status" as="select" {...field('status')}>
                <StatusOptions />
              </Field>
              <Field
                label="Applied on"
                type="date"
                {...field('appliedDate')}
                hint="Set automatically when you leave Wishlist"
              />
              <Field label="Follow up on" type="date" {...field('followUpDate')} />
            </div>
          </fieldset>

          <div className="form-section">
            <Field
              label="Notes"
              as="textarea"
              rows={4}
              maxLength={2000}
              {...field('notes')}
              placeholder="Referral contact, interview rounds, salary range…"
              hint={`${values.notes.length}/2000 characters`}
            />
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-primary" disabled={submitting}>
            {submitting && <span className="spinner" aria-hidden="true" />}
            {submitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add application'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
