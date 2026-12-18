import mongoose from 'mongoose';
import { STATUSES } from '../constants/application.constants.js';
import { cleanJSON } from '../utils/toJSON.js';

const applicationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: { type: String, required: true, trim: true, maxlength: 100 },
    role: { type: String, required: true, trim: true, maxlength: 100 },
    status: { type: String, enum: STATUSES, default: 'wishlist' },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    jobUrl: { type: String, trim: true, default: '' },
    appliedDate: { type: Date, default: null },
    followUpDate: { type: Date, default: null },
    notes: { type: String, maxlength: 2000, default: '' },
  },
  { timestamps: true },
);

// Most list queries filter by owner + status and sort by most recently updated.
applicationSchema.index({ user: 1, status: 1, updatedAt: -1 });

applicationSchema.set('toJSON', cleanJSON());

export const Application = mongoose.model('Application', applicationSchema);
