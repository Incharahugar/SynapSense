import axios, { AxiosInstance } from 'axios';
import { 
  AuthUser, 
  UserRole, 
  Patient, 
  TimelineEvent, 
  ClinicalAlert, 
  PatientMovement, 
  NeuroModuleKey,
  EventCategory
} from '../types';
import { 
  INITIAL_PATIENTS, 
  INITIAL_TIMELINE_EVENTS, 
  INITIAL_ALERTS, 
  INITIAL_PATIENT_MOVEMENTS, 
  MOCK_USERS 
} from '../data/mockData';

// Dynamic in-memory local state cache
let patientStore: Patient[] = [...INITIAL_PATIENTS];
let timelineStore: TimelineEvent[] = [...INITIAL_TIMELINE_EVENTS];
let alertStore: ClinicalAlert[] = [...INITIAL_ALERTS];
let movementStore: PatientMovement[] = [...INITIAL_PATIENT_MOVEMENTS];

// Base API configuration
const API_BASE_URL = (import.meta as any).env?.VITE_API_URL || '';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 4000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Broadcast local event helper for in-browser real-time reactivity
function emitLocalRealtimeEvent(eventName: string, data: any) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(`snapsense:${eventName}`, { detail: data }));
  }
}

// 1. Authentication API
export const authApi = {
  async login(credentials: {
    username?: string;
    password?: string;
    selectedRole: UserRole;
  }): Promise<{ user: AuthUser; token: string; destinationDashboard: string }> {
    const role = credentials.selectedRole;
    const mock = MOCK_USERS[role];
    const user: AuthUser = {
      ...mock,
      username: credentials.username?.trim() || mock.username,
    };
    const token = `token-${role.toLowerCase()}-${Date.now()}`;

    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('snapsense_token', token);
      localStorage.setItem('snapsense_user', JSON.stringify(user));
    }

    return {
      user,
      token,
      destinationDashboard: `${role}Dashboard`,
    };
  },

  async getCurrentUser(): Promise<AuthUser | null> {
    if (typeof localStorage !== 'undefined') {
      const stored = localStorage.getItem('snapsense_user');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          return null;
        }
      }
    }
    return null;
  },

  logout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('snapsense_token');
      localStorage.removeItem('snapsense_user');
    }
  },
};

