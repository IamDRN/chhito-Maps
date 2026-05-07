export type TravelMode = 'walk' | 'bike' | 'car';
export type SafetyLevel = 'Safe' | 'Caution' | 'Unsafe';
export type VerificationStatus = 'Admin verified' | 'Community verified' | 'Needs recent check' | 'Unverified';
export type ReviewStatus = 'Pending' | 'Approved' | 'Rejected' | 'Hidden';
export type ReportReason = 'worked_for_me' | 'blocked' | 'unsafe' | 'private_road' | 'wrong_information';
export type PilotFeedbackType =
  | 'route_accuracy'
  | 'app_usability'
  | 'bug_report'
  | 'feature_suggestion';

export type Coordinate = {
  latitude: number;
  longitude: number;
};

export type Shortcut = {
  id: string;
  name: string;
  area: string;
  start: Coordinate;
  end: Coordinate;
  route: Coordinate[];
  supportedModes: TravelMode[];
  timeSaved: string;
  condition: string;
  roadWidth?: string;
  lightingCondition?: string;
  bestTimeToUse?: string;
  safetyLevel: SafetyLevel;
  safetyWarning: string;
  landmarkInstruction: string;
  photoUris?: string[];
  verificationStatus: VerificationStatus;
  reviewStatus?: ReviewStatus;
  isHidden?: boolean;
  createdAt?: string;
  isUserCreated?: boolean;
  workedForMeCount?: number;
  reportCount?: number;
  reports?: ReportReason[];
};

export type ShortcutInput = {
  name: string;
  area: string;
  route: Coordinate[];
  supportedModes: TravelMode[];
  condition: string;
  roadWidth: string;
  lightingCondition: string;
  bestTimeToUse: string;
  safetyLevel: SafetyLevel;
  safetyWarning: string;
  landmarkInstruction: string;
  photoUris: string[];
};

export type PilotFeedback = {
  id: string;
  type: PilotFeedbackType;
  rating: number;
  message: string;
  relatedShortcutId?: string;
  testerArea?: string;
  createdAt: string;
};

export type PilotFeedbackInput = {
  type: PilotFeedbackType;
  rating: number;
  message: string;
  relatedShortcutId?: string;
  testerArea?: string;
};
