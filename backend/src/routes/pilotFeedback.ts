import { Router } from 'express';
import { z } from 'zod';

import { asyncHandler } from '../lib/asyncHandler';
import { createPilotFeedback } from '../services/shortcutService';

export const pilotFeedbackRouter = Router();

pilotFeedbackRouter.post('/', asyncHandler(async (req, res) => {
  const input = z.object({
    feedbackType: z.string().min(2),
    rating: z.number().int().min(1).max(5),
    message: z.string().min(5),
    testerArea: z.string().optional(),
    relatedShortcutId: z.string().optional(),
  }).parse(req.body);

  res.status(201).json(await createPilotFeedback(input));
}));
