import React from 'react';
import { LayoutDashboard, Clock, Camera, Brain, Bell, User } from 'lucide-react';

interface BottomNavBarProps {
  currentTab: string;
  onSelectTab: (tab: string) => void;
  alertCount: number;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onSelectTab,
  alertCount,
}) => {
  return (
    <nav className="bg-white border-t border-[#c2c6d4]/70 flex justify-around items-center h-16 px-2 fixed bottom-0 w-full z-50 md:hidden shadow-lg">
      {/* Dashboard */}
      <button
        onClick={() => onSelectTab('dashboard')}
        className={`flex flex-col items-center justify-center transition-all duration-150 flex-1 py-1 ${
          currentTab === 'dashboard'
            ? 'text-[#00478d] font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <span className="material-symbols-outlined text-[22px] mb-0.5" style={{ fontVariationSettings: currentTab === 'dashboard' ? "'FILL' 1" : "'FILL' 0" }}>
          dashboard
        </span>
        <span className="text-[10px] font-bold tracking-tight uppercase">Overview</span>
      </button>

      {/* Timeline (matching exact design pill) */}
      <button
        onClick={() => onSelectTab('timeline')}
        className={`flex flex-col items-center justify-center transition-all duration-150 flex-1 py-1 ${
          currentTab === 'timeline'
            ? 'text-[#00478d]'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <div className={`flex flex-col items-center justify-center ${currentTab === 'timeline' ? 'bg-[#005eb8] text-white px-3 py-1 rounded-full shadow-xs' : ''}`}>
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            timeline
          </span>
          <span className="text-[10px] font-bold tracking-tight uppercase">Timeline</span>
        </div>
      </button>

      {/* Camera */}
      <button
        onClick={() => onSelectTab('camera')}
        className={`flex flex-col items-center justify-center transition-all duration-150 flex-1 py-1 ${
          currentTab === 'camera'
            ? 'text-[#00478d] font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <span className="material-symbols-outlined text-[22px] mb-0.5" style={{ fontVariationSettings: currentTab === 'camera' ? "'FILL' 1" : "'FILL' 0" }}>
          photo_camera
        </span>
        <span className="text-[10px] font-bold tracking-tight uppercase">Camera</span>
      </button>

      {/* 9 Neuro Modules */}
      <button
        onClick={() => onSelectTab('modules')}
        className={`flex flex-col items-center justify-center transition-all duration-150 flex-1 py-1 ${
          currentTab === 'modules'
            ? 'text-[#00478d] font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <span className="material-symbols-outlined text-[22px] mb-0.5" style={{ fontVariationSettings: currentTab === 'modules' ? "'FILL' 1" : "'FILL' 0" }}>
          psychology
        </span>
        <span className="text-[10px] font-bold tracking-tight uppercase">Modules</span>
      </button>

      {/* Alerts */}
      <button
        onClick={() => onSelectTab('alerts')}
        className={`flex flex-col items-center justify-center transition-all duration-150 flex-1 py-1 relative ${
          currentTab === 'alerts'
            ? 'text-[#00478d] font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <span className="material-symbols-outlined text-[22px] mb-0.5" style={{ fontVariationSettings: currentTab === 'alerts' ? "'FILL' 1" : "'FILL' 0" }}>
          notifications
        </span>
        <span className="text-[10px] font-bold tracking-tight uppercase">Alerts</span>
        {alertCount > 0 && (
          <span className="absolute top-1 right-3 w-2 h-2 bg-[#ba1a1a] rounded-full"></span>
        )}
      </button>

      {/* Role / Profile */}
      <button
        onClick={() => onSelectTab('role_access')}
        className={`flex flex-col items-center justify-center transition-all duration-150 flex-1 py-1 ${
          currentTab === 'role_access'
            ? 'text-[#00478d] font-bold'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <span className="material-symbols-outlined text-[22px] mb-0.5" style={{ fontVariationSettings: currentTab === 'role_access' ? "'FILL' 1" : "'FILL' 0" }}>
          person
        </span>
        <span className="text-[10px] font-bold tracking-tight uppercase">Roles</span>
      </button>
    </nav>
  );
};
