import { STATUSES, STATUS_LABELS } from '../constants.js';

/** <option> list for every status; used by the form, the table and the filter. */
export default function StatusOptions() {
  return STATUSES.map((status) => (
    <option key={status} value={status}>
      {STATUS_LABELS[status]}
    </option>
  ));
}
