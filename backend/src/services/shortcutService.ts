import type { Prisma, ShortcutStatus, VerificationStatus } from '@prisma/client';

import { seedShortcuts } from '../data/seedShortcuts';
import { prisma } from '../lib/prisma';

type ShortcutCreateInput = {
  name: string;
  areaName: string;
  startLatitude: number;
  startLongitude: number;
  endLatitude: number;
  endLongitude: number;
  routePolyline: Prisma.InputJsonValue;
  supportedModes: Array<'WALK' | 'BIKE' | 'CAR'>;
  roadCondition: string;
  widthCategory: string;
  safetyLevel: 'SAFE' | 'CAUTION' | 'UNSAFE';
  lightingCondition: string;
  trafficLevel?: string;
  bestTimeToUse: string;
  landmarkInstruction: string;
};

export async function listShortcuts() {
  try {
    return await prisma.shortcut.findMany({
      where: { status: { not: 'HIDDEN' } },
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    return seedShortcuts.map((shortcut, index) => ({ id: `seed-${index + 1}`, ...shortcut }));
  }
}

export async function getShortcut(id: string) {
  return prisma.shortcut.findUnique({
    where: { id },
    include: { photos: true, segments: true, reports: true },
  });
}

export async function createShortcut(input: ShortcutCreateInput) {
  return prisma.shortcut.create({
    data: {
      ...input,
      trafficLevel: input.trafficLevel ?? 'Unknown',
      verificationStatus: 'UNVERIFIED',
      status: 'PENDING',
    },
  });
}

export async function updateShortcut(id: string, input: Partial<ShortcutCreateInput>) {
  return prisma.shortcut.update({
    where: { id },
    data: input,
  });
}

export async function markWorked(id: string) {
  const [shortcut] = await prisma.$transaction([
    prisma.shortcut.update({
      where: { id },
      data: { workedCount: { increment: 1 } },
    }),
    prisma.shortcutVerification.create({
      data: {
        shortcutId: id,
        verificationType: 'WORKED_FOR_ME',
      },
    }),
  ]);

  return shortcut;
}

export async function reportShortcut(id: string, reason: string, description?: string) {
  const mappedReason = mapReportReason(reason);
  const [shortcut, report] = await prisma.$transaction([
    prisma.shortcut.update({
      where: { id },
      data: { reportCount: { increment: 1 } },
    }),
    prisma.shortcutReport.create({
      data: {
        shortcutId: id,
        reason: mappedReason,
        description,
      },
    }),
  ]);

  return { shortcut, report };
}

export async function createPilotFeedback(input: {
  feedbackType: string;
  rating: number;
  message: string;
  testerArea?: string;
  relatedShortcutId?: string;
}) {
  return prisma.pilotFeedback.create({ data: input });
}

export async function listPendingShortcuts() {
  return prisma.shortcut.findMany({
    where: { status: 'PENDING' },
    orderBy: { createdAt: 'asc' },
  });
}

export async function setShortcutReviewStatus(
  id: string,
  status: ShortcutStatus,
  verificationStatus?: VerificationStatus,
) {
  return prisma.shortcut.update({
    where: { id },
    data: {
      status,
      ...(verificationStatus ? { verificationStatus } : {}),
    },
  });
}

export async function findNearbyShortcuts(latitude?: number, longitude?: number, mode?: string) {
  const shortcuts = await listShortcuts();

  if (!latitude || !longitude) {
    return shortcuts;
  }

  return shortcuts
    .filter((shortcut) => !mode || shortcut.supportedModes.includes(mapTravelMode(mode)))
    .map((shortcut) => ({
      ...shortcut,
      distanceKm: distanceKm(latitude, longitude, shortcut.startLatitude, shortcut.startLongitude),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 20);
}

export async function findRouteMatches(params: {
  fromLabel?: string;
  toLabel?: string;
  fromLatitude?: number;
  fromLongitude?: number;
  toLatitude?: number;
  toLongitude?: number;
  mode?: string;
}) {
  const shortcuts = await listShortcuts();
  const words = `${params.fromLabel ?? ''} ${params.toLabel ?? ''}`.toLowerCase().split(/\s+/).filter(Boolean);
  const mode = params.mode ? mapTravelMode(params.mode) : undefined;

  return shortcuts
    .filter((shortcut) => !mode || shortcut.supportedModes.includes(mode))
    .map((shortcut) => {
      const haystack = `${shortcut.name} ${shortcut.areaName} ${shortcut.landmarkInstruction}`.toLowerCase();
      let score = words.reduce((total, word) => total + (haystack.includes(word) ? 5 : 0), 0);

      if (params.fromLatitude && params.fromLongitude) {
        score += Math.max(0, 6 - distanceKm(params.fromLatitude, params.fromLongitude, shortcut.startLatitude, shortcut.startLongitude) * 3);
      }

      if (params.toLatitude && params.toLongitude) {
        score += Math.max(0, 6 - distanceKm(params.toLatitude, params.toLongitude, shortcut.endLatitude, shortcut.endLongitude) * 3);
      }

      return { shortcut, score };
    })
    .filter(({ score }) => score > 1)
    .sort((a, b) => b.score - a.score)
    .map(({ shortcut }) => shortcut)
    .slice(0, 20);
}

function mapTravelMode(value: string) {
  const normalized = value.toUpperCase();

  if (normalized === 'BIKE' || normalized === 'CAR' || normalized === 'WALK') {
    return normalized;
  }

  return 'WALK';
}

function mapReportReason(value: string) {
  const normalized = value.toUpperCase();

  if (normalized === 'BLOCKED' || normalized === 'UNSAFE' || normalized === 'PRIVATE_ROAD' || normalized === 'WRONG_INFORMATION') {
    return normalized;
  }

  return 'OTHER';
}

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
}

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}
