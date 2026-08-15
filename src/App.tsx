import React, { useState, useEffect } from 'react';
import { UserRole, Patient, TimelineEvent, ClinicalAlert, AuthUser, PatientMovement } from './types';
import { INITIAL_PATIENTS, INITIAL_TIMELINE_EVENTS, INITIAL_ALERTS, INITIAL_PATIENT_MOVEMENTS, MOCK_USERS } from './data/mockData';
import { 
  authApi, 
  patientsApi, 
  timelineApi, 
  alertsApi, 
  movementsApi, 
  subscribeToRealtimeAlerts, 
  subscribeToTimelineEvents, 
  subscribeToMovements 
} from './api/client';
import { LoginScreen } from './components/auth/LoginScreen';
import { DoctorDashboard } from './components/dashboards/DoctorDashboard';
import { NurseDashboard } from './components/dashboards/NurseDashboard';
import { PatientDashboard } from './components/dashboards/PatientDashboard';
import { FamilyDashboard } from './components/dashboards/FamilyDashboard';
import { AdminDashboard } from './components/dashboards/AdminDashboard';
import { NativeStack } from './components/navigation/NativeStack';
import { SafeAreaView } from './components/layout/SafeAreaView';
import { AddNoteModal } from './components/AddNoteModal';
import { ExportTimelineModal } from './components/ExportTimelineModal';
import { EmergencyModal } from './components/EmergencyModal';
import { Smartphone, Monitor } from 'lucide-react';

interface StackEntry {
  name: string;
  params?: Record<string, any>;
}

