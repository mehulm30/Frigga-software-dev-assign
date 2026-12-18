// Single source of truth for application-related values used by models, validators and services.

export const STATUSES = ['wishlist', 'applied', 'interviewing', 'offer', 'rejected'];

// Statuses that mean the application has actually been submitted.
export const SUBMITTED_STATUSES = ['applied', 'interviewing', 'offer', 'rejected'];

// Statuses where no follow-up is needed any more.
export const CLOSED_STATUSES = ['offer', 'rejected'];

export const FOLLOW_UP_WINDOW_DAYS = 7;

export const SORT_OPTIONS = {
  updated: { updatedAt: -1 },
  created: { createdAt: -1 },
  company: { company: 1, updatedAt: -1 },
  appliedDate: { appliedDate: -1, updatedAt: -1 },
};

export const PAGINATION = {
  defaultLimit: 20,
  maxLimit: 100,
};
