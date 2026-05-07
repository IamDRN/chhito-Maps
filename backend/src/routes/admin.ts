import { Router } from 'express';

import { asyncHandler } from '../lib/asyncHandler';
import { listPendingShortcuts, setShortcutReviewStatus } from '../services/shortcutService';

export const adminRouter = Router();

adminRouter.get('/shortcuts/pending', asyncHandler(async (_req, res) => {
  res.json(await listPendingShortcuts());
}));

adminRouter.patch('/shortcuts/:id/approve', asyncHandler(async (req, res) => {
  res.json(await setShortcutReviewStatus(req.params.id, 'APPROVED'));
}));

adminRouter.patch('/shortcuts/:id/reject', asyncHandler(async (req, res) => {
  res.json(await setShortcutReviewStatus(req.params.id, 'REJECTED'));
}));

adminRouter.patch('/shortcuts/:id/hide', asyncHandler(async (req, res) => {
  res.json(await setShortcutReviewStatus(req.params.id, 'HIDDEN'));
}));

adminRouter.patch('/shortcuts/:id/verify', asyncHandler(async (req, res) => {
  res.json(await setShortcutReviewStatus(req.params.id, 'APPROVED', 'ADMIN_VERIFIED'));
}));
