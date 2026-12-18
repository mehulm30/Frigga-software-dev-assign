// Must match STATUSES in backend/src/constants/application.constants.js
export const STATUSES = ['wishlist', 'applied', 'interviewing', 'offer', 'rejected'];

export const CLOSED_STATUSES = ['offer', 'rejected'];

/** Display label and icon per status. Colours live in CSS (.status-<name>). */
export const STATUS_META = {
  wishlist: { label: 'Wishlist', icon: 'bookmark' },
  applied: { label: 'Applied', icon: 'send' },
  interviewing: { label: 'Interviewing', icon: 'users' },
  offer: { label: 'Offer', icon: 'trophy' },
  rejected: { label: 'Rejected', icon: 'xCircle' },
};

export const STATUS_LABELS = Object.fromEntries(
  Object.entries(STATUS_META).map(([status, meta]) => [status, meta.label]),
);

export const SORT_LABELS = {
  updated: 'Recently updated',
  created: 'Recently added',
  company: 'Company (A–Z)',
  appliedDate: 'Applied date',
};

export const PAGE_SIZE = 10;

export const EMPTY_APPLICATION = {
  company: '',
  role: '',
  status: 'wishlist',
  location: '',
  jobUrl: '',
  appliedDate: '',
  followUpDate: '',
  notes: '',
};
