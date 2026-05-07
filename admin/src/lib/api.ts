export type AdminShortcut = {
  id: string;
  name: string;
  areaName: string;
  supportedModes: string[];
  roadCondition: string;
  widthCategory: string;
  safetyLevel: string;
  lightingCondition: string;
  bestTimeToUse: string;
  landmarkInstruction: string;
  verificationStatus: string;
  status: string;
  workedCount: number;
  reportCount: number;
};

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000';

export async function getShortcuts() {
  return fetchJson<AdminShortcut[]>('/shortcuts');
}

export async function getPendingShortcuts() {
  return fetchJson<AdminShortcut[]>('/admin/shortcuts/pending');
}

export async function updateShortcutAction(id: string, action: 'approve' | 'reject' | 'hide' | 'verify') {
  return fetchJson<AdminShortcut>(`/admin/shortcuts/${id}/${action}`, {
    method: 'PATCH',
  });
}

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`API ${path} failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}
