export type UserRole = 'Doctor' | 'Nurse' | 'Family' | 'Patient' | 'Admin';

export interface AuthUser {
  id: string;
  username: string;
  role: UserRole;
  name: string;
  title: string;
  avatarUrl: string;
  department?: string;
  patientId?: string; // Associated patient for Patient and Family roles
}

export interface ComfortRequest {
  id: string;
  patientId: string;
  type: 'Water / Drink' | 'Extra Pillow / Blanket' | 'Pain Relief Assessment' | 'Adjust Bed Angle' | 'Assistance with Restroom' | 'Doctor / Nurse Call';
  notes?: string;
  timestamp: string;
  timeFormatted: string;
  status: 'Pending' | 'Attending' | 'Resolved';
  assignedTo?: string;
}

export interface FamilyCareMessage {
  id: string;
  patientId: string;
  authorName: string;
  relation: string;
  message: string;
  timestamp: string;
  timeFormatted: string;
  photoUrl?: string;
}

export type RootStackParamList = {
  Login: undefined;
  DoctorDashboard: { patientId?: string };
  NurseDashboard: { patientId?: string };
  PatientDashboard: { patientId?: string };
  FamilyDashboard: { patientId?: string };
  AdminDashboard: undefined;
  CameraDetail: { patientId: string };
  NeuroModulesDetail: { patientId: string; moduleKey?: NeuroModuleKey };
  AlertsDetail: { patientId: string };
};

export interface RolePermissions {
  canViewAllPHI: boolean;
  canViewObservationStream: boolean;
  canUnmaskRawSnaps: boolean;
  canAdministerMeds: boolean;
  canAddClinicalNotes: boolean;
  canEditModuleScales: boolean;
  canAdjustSensors: boolean;
  canTriggerEmergency: boolean;
  canManageUsers: boolean;
  canExportReport: boolean;
  canChatCareTeam: boolean;
}

export interface Patient {
  id: string;
  name: string;
  dob: string;
  age: number;
  mrn: string;
  status: 'Stable' | 'Critical' | 'Guarded' | 'Under Observation';
  room: string;
  bed: string;
  avatarUrl: string;
  diagnosis: string;
  attendingPhysician: string;
  primaryNurse: string;
  admissionDate: string;
  allergies: string[];
  codeStatus: 'Full Code' | 'DNR / DNI' | 'Modified';
  vitals: {
    bp: string;
    hr: number;
    spo2: number;
    temp: number;
    rr: number;
    gcs: number;
    lastUpdated: string;
  };
  assignedModules: NeuroModuleKey[];
  familyAccessCode?: string;
  notesSummary?: string;
}

export interface PatientMovement {
  id: string;
  patientId: string;
  timestamp: string; // ISO string
  timeFormatted: string; // e.g. "10:45 AM"
  hour: number; // 0 - 23 for 24-hour charts
  intensity: number; // 0 - 100%
  bodyPart: string; // e.g. 'Right Hand / Digits', 'Left Hand / Digits', 'Facial / Eye Twitch', 'Spontaneous Head Turn', 'Postural Shift', 'Lower Limb'
  triggerType: 'Optical Flow' | 'Pose Velocity' | 'Simulated Motion' | 'Camera AI';
  snapNumber?: string; // e.g. "SNAP #448"
  snapshotUrl?: string;
  recoverySignificance: 'High' | 'Moderate' | 'Subtle' | 'N/A (Assisted)' | 'N/A (Staff Visit)';
  crsImpact?: string;
  aiInsight?: string;
  notifiedRoles: UserRole[]; // ['Doctor', 'Nurse', 'Family']
  notes?: string;

  // Object Differentiation & Proximity additions
  poseClassification?: 'Horizontal (Patient)' | 'Vertical (Staff)' | 'Unclassified';
  zoneLocation?: 'Inside Bed Zone' | 'Outside Bed Zone (Ignored)';
  movementNature?: 'Spontaneous Patient Movement' | 'Assisted / Provider-Induced' | 'Provider Visit' | 'Suppressed (Outside Zone)';
  proximityDistanceMeters?: number;
  inInteractionMode?: boolean;
  snapshotSuppressed?: boolean;
}

