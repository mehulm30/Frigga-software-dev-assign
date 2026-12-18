import {
  CLOSED_STATUSES,
  FOLLOW_UP_WINDOW_DAYS,
  SORT_OPTIONS,
  STATUSES,
  SUBMITTED_STATUSES,
} from '../constants/application.constants.js';
import { Application } from '../models/application.model.js';
import { AppError } from '../utils/AppError.js';
import { addUtcDays, escapeRegex, startOfUtcDay } from '../utils/helpers.js';

/**
 * Business logic for job applications. Every function takes the owner's id,
 * so a user can only ever read or change their own data.
 */

function isSubmitted(status) {
  return SUBMITTED_STATUSES.includes(status);
}

/**
 * A document that belongs to someone else gets the same 404 as one that
 * does not exist, so ids of other users' data are never confirmed.
 */
async function findOwned(userId, id) {
  const application = await Application.findOne({ _id: id, user: userId });
  if (!application) throw AppError.notFound('Application not found');
  return application;
}

export async function listApplications(userId, { status, search, sort, page, limit }) {
  const filter = { user: userId };
  if (status) filter.status = status;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: pattern }, { role: pattern }, { location: pattern }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort(SORT_OPTIONS[sort])
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getStats(userId) {
  const today = startOfUtcDay();
  const windowEnd = addUtcDays(today, FOLLOW_UP_WINDOW_DAYS + 1);

  const [grouped, upcomingFollowUps] = await Promise.all([
    Application.aggregate([
      { $match: { user: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.countDocuments({
      user: userId,
      status: { $nin: CLOSED_STATUSES },
      followUpDate: { $gte: today, $lt: windowEnd },
    }),
  ]);

  // Always return every status, even with a count of 0, so the client never has to guess.
  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  for (const { _id, count } of grouped) byStatus[_id] = count;

  const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

  return { total, byStatus, upcomingFollowUps };
}

export function getApplication(userId, id) {
  return findOwned(userId, id);
}

export async function createApplication(userId, data) {
  const doc = { ...data, user: userId };

  // Created as already submitted without a date: record today.
  if (isSubmitted(doc.status) && !doc.appliedDate) {
    doc.appliedDate = startOfUtcDay();
  }

  return Application.create(doc);
}

export async function updateApplication(userId, id, changes) {
  const application = await findOwned(userId, id);

  application.set(changes);

  // Moving out of "wishlist" without a date: record today as the applied date.
  if (isSubmitted(application.status) && !application.appliedDate) {
    application.appliedDate = startOfUtcDay();
  }

  return application.save();
}

export async function deleteApplication(userId, id) {
  const application = await findOwned(userId, id);
  await application.deleteOne();
}
