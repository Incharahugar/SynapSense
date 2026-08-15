import React, { useState } from 'react';
import { AuthUser, Patient, TimelineEvent, ClinicalAlert } from '../../types';
import { ScrollView } from '../layout/ScrollView';
import { TimelineView } from '../TimelineView';
import { ObservationDashboard } from '../ObservationDashboard';
import { AlertsView } from '../AlertsView';
import { 
  HeartPulse, 
  Pill, 
  Clock, 
  RotateCw, 
  CheckCircle2, 
  AlertTriangle, 
  Camera, 
  Plus, 
  ChevronDown, 
  Calendar,
  Activity,
  BedDouble,
  ShieldCheck
} from 'lucide-react';

interface NurseDashboardProps {
  currentUser: AuthUser;
  activePatient: Patient;
  patients: Patient[];
  onSelectPatient: (p: Patient) => void;
  timelineEvents: TimelineEvent[];
  alerts: ClinicalAlert[];
  onAddTimelineEvent: (e: TimelineEvent) => void;
  onAcknowledgeAlert: (id: string) => void;
  onOpenAddNote: () => void;
  onOpenExport: () => void;
  onOpenEmergency: () => void;
}

export const NurseDashboard: React.FC<NurseDashboardProps> = ({
  currentUser,
  activePatient,
  patients,
  onSelectPatient,
  timelineEvents,
  alerts,
  onAddTimelineEvent,
  onAcknowledgeAlert,
  onOpenAddNote,
  onOpenExport,
  onOpenEmergency,
}) => {
  const [activeTab, setActiveTab] = useState<'station' | 'timeline' | 'camera' | 'alerts'>('station');

  // Repositioning timer state
  const [lastTurnTime, setLastTurnTime] = useState('05:30 AM (Left 30°)');
  const [turnSuccess, setTurnSuccess] = useState(false);

  // Scheduled med list for the active patient
  const [scheduledMeds, setScheduledMeds] = useState([
    { id: 'med-1', name: 'Lisinopril', dose: '10mg PO', time: '10:00 AM', status: 'Given', givenBy: 'RN Sarah Jenkins' },
    { id: 'med-2', name: 'Keppra (Levetiracetam)', dose: '500mg IV Piggyback', time: '14:00 PM', status: 'Due Now' },
    { id: 'med-3', name: 'Aspirin (EC)', dose: '81mg PO', time: '18:00 PM', status: 'Upcoming' },
    { id: 'med-4', name: 'Atorvastatin', dose: '40mg PO', time: '21:00 PM', status: 'Upcoming' },
  ]);

  const patientEvents = timelineEvents.filter((e) => e.patientId === activePatient.id);
  const patientAlerts = alerts.filter((a) => a.patientId === activePatient.id);
  const unresolvedAlerts = patientAlerts.filter((a) => !a.acknowledged).length;

  const handleAdministerMed = (medId: string) => {
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setScheduledMeds((prev) =>
      prev.map((m) => {
        if (m.id === medId) {
          return { ...m, status: 'Given', givenBy: `${currentUser.name}` };
        }
        return m;
      })
    );

    const med = scheduledMeds.find((m) => m.id === medId);
    if (med) {
      const newEvt: TimelineEvent = {
        id: `evt-med-${Date.now()}`,
        patientId: activePatient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        dateFormatted: 'Oct 24, 2023',
        category: 'ROUTINE',
        title: `Medication Administered: ${med.name}`,
        description: `${med.dose} administered via eMAR verification by ${currentUser.name}.`,
        authorName: currentUser.name,
        authorRole: 'Nurse',
        severity: 'routine',
        medicationDetails: {
          drugName: med.name,
          dosage: med.dose,
          route: 'Oral / IV',
          administeredBy: currentUser.name,
          status: 'Given',
        },
      };
      onAddTimelineEvent(newEvt);
    }
  };

  const handleLogTurn = (position: string) => {
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLastTurnTime(`${timeFormatted} (${position})`);
    setTurnSuccess(true);

    const newEvt: TimelineEvent = {
      id: `evt-turn-${Date.now()}`,
      patientId: activePatient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: 'Oct 24, 2023',
      category: 'OBSERVATION',
      title: `Decubitus Repositioning: ${position}`,
      description: `Patient assisted to ${position} for sacral pressure ulcer relief. Skin intact, heels floated.`,
      authorName: currentUser.name,
      authorRole: 'Nurse',
      severity: 'observation',
    };
    onAddTimelineEvent(newEvt);

    setTimeout(() => setTurnSuccess(false), 3000);
  };

  return (
    <div className="w-full flex-1 flex flex-col bg-[#f8f9ff]">
      {/* Nurse Header Station Bar */}
      <div className="bg-white border-b border-[#c2c6d4]/60 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-800">
            <HeartPulse className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Bedside Assignment
            </span>
            <div className="relative inline-block">
              <select
                value={activePatient.id}
                onChange={(e) => {
                  const p = patients.find((pat) => pat.id === e.target.value);
                  if (p) onSelectPatient(p);
                }}
                className="font-bold text-slate-900 text-sm bg-transparent border-0 pr-6 py-0 outline-hidden cursor-pointer focus:ring-0 appearance-none"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.room} • {p.bed})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-0 top-1 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('station')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'station'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Nursing Care Hub
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'timeline'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Unified Timeline
          </button>
          <button
            onClick={() => setActiveTab('camera')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'camera'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Bedside Camera</span>
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 relative ${
              activeTab === 'alerts'
                ? 'bg-white text-emerald-800 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Alerts</span>
            {unresolvedAlerts > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-600 ml-0.5"></span>
            )}
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenAddNote}
            className="px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Chart Vitals / Note</span>
          </button>
          <button
            onClick={onOpenEmergency}
            className="px-3 py-1.5 rounded-lg bg-[#ba1a1a] hover:bg-[#93000a] text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">emergency</span>
            <span>Rapid Response</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <ScrollView
        contentContainerClassName="p-4 sm:p-6 max-w-7xl mx-auto pb-24"
        showsVerticalScrollIndicator={true}
      >
        {activeTab === 'station' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Quick Vitals & Turn Protocol */}
            <div className="lg:col-span-5 space-y-5">
              {/* Vitals Summary Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    <span>Bedside Telemetry • {activePatient.name}</span>
                  </h3>
                  <span className="text-[10px] font-mono font-bold text-slate-400">
                    Room {activePatient.room}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">BP</span>
                    <span className="text-sm font-mono font-bold text-slate-900">{activePatient.vitals.bp}</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">HR</span>
                    <span className="text-sm font-mono font-bold text-emerald-700">{activePatient.vitals.hr} bpm</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">SpO2</span>
                    <span className="text-sm font-mono font-bold text-blue-700">{activePatient.vitals.spo2}%</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">TEMP</span>
                    <span className="text-sm font-mono font-bold text-slate-900">{activePatient.vitals.temp}°F</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">RESP</span>
                    <span className="text-sm font-mono font-bold text-slate-900">{activePatient.vitals.rr}/m</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-bold block">GCS</span>
                    <span className="text-sm font-mono font-bold text-slate-900">{activePatient.vitals.gcs}/15</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                  <span className="text-slate-500 font-medium">Last Full Vitals Check:</span>
                  <span className="font-bold text-slate-800">{activePatient.vitals.lastUpdated}</span>
                </div>
              </div>

              {/* Repositioning & Decubitus Pressure Ulcer Care */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                    <RotateCw className="w-4 h-4 text-blue-600" />
                    <span>Q2H Decubitus Turn Schedule</span>
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                    Protocol Active
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-3">
                  Last Turn: <strong>{lastTurnTime}</strong>
                </p>

                {turnSuccess && (
                  <div className="mb-3 p-2 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-bold flex items-center gap-1.5 animate-in fade-in">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>Turn logged to Unified Timeline successfully!</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => handleLogTurn('Right 30° Lateral')}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-xs font-bold text-slate-800 transition-all text-center"
                  >
                    Right 30°
                  </button>
                  <button
                    onClick={() => handleLogTurn('Supine & Head Elevated 30°')}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-xs font-bold text-slate-800 transition-all text-center"
                  >
                    Supine 30°
                  </button>
                  <button
                    onClick={() => handleLogTurn('Left 30° Lateral')}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 hover:border-blue-300 border border-slate-200 text-xs font-bold text-slate-800 transition-all text-center"
                  >
                    Left 30°
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: eMAR Medication Pass */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                      <Pill className="w-4 h-4 text-emerald-600" />
                      <span>eMAR Scheduled Medications</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium">Verify 5 Rights before administration</p>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    Oct 24 Shift
                  </span>
                </div>

                <div className="space-y-2.5">
                  {scheduledMeds.map((med) => {
                    const isGiven = med.status === 'Given';
                    const isDue = med.status === 'Due Now';
                    return (
                      <div
                        key={med.id}
                        className={`p-3.5 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 transition-all ${
                          isGiven
                            ? 'bg-emerald-50/40 border-emerald-200'
                            : isDue
                            ? 'bg-amber-50/60 border-amber-300 ring-2 ring-amber-400/20'
                            : 'bg-slate-50/70 border-slate-200'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{med.name}</span>
                            <span className="text-xs font-mono font-bold text-slate-600">{med.dose}</span>
                            <span className="text-[11px] font-mono text-slate-500">[{med.time}]</span>
                          </div>
                          {isGiven && (
                            <p className="text-[11px] text-emerald-700 font-medium mt-0.5 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Given by {med.givenBy}</span>
                            </p>
                          )}
                        </div>

                        <div>
                          {isGiven ? (
                            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                              Charted
                            </span>
                          ) : (
                            <button
                              onClick={() => handleAdministerMed(med.id)}
                              className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-lg shadow-xs transition-all flex items-center gap-1"
                            >
                              <Pill className="w-3.5 h-3.5" />
                              <span>Administer & Chart</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quick Bedside Unmasked Camera Snap preview */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-2">
                    <Camera className="w-4 h-4 text-blue-600" />
                    <span>Bedside Camera • Posture Check</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab('camera')}
                    className="text-xs font-bold text-[#00478d] hover:underline"
                  >
                    Open Live Video Feed &rarr;
                  </button>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700 flex items-center justify-between">
                  <div>
                    <span className="font-bold block text-slate-900">Current AI Alignment: Supine 30°</span>
                    <span className="text-slate-500 text-[11px]">Restlessness Index: 8% (Calm resting state)</span>
                  </div>
                  <span className="px-2 py-1 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    Safe Resting Posture
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'timeline' && (
          <TimelineView
            events={patientEvents}
            currentRole={currentUser.role}
            onOpenAddNote={onOpenAddNote}
          />
        )}

        {activeTab === 'camera' && (
          <ObservationDashboard
            patient={activePatient}
            currentRole={currentUser.role}
            onAddTimelineEvent={onAddTimelineEvent}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsView
            alerts={patientAlerts}
            currentRole={currentUser.role}
            onAcknowledgeAlert={onAcknowledgeAlert}
            onOpenEmergency={onOpenEmergency}
          />
        )}
      </ScrollView>
    </div>
  );
};
