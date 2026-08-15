import React, { useState } from 'react';
import { AuthUser, Patient, TimelineEvent, ClinicalAlert, PatientMovement } from '../../types';
import { PatientSummary } from '../PatientSummary';
import { TimelineView } from '../TimelineView';
import { ObservationDashboard } from '../ObservationDashboard';
import { ModulesDashboard } from '../ModulesDashboard';
import { AlertsView } from '../AlertsView';
import { ScrollView } from '../layout/ScrollView';
import { 
  Stethoscope, 
  Activity, 
  Camera, 
  Brain, 
  Bell, 
  FileText, 
  Plus, 
  Download, 
  Flame, 
  ShieldCheck,
  ChevronDown
} from 'lucide-react';

interface DoctorDashboardProps {
  currentUser: AuthUser;
  activePatient: Patient;
  patients: Patient[];
  onSelectPatient: (p: Patient) => void;
  timelineEvents: TimelineEvent[];
  alerts: ClinicalAlert[];
  patientMovements?: PatientMovement[];
  onTriggerMotion?: (movement: Partial<PatientMovement>) => void;
  onSendNotification?: (alert: Partial<ClinicalAlert>) => void;
  onAddTimelineEvent: (e: TimelineEvent) => void;
  onAcknowledgeAlert: (id: string) => void;
  onOpenAddNote: () => void;
  onOpenExport: () => void;
  onOpenEmergency: () => void;
}

export const DoctorDashboard: React.FC<DoctorDashboardProps> = ({
  currentUser,
  activePatient,
  patients,
  onSelectPatient,
  timelineEvents,
  alerts,
  patientMovements,
  onTriggerMotion,
  onSendNotification,
  onAddTimelineEvent,
  onAcknowledgeAlert,
  onOpenAddNote,
  onOpenExport,
  onOpenEmergency,
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'camera' | 'modules' | 'alerts'>('timeline');

  const patientEvents = timelineEvents.filter((e) => e.patientId === activePatient.id);
  const patientAlerts = alerts.filter((a) => a.patientId === activePatient.id);
  const unresolvedAlerts = patientAlerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="w-full flex-1 flex flex-col bg-[#f8f9ff]">
      {/* Doctor Action Ribbon & Patient Switcher */}
      <div className="bg-white border-b border-[#c2c6d4]/60 px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-blue-100 text-blue-900">
            <Stethoscope className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
              Active Patient Record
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
                    {p.name} ({p.room} • {p.diagnosis.slice(0, 24)}...)
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-0 top-1 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Doctor Sub-Navigation Tabs */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'timeline'
                ? 'bg-white text-[#00478d] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Timeline & Vitals
          </button>
          <button
            onClick={() => setActiveTab('camera')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'camera'
                ? 'bg-white text-[#00478d] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Camera & Telemetry</span>
          </button>
          <button
            onClick={() => setActiveTab('modules')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
              activeTab === 'modules'
                ? 'bg-white text-[#00478d] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>9 Neuro Modules</span>
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 relative ${
              activeTab === 'alerts'
                ? 'bg-white text-[#00478d] shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Alerts</span>
            {unresolvedAlerts > 0 && (
              <span className="w-2 h-2 rounded-full bg-rose-600 ml-0.5"></span>
            )}
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenAddNote}
            className="px-3 py-1.5 rounded-lg bg-[#00478d] hover:bg-[#005eb8] text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Clinical Note</span>
          </button>
          <button
            onClick={onOpenEmergency}
            className="px-3 py-1.5 rounded-lg bg-[#ba1a1a] hover:bg-[#93000a] text-white text-xs font-bold flex items-center gap-1 shadow-2xs transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">emergency</span>
            <span>Code Blue</span>
          </button>
        </div>
      </div>

      {/* Main Scrollable View */}
      <ScrollView
        contentContainerClassName="p-4 sm:p-6 max-w-7xl mx-auto pb-24"
        showsVerticalScrollIndicator={true}
      >
        {activeTab === 'timeline' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-4">
              <PatientSummary
                patient={activePatient}
                currentRole={currentUser.role}
                onOpenAddNote={onOpenAddNote}
                onOpenExport={onOpenExport}
                onOpenObservation={() => setActiveTab('camera')}
              />
            </div>
            <div className="md:col-span-8">
              <TimelineView
                events={patientEvents}
                currentRole={currentUser.role}
                onOpenAddNote={onOpenAddNote}
              />
            </div>
          </div>
        )}

        {activeTab === 'camera' && (
          <ObservationDashboard
            patient={activePatient}
            currentRole={currentUser.role}
            onAddTimelineEvent={onAddTimelineEvent}
          />
        )}

        {activeTab === 'modules' && (
          <ModulesDashboard
            patient={activePatient}
            currentRole={currentUser.role}
            patientMovements={patientMovements}
            onTriggerMotion={onTriggerMotion}
            onAddTimelineEvent={onAddTimelineEvent}
            onSendNotification={onSendNotification}
          />
        )}

        {activeTab === 'alerts' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            <div className="md:col-span-4">
              <PatientSummary
                patient={activePatient}
                currentRole={currentUser.role}
                onOpenAddNote={onOpenAddNote}
                onOpenExport={onOpenExport}
                onOpenObservation={() => setActiveTab('camera')}
              />
            </div>
            <div className="md:col-span-8">
              <AlertsView
                alerts={patientAlerts}
                currentRole={currentUser.role}
                onAcknowledgeAlert={onAcknowledgeAlert}
                onOpenEmergency={onOpenEmergency}
              />
            </div>
          </div>
        )}
      </ScrollView>
    </div>
  );
};