export interface InteractionModeState {
  isActive: boolean;
  proximityDistanceMeters: number;
  staffDetected: boolean;
  staffPose: 'Standing (Vertical)' | 'None';
  patientPose: 'Lying Down (Horizontal)' | 'None';
  zoneStatus: 'Inside Bed Zone' | 'Outside Bed Zone (Ignored)';
  suppressAlerts: boolean;
  lastInteractionStart?: string;
}

export type EventCategory = 'CRITICAL' | 'ROUTINE' | 'OBSERVATION' | 'CLINICAL' | 'INTERVENTION' | 'FAMILY';

export interface TimelineEvent {
  id: string;
  patientId: string;
  timestamp: string; // ISO string
  timeFormatted: string; // e.g. "11:30 AM"
  dateFormatted: string; // e.g. "Oct 24, 2023"
  category: EventCategory;
  title: string;
  description: string;
  authorName?: string;
  authorRole?: UserRole;
  severity?: 'critical' | 'routine' | 'observation' | 'info';
  
  // Specific event attachments
  vitals?: {
    bp?: string;
    hr?: number;
    spo2?: number;
    temp?: number;
    rr?: number;
  };
  snapDetails?: {
    snapNumber: string; // e.g. "SNAP #442"
    imageUrl?: string;
    isMasked: boolean;
    movementDetected: boolean;
    posture: string;
    gazeDirection: string;
    confidence: number;
    cameraRoom: string;
  };
  medicationDetails?: {
    drugName: string;
    dosage: string;
    route: string;
    administeredBy: string;
    status: 'Given' | 'Pending' | 'Held';
  };
  clinicalNote?: {
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    doctorSignature?: string;
  };
  moduleRef?: NeuroModuleKey;
  movementNature?: 'Spontaneous Patient Movement' | 'Assisted / Provider-Induced' | 'Provider Visit';
  isProviderVisit?: boolean;
  interactionMode?: boolean;
  movementDetails?: {
    movementNature?: string;
    poseClassification?: string;
    proximityDistanceMeters?: number;
    intensity?: number;
    bodyPart?: string;
  };
}

export type NeuroModuleKey = 
  | 'doc_coma'
  | 'stroke'
  | 'speech'
  | 'cognitive'
  | 'dementia'
  | 'epilepsy'
  | 'tbi'
  | 'parkinsons'
  | 'ms';

export interface NeuroModuleMeta {
  key: NeuroModuleKey;
  name: string;
  shortName: string;
  icon: string;
  badgeColor: string;
  category: string;
  description: string;
  statusBadge: string;
  metrics: { label: string; value: string; trend?: 'up' | 'down' | 'stable'; status?: 'good' | 'warning' | 'alert' }[];
}

export interface CameraObservationState {
  isStreaming: boolean;
  cameraSource: 'live' | 'simulation';
  privacyMaskEnabled: boolean;
  aiOverlayEnabled: boolean;
  panTiltZoom: { pan: number; tilt: number; zoom: number };
  detectedMetrics: {
    movementScore: number; // 0-100%
    facialSymmetryScore: number; // 0-100%
    eyeBlinkRatePerMin: number;
    respirationRateCameraEst: number;
    headOrientation: 'Supine - Center' | 'Turned Left' | 'Turned Right' | 'Elevated 30°';
    distressIndex: 'None (Calm)' | 'Mild Restlessness' | 'High Agitation' | 'Possible Seizure';
  };
  lastSnapNumber: number;
  autoSnapIntervalMinutes: number;
}

export interface ClinicalAlert {
  id: string;
  patientId: string;
  timestamp: string;
  timeFormatted: string;
  level: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  message: string;
  source: 'Bed Sensor' | 'Camera AI' | 'Telemetry ECG' | 'Nurse Call' | 'Ventilator' | 'ICP Monitor';
  acknowledged: boolean;
  acknowledgedBy?: string;
  actionRequired?: string;
}
