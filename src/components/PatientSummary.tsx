import React from 'react';
import { Patient, UserRole } from '../types';
import { ROLE_PERMISSIONS } from '../data/mockData';
import { 
  FilePlus2, 
  Printer, 
  Camera, 
  ShieldCheck, 
  Heart, 
  Thermometer, 
  Wind, 
  Activity,
  AlertCircle,
  Stethoscope,
  Info
} from 'lucide-react';

interface PatientSummaryProps {
  patient: Patient;
  currentRole: UserRole;
  onOpenAddNote: () => void;
  onOpenExport: () => void;
  onOpenObservation: () => void;
}

export const PatientSummary: React.FC<PatientSummaryProps> = ({
  patient,
  currentRole,
  onOpenAddNote,
  onOpenExport,
  onOpenObservation,
}) => {
  const permissions = ROLE_PERMISSIONS[currentRole];

  return (
    <aside className="w-full flex flex-col gap-4">
      {/* Primary Patient Card matching original design */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-4 shadow-xs">
        <div className="flex items-center gap-4 mb-4">
          <img
            className="w-16 h-16 rounded-full object-cover border-2 border-[#c2c6d4]"
            src={patient.avatarUrl}
            alt={patient.name}
          />
          <div>
            <h2 className="text-xl font-bold text-[#0b1c30] tracking-tight">{patient.name}</h2>
            <p className="text-sm text-[#424752] font-medium">DOB: {patient.dob} ({patient.age}y)</p>
            <p className="text-sm text-[#424752] font-medium">MRN: {patient.mrn}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {/* Status block with exact style from design */}
          <div className="bg-[#eff4ff] p-3 rounded-lg border border-[#c2c6d4]/60">
            <p className="text-[11px] font-bold text-[#424752] uppercase tracking-wider mb-1">Status</p>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E7F3F0] text-[#13735D] text-xs font-bold border border-[#BDE3D8]">
              <span className="material-symbols-outlined text-[16px]">check_circle</span>
              {patient.status}
            </span>
          </div>

          {/* Room block */}
          <div className="bg-[#eff4ff] p-3 rounded-lg border border-[#c2c6d4]/60">
            <p className="text-[11px] font-bold text-[#424752] uppercase tracking-wider mb-1">Room</p>
            <p className="text-sm font-bold text-[#0b1c30]">{patient.room}</p>
            <p className="text-[10px] text-slate-500">{patient.bed}</p>
          </div>
        </div>

        {/* Diagnosis & Care Team */}
        <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
          <div>
            <span className="font-semibold text-slate-800">Dx: </span>
            <span>{patient.diagnosis}</span>
          </div>
          <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
            <span>Attending: <strong className="text-slate-700">{patient.attendingPhysician.split(',')[0]}</strong></span>
            <span>Code: <strong className="text-slate-700">{patient.codeStatus}</strong></span>
          </div>
        </div>
      </div>

      {/* Real-time Vital signs quick grid */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-4 shadow-xs">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-[#00478d]" />
            <span>Current Vitals</span>
          </h3>
          <span className="text-[10px] text-slate-400 font-medium">Updated {patient.vitals.lastUpdated}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="bg-[#eff4ff]/60 p-2 rounded border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">BP</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{patient.vitals.bp}</span>
          </div>
          <div className="bg-[#eff4ff]/60 p-2 rounded border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">HR</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{patient.vitals.hr} <span className="text-[10px] font-normal">bpm</span></span>
          </div>
          <div className="bg-[#eff4ff]/60 p-2 rounded border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">SpO2</span>
            <span className="text-sm font-bold text-[#13735D] font-mono">{patient.vitals.spo2}%</span>
          </div>
          <div className="bg-[#eff4ff]/60 p-2 rounded border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">Temp</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{patient.vitals.temp}°F</span>
          </div>
          <div className="bg-[#eff4ff]/60 p-2 rounded border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">RR</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{patient.vitals.rr} /m</span>
          </div>
          <div className="bg-[#eff4ff]/60 p-2 rounded border border-slate-200">
            <span className="text-[10px] font-bold text-slate-500 uppercase block">GCS</span>
            <span className="text-sm font-bold text-slate-900 font-mono">{patient.vitals.gcs} /15</span>
          </div>
        </div>
      </div>

      {/* Quick Actions (Desktop & Mobile accessible) */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-4 shadow-xs">
        <h3 className="text-sm font-bold mb-3 text-[#0b1c30]">Quick Actions</h3>
        <div className="flex flex-col gap-2.5">
          <button
            onClick={onOpenAddNote}
            className="w-full bg-[#00478d] text-white text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-[#005eb8] active:scale-[0.98] transition-all shadow-xs"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            <span>{currentRole === 'Family' ? 'Add Care Message' : 'Add Note / Log Event'}</span>
          </button>

          <button
            onClick={onOpenExport}
            className="w-full bg-white text-[#00478d] border border-[#00478d] text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-[#eff4ff] active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">print</span>
            <span>Export Timeline</span>
          </button>

          <button
            onClick={onOpenObservation}
            className="w-full bg-[#eff4ff] text-[#00478d] border border-[#c2c6d4]/70 text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 hover:bg-[#dce9ff] active:scale-[0.98] transition-all"
          >
            <Camera className="w-4 h-4 text-[#00478d]" />
            <span>Open Live Camera Feed</span>
          </button>
        </div>
      </div>

      {/* Role permission info banner */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#00478d] shrink-0 mt-0.5" />
        <div>
          <div className="font-bold text-slate-800">Viewing as {currentRole}</div>
          <p className="text-[11px] text-slate-500 leading-relaxed mt-0.5">
            {currentRole === 'Doctor' && 'Authorized for clinical orders, diagnostic notes, and full unmasked observation.'}
            {currentRole === 'Nurse' && 'Authorized for vital entry, medication charting, and direct alert triage.'}
            {currentRole === 'Family' && 'Privacy-protected view with obscured raw visual feeds and simplified medical terminology.'}
            {currentRole === 'Patient' && 'Patient engagement portal for personal comfort requests and timeline awareness.'}
            {currentRole === 'Admin' && 'System configuration, sensor threshold overrides, and complete audit logging.'}
          </p>
        </div>
      </div>
    </aside>
  );
};