// 2. Patients API
export const patientsApi = {
  async getAll(): Promise<Patient[]> {
    return [...patientStore];
  },

  async getById(id: string): Promise<Patient | null> {
    const found = patientStore.find((p) => p.id === id);
    return found ? { ...found } : null;
  },

  async updateVitals(patientId: string, vitals: Partial<Patient['vitals']>): Promise<Patient> {
    patientStore = patientStore.map((p) => {
      if (p.id === patientId) {
        return {
          ...p,
          vitals: {
            ...p.vitals,
            ...vitals,
            lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        };
      }
      return p;
    });

    const updated = patientStore.find((p) => p.id === patientId)!;
    emitLocalRealtimeEvent('patient:updated', updated);
    return updated;
  },

  async updateNeuroModule(patientId: string, moduleKey: NeuroModuleKey, data: Record<string, any>): Promise<Patient> {
    patientStore = patientStore.map((p) => {
      if (p.id === patientId) {
        const currentData = (p as any).moduleData || {};
        return {
          ...p,
          moduleData: {
            ...currentData,
            [moduleKey]: {
              ...(currentData[moduleKey] || {}),
              ...data,
              lastAssessedAt: new Date().toISOString(),
            },
          },
        };
      }
      return p;
    });

    const updated = patientStore.find((p) => p.id === patientId)!;
    emitLocalRealtimeEvent('patient:module_updated', { patientId, moduleKey, data });
    return updated;
  },
};

// 3. Timeline Events API
export const timelineApi = {
  async getAll(patientId?: string): Promise<TimelineEvent[]> {
    if (patientId) {
      return timelineStore.filter((e) => e.patientId === patientId);
    }
    return [...timelineStore];
  },

  async createEvent(eventData: Partial<TimelineEvent>): Promise<TimelineEvent> {
    const now = new Date();
    const newEvent: TimelineEvent = {
      id: eventData.id || `evt-${Date.now()}`,
      patientId: eventData.patientId || 'pat-001',
      timestamp: eventData.timestamp || now.toISOString(),
      timeFormatted: eventData.timeFormatted || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateFormatted: eventData.dateFormatted || now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
      category: (eventData.category as EventCategory) || 'CLINICAL',
      title: eventData.title || 'Clinical Entry',
      description: eventData.description || '',
      severity: eventData.severity || 'info',
      authorName: eventData.authorName || 'Attending Physician',
      authorRole: eventData.authorRole || 'Doctor',
      vitals: eventData.vitals,
      snapDetails: eventData.snapDetails,
      medicationDetails: eventData.medicationDetails,
      clinicalNote: eventData.clinicalNote,
      moduleRef: eventData.moduleRef,
      movementNature: eventData.movementNature,
      isProviderVisit: eventData.isProviderVisit,
      interactionMode: eventData.interactionMode,
      movementDetails: eventData.movementDetails,
    };

    timelineStore = [newEvent, ...timelineStore];
    emitLocalRealtimeEvent('timeline:new_event', newEvent);
    return newEvent;
  },
};

// 4. Clinical Alerts & Emergency Broadcasting API
export const alertsApi = {
  async getAll(patientId?: string): Promise<ClinicalAlert[]> {
    if (patientId) {
      return alertStore.filter((a) => a.patientId === patientId);
    }
    return [...alertStore];
  },

  async acknowledge(alertId: string, acknowledgedBy: string): Promise<ClinicalAlert | null> {
    alertStore = alertStore.map((a) => {
      if (a.id === alertId) {
        return {
          ...a,
          acknowledged: true,
          acknowledgedBy,
        };
      }
      return a;
    });

    const updated = alertStore.find((a) => a.id === alertId) || null;
    if (updated) {
      emitLocalRealtimeEvent('alert:acknowledged', updated);
    }
    return updated;
  },

  async broadcastEmergency(emergencyData: {
    patientId: string;
    type: string;
    callerName: string;
    callerRole: string;
    room: string;
  }): Promise<{ alert: ClinicalAlert; event: TimelineEvent }> {
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newAlert: ClinicalAlert = {
      id: `alt-${Date.now()}`,
      patientId: emergencyData.patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      level: 'CRITICAL',
      title: `${emergencyData.type} Dispatched`,
      message: `Emergency response broadcast initiated for Room ${emergencyData.room} by ${emergencyData.callerName} (${emergencyData.callerRole}).`,
      source: 'Nurse Call',
      acknowledged: false,
      actionRequired: 'Hospital Code Team bedside resuscitation en route.',
    };

    const newEvent: TimelineEvent = {
      id: `evt-${Date.now()}`,
      patientId: emergencyData.patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
      category: 'CRITICAL',
      title: `${emergencyData.type} Activated`,
      description: `Hospital resuscitation team dispatched to ${emergencyData.room} by ${emergencyData.callerName} (${emergencyData.callerRole}).`,
      severity: 'critical',
      authorName: emergencyData.callerName,
      authorRole: emergencyData.callerRole as UserRole,
      vitals: {
        hr: 115,
        bp: '148/96',
        spo2: 93,
      },
    };

    alertStore = [newAlert, ...alertStore];
    timelineStore = [newEvent, ...timelineStore];

    emitLocalRealtimeEvent('alert:new', newAlert);
    emitLocalRealtimeEvent('alert:critical', newAlert);
    emitLocalRealtimeEvent('timeline:new_event', newEvent);

    return { alert: newAlert, event: newEvent };
  },
};

// 5. Patient Movement & Camera AI Telemetry API
export const movementsApi = {
  async getAll(patientId?: string): Promise<PatientMovement[]> {
    if (patientId) {
      return movementStore.filter((m) => m.patientId === patientId);
    }
    return [...movementStore];
  },

  async simulateMovement(params: {
    patientId: string;
    bodyPart?: string;
    intensity?: number;
    zoneLocation?: 'Inside Bed Zone' | 'Outside Bed Zone (Ignored)';
    poseClassification?: 'Horizontal (Patient)' | 'Vertical (Staff)' | 'Unclassified';
    proximityDistanceMeters?: number;
  }): Promise<PatientMovement> {
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const intensity = params.intensity || 85;

    const newMovement: PatientMovement = {
      id: `mov-${Date.now()}`,
      patientId: params.patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      hour: now.getHours(),
      intensity,
      bodyPart: params.bodyPart || 'Right Hand / Digits',
      triggerType: 'Camera AI',
      snapNumber: `SNAP #${Math.floor(450 + Math.random() * 50)}`,
      snapshotUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
      recoverySignificance: intensity > 75 ? 'High' : intensity > 40 ? 'Moderate' : 'Subtle',
      crsImpact: 'CRS-R Motor Score +1 (Voluntary emergence movement)',
      aiInsight: `Significant ${params.bodyPart || 'hand'} movement detected at ${timeFormatted}. Progressing towards recovery.`,
      notifiedRoles: ['Doctor', 'Nurse', 'Family'],
      zoneLocation: params.zoneLocation || 'Inside Bed Zone',
      poseClassification: params.poseClassification || 'Horizontal (Patient)',
      proximityDistanceMeters: params.proximityDistanceMeters || 2.4,
    };

    movementStore = [newMovement, ...movementStore];
    emitLocalRealtimeEvent('movement:detected', newMovement);

    // If movement is high intensity, also trigger a clinical info alert
    if (intensity > 60) {
      const alert: ClinicalAlert = {
        id: `alt-mov-${Date.now()}`,
        patientId: params.patientId,
        timestamp: now.toISOString(),
        timeFormatted,
        level: 'INFO',
        title: `Motor Emergence Detected: ${newMovement.bodyPart}`,
        message: `${newMovement.bodyPart} movement with ${newMovement.intensity}% intensity logged via Camera AI optical flow.`,
        source: 'Camera AI',
        acknowledged: false,
        actionRequired: 'Review Coma Care CRS-R timeline.',
      };
      alertStore = [alert, ...alertStore];
      emitLocalRealtimeEvent('alert:new', alert);
    }

    return newMovement;
  },
};

// 6. Real-Time In-Browser Event Subscriptions
export const subscribeToRealtimeAlerts = (
  onAlert: (alert: ClinicalAlert) => void,
  onCritical?: (alert: ClinicalAlert) => void
) => {
  const handleAlert = (e: Event) => {
    const custom = e as CustomEvent;
    if (custom.detail) onAlert(custom.detail);
  };
  const handleCritical = (e: Event) => {
    const custom = e as CustomEvent;
    if (custom.detail && onCritical) onCritical(custom.detail);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('snapsense:alert:new', handleAlert);
    if (onCritical) window.addEventListener('snapsense:alert:critical', handleCritical);
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('snapsense:alert:new', handleAlert);
      if (onCritical) window.removeEventListener('snapsense:alert:critical', handleCritical);
    }
  };
};

export const subscribeToTimelineEvents = (onEvent: (event: TimelineEvent) => void) => {
  const handleTimeline = (e: Event) => {
    const custom = e as CustomEvent;
    if (custom.detail) onEvent(custom.detail);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('snapsense:timeline:new_event', handleTimeline);
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('snapsense:timeline:new_event', handleTimeline);
    }
  };
};

export const subscribeToMovements = (onMovement: (mov: PatientMovement) => void) => {
  const handleMovement = (e: Event) => {
    const custom = e as CustomEvent;
    if (custom.detail) onMovement(custom.detail);
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('snapsense:movement:detected', handleMovement);
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('snapsense:movement:detected', handleMovement);
    }
  };
};
