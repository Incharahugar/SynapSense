import React, { useState } from 'react';
import { UserRole, AuthUser } from '../../types';
import { MOCK_USERS } from '../../data/mockData';
import { authApi } from '../../api/client';
import { SafeAreaView } from '../layout/SafeAreaView';
import { ScrollView } from '../layout/ScrollView';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  Stethoscope, 
  HeartHandshake, 
  UserCheck, 
  ShieldAlert, 
  ArrowRight,
  HeartPulse,
  CheckCircle2,
  Shield,
  Circle
} from 'lucide-react';

interface LoginScreenProps {
  onLoginSuccess: (user: AuthUser) => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>('Doctor');
  const [username, setUsername] = useState(MOCK_USERS['Doctor'].username);
  const [password, setPassword] = useState(MOCK_USERS['Doctor'].defaultPassword);
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // 5 Top Clickable Role Cards
  const roleOptions: { 
    role: UserRole; 
    title: string; 
    roleName: string;
    subtitle: string; 
    icon: React.ComponentType<{ className?: string }>; 
    activeBorderColor: string;
    activeBgColor: string;
    badgeBg: string;
    badgeText: string;
    iconColor: string;
    destinationDashboard: string;
  }[] = [
    {
      role: 'Doctor',
      title: 'Doctor',
      roleName: 'Attending Neurologist',
      subtitle: 'Full PHI access, 9 neuro assessment scales, camera optical flow & clinical orders',
      icon: Stethoscope,
      activeBorderColor: 'border-blue-600 ring-2 ring-blue-600/30',
      activeBgColor: 'bg-blue-50/90',
      badgeBg: 'bg-blue-100',
      badgeText: 'text-blue-800',
      iconColor: 'text-blue-700 bg-blue-100',
      destinationDashboard: 'Doctor Command Center',
    },
    {
      role: 'Nurse',
      title: 'Nurse',
      roleName: 'Bedside Care & eMAR',
      subtitle: 'eMAR medication administration, shift vitals logging, turn schedule & alert triage',
      icon: HeartPulse,
      activeBorderColor: 'border-emerald-600 ring-2 ring-emerald-600/30',
      activeBgColor: 'bg-emerald-50/90',
      badgeBg: 'bg-emerald-100',
      badgeText: 'text-emerald-800',
      iconColor: 'text-emerald-700 bg-emerald-100',
      destinationDashboard: 'Nurse Bedside Station',
    },
    {
      role: 'Patient',
      title: 'Patient',
      roleName: 'Bedside Tablet',
      subtitle: 'Daily routine schedule, comfort assistance calls, vitals summary & privacy shield',
      icon: UserCheck,
      activeBorderColor: 'border-purple-600 ring-2 ring-purple-600/30',
      activeBgColor: 'bg-purple-50/90',
      badgeBg: 'bg-purple-100',
      badgeText: 'text-purple-800',
      iconColor: 'text-purple-700 bg-purple-100',
      destinationDashboard: 'Patient Bedside Tablet',
    },
    {
      role: 'Family',
      title: 'Family',
      roleName: 'Family Care Portal',
      subtitle: 'Reassuring clinical status, dignity-blurred snapshots & secure care notes',
      icon: HeartHandshake,
      activeBorderColor: 'border-amber-600 ring-2 ring-amber-600/30',
      activeBgColor: 'bg-amber-50/90',
      badgeBg: 'bg-amber-100',
      badgeText: 'text-amber-800',
      iconColor: 'text-amber-700 bg-amber-100',
      destinationDashboard: 'Family Care Portal',
    },
    {
      role: 'Admin',
      title: 'System & Security',
      roleName: 'HIPAA & Biomedical Admin',
      subtitle: 'Immutable audit logs, sensor threshold calibrations & camera privacy guards',
      icon: ShieldAlert,
      activeBorderColor: 'border-rose-600 ring-2 ring-rose-600/30',
      activeBgColor: 'bg-rose-50/90',
      badgeBg: 'bg-rose-100',
      badgeText: 'text-rose-800',
      iconColor: 'text-rose-700 bg-rose-100',
      destinationDashboard: 'Biomedical Admin Console',
    },
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    const mock = MOCK_USERS[role];
    setUsername(mock.username);
    setPassword(mock.defaultPassword);
    setErrorMessage(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      // Call backend API /api/auth/login with Strict Role Isolation
      const result = await authApi.login({
        username: username.trim(),
        password: password,
        selectedRole: selectedRole,
      });

      setIsLoading(false);
      onLoginSuccess(result.user);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Login failed. Please check credentials.');
    }
  };