export default function App() {
  // Authentication & Security State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  // Stack Navigation State (modeled after @react-navigation/native-stack)
  const [navStack, setNavStack] = useState<StackEntry[]>([{ name: 'Login' }]);

  // Mobile Device Simulator toggle
  const [isMobileSimulator, setIsMobileSimulator] = useState<boolean>(false);

  // Clinical Datasets
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [activePatient, setActivePatient] = useState<Patient>(INITIAL_PATIENTS[0]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>(INITIAL_TIMELINE_EVENTS);
  const [alerts, setAlerts] = useState<ClinicalAlert[]>(INITIAL_ALERTS);
  const [patientMovements, setPatientMovements] = useState<PatientMovement[]>(INITIAL_PATIENT_MOVEMENTS);

  // Modals
  const [isAddNoteOpen, setIsAddNoteOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isEmergencyOpen, setIsEmergencyOpen] = useState<boolean>(false);

  // Initial Data Fetch & Real-time Socket.io Subscriptions
  useEffect(() => {
    // 1. Fetch live dynamic data from MongoDB API endpoints
    const loadInitialData = async () => {
      try {
        const [fetchedPatients, fetchedTimeline, fetchedAlerts, fetchedMovements] = await Promise.all([
          patientsApi.getAll(),
          timelineApi.getAll(),
          alertsApi.getAll(),
          movementsApi.getAll(),
        ]);

        if (fetchedPatients && fetchedPatients.length > 0) {
          setPatients(fetchedPatients);
          setActivePatient(fetchedPatients[0]);
        }
        if (fetchedTimeline && fetchedTimeline.length > 0) {
          setTimelineEvents(fetchedTimeline);
        }
        if (fetchedAlerts && fetchedAlerts.length > 0) {
          setAlerts(fetchedAlerts);
        }
        if (fetchedMovements && fetchedMovements.length > 0) {
          setPatientMovements(fetchedMovements);
        }
      } catch (err) {
        console.warn('[App.tsx] Live API load info (fallback active):', err);
      }
    };

    loadInitialData();

    // 2. Real-time Socket.io Subscriptions
    const unsubAlerts = subscribeToRealtimeAlerts((newAlert) => {
      setAlerts((prev) => [newAlert, ...prev.filter((a) => a.id !== newAlert.id)]);
    });

    const unsubTimeline = subscribeToTimelineEvents((newEvent) => {
      setTimelineEvents((prev) => [newEvent, ...prev.filter((e) => e.id !== newEvent.id)]);
    });

    const unsubMovements = subscribeToMovements((newMov) => {
      setPatientMovements((prev) => [newMov, ...prev.filter((m) => m.id !== newMov.id)]);
    });

    return () => {
      unsubAlerts();
      unsubTimeline();
      unsubMovements();
    };
  }, []);

  // Navigation handlers
  const pushRoute = (name: string, params?: Record<string, any>) => {
    setNavStack((prev) => [...prev, { name, params }]);
  };

  const popRoute = () => {
    setNavStack((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
  };

  const resetToRoute = (name: string, params?: Record<string, any>) => {
    setNavStack([{ name, params }]);
  };

  // Login handler: Enforces strict role-based dashboard destination
  const handleLoginSuccess = (user: AuthUser) => {
    setCurrentUser(user);

    // Link patient if role is Patient or Family
    if (user.patientId) {
      const associatedPat = patients.find((p) => p.id === user.patientId) || patients[0];
      setActivePatient(associatedPat);
    }

    // Security Gate: Direct strictly to the authorized dashboard only
    switch (user.role) {
      case 'Doctor':
        resetToRoute('DoctorDashboard');
        break;
      case 'Nurse':
        resetToRoute('NurseDashboard');
        break;
      case 'Patient':
        resetToRoute('PatientDashboard');
        break;
      case 'Family':
        resetToRoute('FamilyDashboard');
        break;
      case 'Admin':
        resetToRoute('AdminDashboard');
        break;
      default:
        resetToRoute('Login');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    resetToRoute('Login');
  };

  // Clinical Event additions
  const handleAddTimelineEvent = async (newEvent: TimelineEvent) => {
    setTimelineEvents((prev) => [newEvent, ...prev]);
    try {
      await timelineApi.createEvent(newEvent);
    } catch (err) {
      console.warn('[App.tsx] Timeline event sync:', err);
    }
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    if (!currentUser) return;
    const ackTime = `${currentUser.name} (${new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })})`;

    setAlerts((prev) =>
      prev.map((a) => {
        if (a.id === alertId) {
          return {
            ...a,
            acknowledged: true,
            acknowledgedBy: ackTime,
          };
        }
        return a;
      })
    );

    try {
      await alertsApi.acknowledge(alertId, ackTime);
    } catch (err) {
      console.warn('[App.tsx] Alert acknowledgement sync:', err);
    }
  };

  const handleConfirmEmergency = async (type: string) => {
    if (!currentUser) return;
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newAlert: ClinicalAlert = {
      id: `alt-${Date.now()}`,
      patientId: activePatient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      level: 'CRITICAL',
      title: `${type} Dispatched`,
      message: `Emergency response broadcast initiated for ${activePatient.name} in room ${activePatient.room}.`,
      source: 'Nurse Call',
      acknowledged: false,
      actionRequired: 'Bedside resuscitation / stroke team en route.',
    };

    const newEvent: TimelineEvent = {
      id: `evt-${Date.now()}`,
      patientId: activePatient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
      category: 'CRITICAL',
      title: `${type} Activated`,
      description: `Hospital resuscitation team dispatched to ${activePatient.room} by ${currentUser.name} (${currentUser.role}).`,
      severity: 'critical',
      authorName: currentUser.name,
      authorRole: currentUser.role,
      vitals: {
        hr: 112,
        bp: '148/96',
        spo2: 94,
      },
    };

    setAlerts((prev) => [newAlert, ...prev]);
    setTimelineEvents((prev) => [newEvent, ...prev]);

    try {
      await alertsApi.broadcastEmergency({
        patientId: activePatient.id,
        type,
        callerName: currentUser.name,
        callerRole: currentUser.role,
        room: activePatient.room,
      });
    } catch (err) {
      console.warn('[App.tsx] Emergency broadcast sync:', err);
    }
  };

  // Motion Detection & Coma Care Alert Dispatch
  const handleTriggerMotion = async (movementData: Partial<PatientMovement>) => {
    const now = new Date();
    const timeFormatted = movementData.timeFormatted || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const hour = movementData.hour !== undefined ? movementData.hour : now.getHours();

    const newMovement: PatientMovement = {
      id: `mov-${Date.now()}`,
      patientId: movementData.patientId || activePatient.id,
      timestamp: movementData.timestamp || now.toISOString(),
      timeFormatted,
      hour,
      intensity: movementData.intensity ?? 82,
      bodyPart: movementData.bodyPart || 'Right Hand / Digits',
      triggerType: movementData.triggerType || 'Camera AI',
      snapNumber: movementData.snapNumber || `SNAP #${Math.floor(450 + Math.random() * 50)}`,
      snapshotUrl: movementData.snapshotUrl || 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
      recoverySignificance: movementData.recoverySignificance || 'High',
      crsImpact: movementData.crsImpact || 'CRS-R Motor Score +1 (Voluntary movement)',
      aiInsight: movementData.aiInsight || 'Significant hand movement detected at 10:45 AM. Progressing towards recovery.',
      notifiedRoles: movementData.notifiedRoles || ['Doctor', 'Nurse', 'Family'],
      notes: movementData.notes,
    };

    setPatientMovements((prev) => [newMovement, ...prev]);

    try {
      await movementsApi.simulateMovement({
        patientId: activePatient.id,
        bodyPart: newMovement.bodyPart,
        intensity: newMovement.intensity,
        zoneLocation: movementData.zoneLocation || 'Inside Bed Zone',
        poseClassification: movementData.poseClassification as any || 'Horizontal (Patient)',
        proximityDistanceMeters: movementData.proximityDistanceMeters || 2.4,
      });
    } catch (err) {
      console.warn('[App.tsx] Motion simulation sync:', err);
    }
  };

  const handleSendNotification = (alertData: Partial<ClinicalAlert>) => {
    const now = new Date();
    const newAlert: ClinicalAlert = {
      id: `alt-mov-${Date.now()}`,
      patientId: alertData.patientId || activePatient.id,
      timestamp: alertData.timestamp || now.toISOString(),
      timeFormatted: alertData.timeFormatted || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      level: alertData.level || 'INFO',
      title: alertData.title || 'Movement Detected',
      message: alertData.message || 'Movement detected via Camera AI.',
      source: alertData.source || 'Camera AI',
      acknowledged: false,
      actionRequired: alertData.actionRequired,
    };
    setAlerts((prev) => [newAlert, ...prev]);
  };

  const currentRoute = navStack[navStack.length - 1];

  // Route metadata
  const getRouteHeader = () => {
    switch (currentRoute.name) {
      case 'DoctorDashboard':
        return {
          title: 'Doctor Command Center',
          subtitle: 'Attending Physician • Full PHI & 9 Neuro Scales',
        };
      case 'NurseDashboard':
        return {
          title: 'Nurse Bedside Station',
          subtitle: 'Charge Nurse • eMAR Meds, Turns & Shift Vitals',
        };
      case 'PatientDashboard':
        return {
          title: 'Patient Bedside Tablet',
          subtitle: 'Room 402 • Comfort Assistance & Daily Schedule',
        };
      case 'FamilyDashboard':
        return {
          title: 'Family Care Portal',
          subtitle: 'Dignified Updates, Patient Privacy & Care Messages',
        };
      case 'AdminDashboard':
        return {
          title: 'Biomedical Admin Console',
          subtitle: 'HIPAA Audit Trail, Sensor Thresholds & Node Health',
        };
      default:
        return {
          title: 'SnapSense Telemetry',
          subtitle: 'Clinical Authentication Gate',
        };
    }
  };

  // Render current screen component directly without dynamic anonymous component wrapping
  const renderScreen = () => {
    if (!currentUser || currentRoute.name === 'Login') {
      return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }

    switch (currentRoute.name) {
      case 'DoctorDashboard':
        if (currentUser.role !== 'Doctor') {
          return (
            <div className="p-8 text-center text-rose-600 font-bold">
              Access Denied: Doctor credentials required.
            </div>
          );
        }
        return (
          <DoctorDashboard
            currentUser={currentUser}
            activePatient={activePatient}
            patients={patients}
            onSelectPatient={setActivePatient}
            timelineEvents={timelineEvents}
            alerts={alerts}
            patientMovements={patientMovements}
            onTriggerMotion={handleTriggerMotion}
            onSendNotification={handleSendNotification}
            onAddTimelineEvent={handleAddTimelineEvent}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onOpenAddNote={() => setIsAddNoteOpen(true)}
            onOpenExport={() => setIsExportOpen(true)}
            onOpenEmergency={() => setIsEmergencyOpen(true)}
          />
        );

      case 'NurseDashboard':
        if (currentUser.role !== 'Nurse') {
          return (
            <div className="p-8 text-center text-rose-600 font-bold">
              Access Denied: Nurse credentials required.
            </div>
          );
        }
        return (
          <NurseDashboard
            currentUser={currentUser}
            activePatient={activePatient}
            patients={patients}
            onSelectPatient={setActivePatient}
            timelineEvents={timelineEvents}
            alerts={alerts}
            onAddTimelineEvent={handleAddTimelineEvent}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onOpenAddNote={() => setIsAddNoteOpen(true)}
            onOpenExport={() => setIsExportOpen(true)}
            onOpenEmergency={() => setIsEmergencyOpen(true)}
          />
        );

      case 'PatientDashboard':
        if (currentUser.role !== 'Patient') {
          return (
            <div className="p-8 text-center text-rose-600 font-bold">
              Access Denied: Patient credentials required.
            </div>
          );
        }
        return (
          <PatientDashboard
            currentUser={currentUser}
            patient={activePatient}
            timelineEvents={timelineEvents}
            onOpenEmergency={() => setIsEmergencyOpen(true)}
          />
        );

      case 'FamilyDashboard':
        if (currentUser.role !== 'Family') {
          return (
            <div className="p-8 text-center text-rose-600 font-bold">
              Access Denied: Family credentials required.
            </div>
          );
        }
        return (
          <FamilyDashboard
            currentUser={currentUser}
            patient={activePatient}
            timelineEvents={timelineEvents}
            patientMovements={patientMovements}
            onAddTimelineEvent={handleAddTimelineEvent}
          />
        );

      case 'AdminDashboard':
        if (currentUser.role !== 'Admin') {
          return (
            <div className="p-8 text-center text-rose-600 font-bold">
              Access Denied: Administrator credentials required.
            </div>
          );
        }
        return (
          <AdminDashboard
            currentUser={currentUser}
            patients={patients}
          />
        );

      default:
        return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
    }
  };

  const patientEvents = timelineEvents.filter((e) => e.patientId === activePatient.id);
  const routeHeader = getRouteHeader();

  return (
    <SafeAreaView className="bg-[#f8f9ff]">
      {/* Viewport Mode Switcher (Simulator vs Wide) */}
      <div className="fixed bottom-3 right-3 z-50">
        <button
          type="button"
          onClick={() => setIsMobileSimulator(!isMobileSimulator)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-900 text-white text-xs font-bold shadow-lg backdrop-blur-md border border-slate-700 transition-all active:scale-95 cursor-pointer"
        >
          {isMobileSimulator ? (
            <>
              <Monitor className="w-3.5 h-3.5 text-cyan-300" />
              <span>Full Screen Web</span>
            </>
          ) : (
            <>
              <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
              <span>Expo Native View</span>
            </>
          )}
        </button>
      </div>

      {isMobileSimulator ? (
        /* Mobile Simulator Shell with React Native ergonomics */
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-2 sm:p-6">
          <div className="w-full max-w-[420px] h-[860px] max-h-[95vh] bg-white rounded-[44px] shadow-2xl border-[10px] border-slate-800 overflow-hidden relative flex flex-col">
            {/* Status bar */}
            <div className="h-7 bg-slate-900 w-full flex items-center justify-between px-6 text-white text-[11px] font-medium shrink-0 z-50">
              <span>9:41</span>
              <div className="w-20 h-4 bg-slate-950 rounded-full mx-auto"></div>
              <div className="flex items-center gap-1.5 text-[10px]">
                <span>5G</span>
                <span className="w-4 h-2 rounded-xs border border-white flex items-center p-0.2">
                  <span className="w-full h-full bg-white rounded-xs"></span>
                </span>
              </div>
            </div>

            {/* Native Stack container */}
            <div className="flex-1 w-full flex flex-col overflow-hidden">
              <NativeStack
                currentRouteName={currentRoute.name}
                title={routeHeader.title}
                subtitle={routeHeader.subtitle}
                currentUser={currentUser}
                onLogout={handleLogout}
                canGoBack={navStack.length > 1}
                onGoBack={popRoute}
              >
                {renderScreen()}
              </NativeStack>
            </div>
          </div>
        </div>
      ) : (
        /* Responsive Desktop / Tablet Layout */
        <NativeStack
          currentRouteName={currentRoute.name}
          title={routeHeader.title}
          subtitle={routeHeader.subtitle}
          currentUser={currentUser}
          onLogout={handleLogout}
          canGoBack={navStack.length > 1}
          onGoBack={popRoute}
        >
          {renderScreen()}
        </NativeStack>
      )}

      {/* Global Clinical Modals */}
      {currentUser && (
        <>
          <AddNoteModal
            isOpen={isAddNoteOpen}
            onClose={() => setIsAddNoteOpen(false)}
            onAddEvent={handleAddTimelineEvent}
            currentRole={currentUser.role}
            patient={activePatient}
          />

          <ExportTimelineModal
            isOpen={isExportOpen}
            onClose={() => setIsExportOpen(false)}
            patient={activePatient}
            events={patientEvents}
            currentRole={currentUser.role}
          />

          <EmergencyModal
            isOpen={isEmergencyOpen}
            onClose={() => setIsEmergencyOpen(false)}
            patient={activePatient}
            currentRole={currentUser.role}
            onConfirmEmergency={handleConfirmEmergency}
          />
        </>
      )}
    </SafeAreaView>
  );
}
