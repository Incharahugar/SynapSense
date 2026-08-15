import React from 'react';
import { ClinicalAlert, UserRole } from '../types';
import { 
  Bell, 
  AlertTriangle, 
  CheckCircle2, 
  Info, 
  ShieldAlert, 
  Clock, 
  UserPlus, 
  Activity,
  Heart
} from 'lucide-react';

interface AlertsViewProps {
  alerts: ClinicalAlert[];
  currentRole: UserRole;
  onAcknowledgeAlert: (alertId: string) => void;
  onOpenEmergency: () => void;
}

export const AlertsView: React.FC<AlertsViewProps> = ({
  alerts,
  currentRole,
  onAcknowledgeAlert,
  onOpenEmergency,
}) => {
  return (
    <div className="w-full flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight">Active Clinical Alerts</h2>
            <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-xs font-bold font-mono">
              {alerts.filter(a => !a.acknowledged).length} UNRESOLVED
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">Real-time physiological threshold excursions & telemetry anomalies</p>
        </div>

        <button
          onClick={onOpenEmergency}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#ba1a1a] text-white text-xs font-bold hover:bg-[#93000a] transition-all shadow-xs"
        >
          <span className="material-symbols-outlined text-[18px]">emergency</span>
          <span>Dispatch Code Blue / RRT</span>
        </button>
      </div>

      {/* Alerts Feed */}
      <div className="space-y-3">
        {alerts.map((alert) => {
          const isCritical = alert.level === 'CRITICAL';
          const isWarning = alert.level === 'WARNING';

          return (
            <div
              key={alert.id}
              className={`p-4 rounded-xl border transition-all ${
                !alert.acknowledged
                  ? isCritical
                    ? 'bg-rose-50/70 border-rose-300 ring-2 ring-rose-400/20'
                    : isWarning
                    ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-400/20'
                    : 'bg-blue-50/50 border-blue-200'
                  : 'bg-white border-slate-200 opacity-80'
              }`}
            >
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono ${
                    isCritical
                      ? 'bg-[#ba1a1a] text-white'
                      : isWarning
                      ? 'bg-amber-600 text-white'
                      : 'bg-blue-600 text-white'
                  }`}>
                    {alert.level}
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-500">{alert.timeFormatted}</span>
                  <span className="text-[11px] text-slate-400">• Source: {alert.source}</span>
                </div>

                <div className="flex items-center gap-2">
                  {alert.acknowledged ? (
                    <span className="flex items-center gap-1 text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Acknowledged by {alert.acknowledgedBy || 'Care Team'}</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => onAcknowledgeAlert(alert.id)}
                      className="px-3 py-1 bg-[#00478d] hover:bg-[#005eb8] text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
                    >
                      Acknowledge Alert
                    </button>
                  )}
                </div>
              </div>

              <h4 className="font-bold text-slate-900 text-sm mb-1">{alert.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed mb-2">{alert.message}</p>

              {alert.actionRequired && (
                <div className="bg-white/90 p-2.5 rounded-lg border border-slate-200/80 text-xs text-slate-700 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span><strong>Recommended Protocol:</strong> {alert.actionRequired}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