  const activeOption = roleOptions.find((r) => r.role === selectedRole) || roleOptions[0];

  return (
    <SafeAreaView className="bg-[#f8f9ff]">
      <ScrollView
        contentContainerClassName="items-center justify-center p-4 sm:p-6 md:p-10"
        showsVerticalScrollIndicator={false}
      >
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
          {/* Logo & Brand Header */}
          <div className="flex flex-col items-center text-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-[#00478d] text-white flex items-center justify-center shadow-lg shadow-blue-900/20 mb-3">
              <span className="material-symbols-outlined text-[32px] text-cyan-300">
                vital_signs
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0b1c30] tracking-tight">
              SnapSense Neuro Telemetry
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1 max-w-md">
              Continuous Bedside Optical Flow & Strict Role-Isolated Clinical Neuromonitoring
            </p>
          </div>

          {/* Main Authentication Container */}
          <div className="w-full bg-white rounded-3xl border border-[#c2c6d4]/80 p-5 sm:p-8 shadow-sm">
            {/* Step 1: Clickable Top 5 Role Cards */}
            <div className="mb-6">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#00478d]" />
                  <span>Select Access Role (5 Clinical Tiers)</span>
                </label>
                <span className="text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Strict Role Isolation
                </span>
              </div>

              {/* 5 Clickable Role Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {roleOptions.map((opt) => {
                  const isSelected = selectedRole === opt.role;
                  const Icon = opt.icon;
                  return (
                    <button
                      type="button"
                      key={opt.role}
                      onClick={() => handleRoleSelect(opt.role)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-3.5 cursor-pointer relative ${
                        isSelected
                          ? `${opt.activeBgColor} ${opt.activeBorderColor} shadow-sm`
                          : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                      }`}
                    >
                      {/* Icon Avatar */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${opt.iconColor} shadow-2xs`}>
                        <Icon className="w-5 h-5" />
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0 pr-6">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {opt.title}
                          </span>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-md ${opt.badgeBg} ${opt.badgeText}`}>
                            {opt.roleName}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 line-clamp-2 mt-1 leading-snug">
                          {opt.subtitle}
                        </p>
                      </div>

                      {/* Selection Radio / Checkmark Indicator */}
                      <div className="absolute top-3.5 right-3.5">
                        {isSelected ? (
                          <div className="w-5 h-5 rounded-full bg-[#00478d] text-white flex items-center justify-center shadow-xs">
                            <CheckCircle2 className="w-4 h-4" />
                          </div>
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center bg-white">
                            <Circle className="w-2.5 h-2.5 text-transparent" />
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Role Confirmation Banner */}
              <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">Selected Active Role:</span>
                  <span className={`font-bold px-2 py-0.5 rounded-md ${activeOption.badgeBg} ${activeOption.badgeText}`}>
                    {activeOption.title} ({activeOption.roleName})
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 hidden sm:block">
                  Target: <strong className="text-slate-800">{activeOption.destinationDashboard}</strong>
                </div>
              </div>
            </div>

            {/* Step 2: Credentials Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>Username / Hospital ID</span>
                  <span className="text-[10px] text-[#00478d] font-semibold">
                    Auto-configured for {activeOption.title}
                  </span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder={`e.g. ${MOCK_USERS[selectedRole].username}`}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 outline-hidden focus:border-[#00478d] focus:bg-white transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                  <span>Password</span>
                  <span className="text-[10px] text-slate-400">Encrypted AES-256</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-900 outline-hidden focus:border-[#00478d] focus:bg-white transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-center gap-2 animate-in fade-in">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Strict Role Isolation Security Policy */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-[#00478d] shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Strict Role Isolation Active:</strong> Pressing <strong>ENTER DASHBOARD</strong> will direct you exclusively to the <strong>{activeOption.destinationDashboard}</strong>. To switch roles, you must explicitly log out from the header.
                </p>
              </div>

              {/* Action Button: ENTER DASHBOARD */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-[#00478d] hover:bg-[#005eb8] active:scale-[0.99] text-white font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50 mt-2"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>ENTER DASHBOARD</span>
                    <ArrowRight className="w-4 h-4 text-cyan-300" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Footer Compliance */}
          <p className="text-[11px] text-slate-400 mt-4 text-center">
            SnapSense Telemetry v2.4 • HIPAA Security & Strict Role Isolation Enforced
          </p>
        </div>
      </ScrollView>
    </SafeAreaView>
  );
};

