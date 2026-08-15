import React from 'react';
import { AuthUser } from '../../types';
import { ChevronLeft, LogOut, Shield, HeartPulse } from 'lucide-react';

interface NativeStackProps {
  currentRouteName: string;
  title: string;
  subtitle?: string;
  currentUser: AuthUser | null;
  onLogout: () => void;
  canGoBack: boolean;
  onGoBack: () => void;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}

export const NativeStack: React.FC<NativeStackProps> = ({
  currentRouteName,
  title,
  subtitle,
  currentUser,
  onLogout,
  canGoBack,
  onGoBack,
  headerRight,
  children,
}) => {
  return (
    <div className="w-full flex-1 flex flex-col min-h-screen bg-[#f8f9ff]">
      {/* Native Stack Navigation Header (when logged in) */}
      {currentUser && (
        <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#c2c6d4]/60 px-4 sm:px-6 py-3 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            {canGoBack && (
              <button
                type="button"
                onClick={onGoBack}
                aria-label="Go back"
                className="p-2 -ml-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors flex items-center justify-center active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#00478d] flex items-center justify-center text-white font-bold text-xs shadow-xs">
                <HeartPulse className="w-4 h-4 text-cyan-300" />
              </div>
              <div>
                <h1 className="text-sm sm:text-base font-bold text-[#0b1c30] tracking-tight leading-none flex items-center gap-1.5">
                  <span>{title || 'SnapSense'}</span>
                </h1>
                {subtitle && (
                  <p className="text-[11px] text-slate-500 font-medium leading-none mt-1">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Header Right Custom Slot */}
            {headerRight}

            {/* Current Authenticated User Pill */}
            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-slate-200">
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.name}
                className="w-7 h-7 rounded-full object-cover border border-slate-300"
              />
              <div className="text-left">
                <div className="text-xs font-bold text-slate-900 leading-tight">
                  {currentUser.name}
                </div>
                <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
                  {currentUser.role}
                </div>
              </div>
            </div>

            {/* Role Badge */}
            <span
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-tight uppercase flex items-center gap-1 ${
                currentUser.role === 'Doctor'
                  ? 'bg-blue-100 text-blue-900 border border-blue-200'
                  : currentUser.role === 'Nurse'
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                  : currentUser.role === 'Family'
                  ? 'bg-amber-100 text-amber-900 border border-amber-200'
                  : currentUser.role === 'Patient'
                  ? 'bg-purple-100 text-purple-900 border border-purple-200'
                  : 'bg-rose-100 text-rose-900 border border-rose-200'
              }`}
            >
              <Shield className="w-3 h-3" />
              <span>{currentUser.role}</span>
            </span>

            {/* Logout Action Button */}
            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-xs font-bold transition-all border border-slate-200 active:scale-95 cursor-pointer"
              title="Logout session"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Log Out</span>
            </button>
          </div>
        </header>
      )}

      {/* Screen Transitions */}
      <main key={currentRouteName} className="flex-1 w-full flex flex-col relative overflow-hidden transition-opacity duration-200">
        {children}
      </main>
    </div>
  );
};
