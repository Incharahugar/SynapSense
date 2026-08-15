import React from 'react';
import { UserRole } from '../types';
import { ROLE_PERMISSIONS } from '../data/mockData';
import { 
  ShieldCheck, 
  UserCheck, 
  Lock, 
  Check, 
  X, 
  Eye, 
  FileText, 
  Pill, 
  Sliders, 
  AlertTriangle, 
  Users,
  Shield,
  Key
} from 'lucide-react';

interface RoleAccessPanelProps {
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
}

export const RoleAccessPanel: React.FC<RoleAccessPanelProps> = ({
  currentRole,
  onChangeRole,
}) => {
  const roles: UserRole[] = ['Doctor', 'Nurse', 'Family', 'Patient', 'Admin'];

  const permissionLabels: { key: keyof typeof ROLE_PERMISSIONS['Doctor']; label: string; desc: string }[] = [
    { key: 'canViewAllPHI', label: 'Full PHI & Clinical History', desc: 'Access unredacted patient diagnoses, lab panels, and physician orders' },
    { key: 'canViewObservationStream', label: 'Live Video Observation', desc: 'Real-time high-definition camera stream with optical flow telemetry' },
    { key: 'canUnmaskRawSnaps', label: 'Unmask Bedside Snapshots', desc: 'Ability to disable privacy blur masks on automatic camera snapshots' },
    { key: 'canAdministerMeds', label: 'Administer Medications', desc: 'Chart eMAR drug doses, IV flushes, and scheduled oral medications' },
    { key: 'canAddClinicalNotes', label: 'Author Clinical Notes', desc: 'Write SOAP progress notes, assessments, and interdisciplinary evaluations' },
    { key: 'canEditModuleScales', label: 'Update Neuro Scales (CRS-R, NIHSS)', desc: 'Conduct standardized neurological examinations and commit scores' },
    { key: 'canAdjustSensors', label: 'Modify Sensor Thresholds', desc: 'Configure bed telemetry, pulse alarm limits, and camera PTZ angles' },
    { key: 'canTriggerEmergency', label: 'Trigger Emergency Code Blue', desc: 'Direct broadcast to hospital rapid response and resuscitation teams' },
    { key: 'canManageUsers', label: 'Manage Roles & Security Audit', desc: 'Provision user credentials, assign family access codes, and inspect HIPAA logs' },
    { key: 'canExportReport', label: 'Export Clinical Summary (PDF/CSV)', desc: 'Generate signed timeline reports for EHR and medical records' },
  ];

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight">Role-Based Access & Privacy Controls</h2>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
            HIPAA Compliant
          </span>
        </div>
        <p className="text-xs text-slate-500 font-medium">Granular permission matrix across Doctor, Nurse, Family, Patient, and Admin tiers</p>
      </div>

      {/* Role Selection Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {roles.map(r => {
          const isCurrent = r === currentRole;
          return (
            <div
              key={r}
              onClick={() => onChangeRole(r)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                isCurrent
                  ? 'bg-blue-50/70 border-[#00478d] ring-2 ring-[#00478d]/20 shadow-sm'
                  : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <div className="flex justify-between items-start mb-2">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                  r === 'Doctor' ? 'bg-blue-600 text-white' :
                  r === 'Nurse' ? 'bg-emerald-600 text-white' :
                  r === 'Family' ? 'bg-amber-600 text-white' :
                  r === 'Patient' ? 'bg-purple-600 text-white' : 'bg-rose-600 text-white'
                }`}>
                  {r[0]}
                </div>
                {isCurrent && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-[#00478d] text-white px-2 py-0.5 rounded-full">
                    ACTIVE
                  </span>
                )}
              </div>
              <h3 className="font-bold text-slate-900 text-sm">{r}</h3>
              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                {r === 'Doctor' && 'Attending Physician & Neuro Specialists'}
                {r === 'Nurse' && 'Staff RNs, Nurse Practitioners & Bedside Care'}
                {r === 'Family' && 'Designated Family with Privacy Obfuscation'}
                {r === 'Patient' && 'Patient Bedside Tablet & Comfort Requests'}
                {r === 'Admin' && 'System Administrators & Telemetry Engineers'}
              </p>
            </div>
          );
        })}
      </div>

      {/* Granular Permission Matrix Table */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-2xl p-5 shadow-xs overflow-hidden">
        <h3 className="text-base font-bold text-[#0b1c30] mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-[#00478d]" />
          Granular Permission Matrix
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50/50">
                <th className="py-3 px-4">Capability & Privilege</th>
                {roles.map(r => (
                  <th key={r} className={`py-3 px-3 text-center ${r === currentRole ? 'text-[#00478d] font-extrabold bg-blue-50/50' : ''}`}>
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {permissionLabels.map((perm) => (
                <tr key={perm.key} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-800">{perm.label}</div>
                    <div className="text-[11px] text-slate-400">{perm.desc}</div>
                  </td>
                  {roles.map(r => {
                    const hasPerm = ROLE_PERMISSIONS[r][perm.key];
                    const isColCurrent = r === currentRole;
                    return (
                      <td key={r} className={`py-3 px-3 text-center ${isColCurrent ? 'bg-blue-50/30' : ''}`}>
                        {hasPerm ? (
                          <div className="w-5 h-5 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
                            <X className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* HIPAA Privacy Notice */}
      <div className="bg-[#eff4ff] border border-blue-200 rounded-xl p-4 text-xs text-slate-700 flex items-start gap-3">
        <Key className="w-5 h-5 text-[#00478d] shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-[#00478d] mb-0.5">Automated Dignity & Privacy Protection</h4>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            SnapSense enforces automated visual privacy. When logged in under the <strong>Family</strong> or <strong>Patient</strong> roles, raw overhead camera snapshots are automatically masked with gaussian blur to maintain personal dignity, while key numerical telemetry (restlessness score, sleep state) remains transparent.
          </p>
        </div>
      </div>
    </div>
  );
};
