import React, { useState } from 'react';
import { UserRole, Patient } from '../types';
import { ROLE_PERMISSIONS } from '../data/mockData';
import { 
  Activity, 
  Clock, 
  Bell, 
  User, 
  Camera, 
  Brain, 
  ShieldAlert, 
  Layers, 
  Smartphone, 
  Monitor, 
  ChevronDown,
  Lock,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface HeaderProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  currentRole: UserRole;
  onChangeRole: (role: UserRole) => void;
  activePatient: Patient;
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
  onOpenEmergency: () => void;
  alertCount: number;
  isMobileSimulator: boolean;
  onToggleMobileSimulator: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  currentRole,
  onChangeRole,
  activePatient,
  patients,
  onSelectPatient,
  onOpenEmergency,
  alertCount,
  isMobileSimulator,
  onToggleMobileSimulator,
}) => {
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [patientDropdownOpen, setPatientDropdownOpen] = useState(false);

  const roles: UserRole[] = ['Doctor', 'Nurse', 'Family', 'Patient', 'Admin'];

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case 'Doctor':
        return 'bg-blue-100 text-[#00478d] border-blue-300';
      case 'Nurse':
        return 'bg-emerald-100 text-[#13735d] border-emerald-300';
      case 'Family':
        return 'bg-amber-100 text-amber-900 border-amber-300';
      case 'Patient':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      case 'Admin':
        return 'bg-rose-100 text-rose-900 border-rose-300';
    }
  };

  return (
    <>
      {/* Top Banner / Role & Environment Bar */}
      <div className="bg-[#002855] text-white text-xs px-4 py-1.5 flex flex-wrap justify-between items-center border-b border-[#003875] z-50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-medium tracking-wide">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>SnapSense Neuro-Telemetry v2.4</span>
          </div>
          <span className="text-white/40 hidden sm:inline">|</span>
          <div className="relative">
            <button
              onClick={() => setPatientDropdownOpen(!patientDropdownOpen)}
              className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 transition-colors text-white font-medium"
            >
              <span className="text-white/70">Patient:</span>
              <span className="text-white font-semibold">{activePatient.name}</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/30 text-emerald-200">{activePatient.room}</span>
              <ChevronDown className="w-3 h-3 text-white/70" />
            </button>

            {patientDropdownOpen && (
              <div 
                className="absolute top-full left-0 mt-1 w-64 bg-white text-slate-800 rounded-lg shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in zoom-in-95"
                onMouseLeave={() => setPatientDropdownOpen(false)}
              >
                <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Select Monitored Patient
                </div>
                {patients.map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      onSelectPatient(p);
                      setPatientDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-blue-50 transition-colors ${
                      p.id === activePatient.id ? 'bg-blue-50/80 font-bold text-[#00478d]' : ''
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-900">{p.name}</div>
                      <div className="text-[11px] text-slate-500">{p.room} • {p.mrn}</div>
                    </div>
                    {p.id === activePatient.id && <CheckCircle2 className="w-4 h-4 text-[#00478d]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Role Switcher in Top Bar */}
        <div className="flex items-center gap-2 mt-1 sm:mt-0">
          <div className="relative">
            <button
              onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
              className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getRoleBadgeStyle(currentRole)} shadow-sm hover:brightness-105 transition-all`}
            >
              <span className="text-[10px] uppercase tracking-wider font-extrabold">Role:</span>
              <span>{currentRole}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {roleDropdownOpen && (
              <div 
                className="absolute right-0 top-full mt-1 w-56 bg-white text-slate-800 rounded-lg shadow-2xl border border-slate-200 py-1 z-50 animate-in fade-in"
                onMouseLeave={() => setRoleDropdownOpen(false)}
              >
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  Switch Active Role Access
                </div>
                {roles.map(r => (
                  <button
                    key={r}
                    onClick={() => {
                      onChangeRole(r);
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      currentRole === r ? 'bg-blue-50 font-bold text-[#00478d]' : ''
                    }`}
                  >
                    <div>
                      <div className="font-semibold flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${
                          r === 'Doctor' ? 'bg-blue-600' :
                          r === 'Nurse' ? 'bg-emerald-600' :
                          r === 'Family' ? 'bg-amber-600' :
                          r === 'Patient' ? 'bg-purple-600' : 'bg-rose-600'
                        }`}></span>
                        {r}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        {r === 'Doctor' && 'Full Clinical Orders & Diagnosis'}
                        {r === 'Nurse' && 'Meds, Vitals & Bedside Ops'}
                        {r === 'Family' && 'Privacy-Masked Care Updates'}
                        {r === 'Patient' && 'Personal Comfort & Timeline'}
                        {r === 'Admin' && 'System Config & Audit Log'}
                      </div>
                    </div>
                    {currentRole === r && <CheckCircle2 className="w-4 h-4 text-[#00478d]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Expo simulator toggle */}
          <button
            onClick={onToggleMobileSimulator}
            title={isMobileSimulator ? "Switch to Wide Desktop Layout" : "Switch to Expo Mobile Frame Layout"}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/90 text-xs font-medium transition-colors ml-2"
          >
            {isMobileSimulator ? (
              <>
                <Monitor className="w-3.5 h-3.5 text-blue-300" />
                <span className="hidden md:inline">Desktop View</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-emerald-300" />
                <span className="hidden md:inline">Expo App View</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Desktop Header */}
      <header className="bg-white border-b border-[#c2c6d4]/60 sticky top-0 z-40 shadow-xs hidden md:block">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex justify-between items-center">
          {/* Logo & Patient Avatar */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => onSelectTab('timeline')}>
            <img
              className="w-10 h-10 rounded-full object-cover border-2 border-[#00478d]/20 shadow-xs"
              src={activePatient.avatarUrl}
              alt={activePatient.name}
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-bold tracking-tight text-[#00478d] font-sans">SnapSense</span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-50 text-[#00478d] border border-blue-200">
                  NeuroCare
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">Unified Neuro Observation</p>
            </div>
          </div>

          {/* Nav Tabs */}
          <nav className="flex items-center gap-1 h-full">
            <button
              onClick={() => onSelectTab('dashboard')}
              className={`h-full flex items-center gap-1.5 px-4 text-sm font-semibold transition-colors border-b-2 ${
                currentTab === 'dashboard'
                  ? 'border-[#00478d] text-[#00478d] bg-blue-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span>Overview</span>
            </button>

            <button
              onClick={() => onSelectTab('timeline')}
              className={`h-full flex items-center gap-1.5 px-4 text-sm font-semibold transition-colors border-b-2 ${
                currentTab === 'timeline'
                  ? 'border-[#00478d] text-[#00478d] bg-blue-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>Timeline</span>
            </button>

            <button
              onClick={() => onSelectTab('camera')}
              className={`h-full flex items-center gap-1.5 px-4 text-sm font-semibold transition-colors border-b-2 ${
                currentTab === 'camera'
                  ? 'border-[#00478d] text-[#00478d] bg-blue-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Camera className="w-4 h-4" />
              <span>Observation</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </button>

            <button
              onClick={() => onSelectTab('modules')}
              className={`h-full flex items-center gap-1.5 px-4 text-sm font-semibold transition-colors border-b-2 ${
                currentTab === 'modules'
                  ? 'border-[#00478d] text-[#00478d] bg-blue-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Brain className="w-4 h-4" />
              <span>9 Neuro Modules</span>
            </button>

            <button
              onClick={() => onSelectTab('alerts')}
              className={`h-full flex items-center gap-1.5 px-4 text-sm font-semibold transition-colors border-b-2 relative ${
                currentTab === 'alerts'
                  ? 'border-[#00478d] text-[#00478d] bg-blue-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Alerts</span>
              {alertCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 text-[11px] font-bold bg-[#ba1a1a] text-white rounded-full">
                  {alertCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onSelectTab('role_access')}
              className={`h-full flex items-center gap-1.5 px-4 text-sm font-semibold transition-colors border-b-2 ${
                currentTab === 'role_access'
                  ? 'border-[#00478d] text-[#00478d] bg-blue-50/50'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Roles & Security</span>
            </button>
          </nav>

          {/* Emergency Code Blue Button */}
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenEmergency}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#ba1a1a] text-white font-bold text-xs uppercase tracking-wider hover:bg-[#93000a] active:scale-95 transition-all shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">emergency</span>
              <span>Code Blue / Response</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Top App Bar */}
      <header className="bg-white border-b border-[#c2c6d4]/60 px-4 h-14 flex justify-between items-center sticky top-0 z-40 md:hidden shadow-xs">
        <div className="flex items-center gap-2.5" onClick={() => onSelectTab('timeline')}>
          <img
            className="w-8 h-8 rounded-full object-cover border border-[#c2c6d4]"
            src={activePatient.avatarUrl}
            alt={activePatient.name}
          />
          <h1 className="text-lg font-bold text-[#00478d] tracking-tight">SnapSense</h1>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${getRoleBadgeStyle(currentRole)}`}>
            {currentRole}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectTab('alerts')}
            className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100"
          >
            <Bell className="w-5 h-5" />
            {alertCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#ba1a1a] rounded-full"></span>
            )}
          </button>
          <button
            onClick={onOpenEmergency}
            className="p-2 rounded-full bg-[#ffdad6] text-[#93000a] active:scale-95 transition-transform"
            title="Emergency Alert"
          >
            <span className="material-symbols-outlined text-[20px]">emergency</span>
          </button>
        </div>
      </header>
    </>
  );
};
