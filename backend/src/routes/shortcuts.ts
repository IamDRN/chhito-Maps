import { Router } from 'express';
import { z } from 'zod';

import { asyncHandler } from '../lib/asyncHandler';
import {
  createShortcut,
  findNearbyShortcuts,
  findRouteMatches,
  getShortcut,
  listShortcuts,
  markWorked,
  reportShortcut,
  updateShortcut,
} from '../services/shortcutService';

export const shortcutsRouter = Router();

const shortcutSchema = z.object({
  name: z.string().min(2),
  areaName: z.string().min(2),
  startLatitude: z.number(),
  startLongitude: z.number(),
  endLatitude: z.number(),
  endLongitude: z.number(),
  routePolyline: z.unknown(),
  supportedModes: z.array(z.enum(['WALK', 'BIKE', 'CAR'])).min(1),
  roadCondition: z.string().min(2),
  widthCategory: z.string().min(2),
  safetyLevel: z.enum(['SAFE', 'CAUTION', 'UNSAFE']),
  lightingCondition: z.string().min(2),
  trafficLevel: z.string().optional(),
  bestTimeToUse: z.string().min(2),
  landmarkInstruction: z.string().min(5),
});

shortcutsRouter.get('/', asyncHandler(async (_req, res) => {
  res.json(await listShortcuts());
}));

shortcutsRouter.get('/nearby', asyncHandler(async (req, res) => {
  res.json(await findNearbyShortcuts(
    req.query.latitude ? Number(req.query.latitude) : undefined,
    req.query.longitude ? Number(req.query.longitude) : undefined,
    req.query.mode ? String(req.query.mode) : undefined,
  ));
}));

shortcutsRouter.get('/route-matches', asyncHandler(async (req, res) => {
  res.json(await findRouteMatches({
    fromLabel: req.query.fromLabel ? String(req.query.fromLabel) : undefined,
    toLabel: req.query.toLabel ? String(req.query.toLabel) : undefined,
    fromLatitude: req.query.fromLatitude ? Number(req.query.fromLatitude) : undefined,
    fromLongitude: req.query.fromLongitude ? Number(req.query.fromLongitude) : undefined,
    toLatitude: req.query.toLatitude ? Number(req.query.toLatitude) : undefined,
    toLongitude: req.query.toLongitude ? Number(req.query.toLongitude) : undefined,
    mode: req.query.mode ? String(req.query.mode) : undefined,
  }));
}));

shortcutsRouter.post('/', asyncHandler(async (req, res) => {
  const input = shortcutSchema.parse(req.body);
  const shortcut = await createShortcut(input);
  res.status(201).json(shortcut);
}));

shortcutsRouter.get('/:id', asyncHandler(async (req, res) => {
  const shortcut = await getShortcut(req.params.id);

  if (!shortcut) {
    res.status(404).json({ error: 'Shortcut not found' });
    return;
  }

  res.json(shortcut);
}));

shortcutsRouter.patch('/:id', asyncHandler(async (req, res) => {
  const input = shortcutSchema.partial().parse(req.body);
  res.json(await updateShortcut(req.params.id, input));
}));

shortcutsRouter.post('/:id/worked', asyncHandler(async (req, res) => {
  res.json(await markWorked(req.params.id));
}));

shortcutsRouter.post('/:id/report', asyncHandler(async (req, res) => {
  const body = z.object({
    reason: z.string().min(2),
    description: z.string().optional(),
  }).parse(req.body);
  res.status(201).json(await reportShortcut(req.params.id, body.reason, body.description));
}));
