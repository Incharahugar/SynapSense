import React, { useState } from 'react';
import { AuthUser, Patient, UserRole } from '../../types';
import { ROLE_PERMISSIONS } from '../../data/mockData';
import { RoleAccessPanel } from '../RoleAccessPanel';
import { ScrollView } from '../layout/ScrollView';
import { 
  ShieldAlert, 
  Settings, 
  Users, 
  Sliders, 
  Activity, 
  Server, 
  CheckCircle2, 
  Key, 
  FileSpreadsheet, 
  Camera, 
  Eye, 
  Clock, 
  ShieldCheck,
  RefreshCw
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: AuthUser;
  patients: Patient[];
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  patients,
}) => {
  const [activeTab, setActiveTab] = useState<'audit' | 'matrix' | 'telemetry' | 'system'>('audit');

  // Sensor telemetry settings
  const [movementThreshold, setMovementThreshold] = useState(15); // %
  const [autoSnapInterval, setAutoSnapInterval] = useState('15'); // minutes
  const [opticalPPGEnabled, setOpticalPPGEnabled] = useState(true);
  const [configSavedNotice, setConfigSavedNotice] = useState(false);

  // HIPAA Audit Logs
  const [auditLogs, setAuditLogs] = useState([
    { id: 'log-1', timestamp: '11:32 AM', user: 'Dr. Aris Thorne (Doctor)', action: 'Unmasked raw camera SNAP #442 (PHI Access Granted)', ip: '10.204.12.88', status: 'SUCCESS' },
    { id: 'log-2', timestamp: '10:02 AM', user: 'RN Sarah Jenkins (Nurse)', action: 'Administered Lisinopril 10mg PO to Patient #882-991A', ip: '10.204.12.92', status: 'SUCCESS' },
    { id: 'log-3', timestamp: '09:35 AM', user: 'Claire Evans (Family)', action: 'Logged in with Care Access Code EVANS-78-CARE (Mask Enforced)', ip: '198.51.100.4', status: 'SUCCESS' },
    { id: 'log-4', timestamp: '08:45 AM', user: 'SnapSense Vision AI (System)', action: 'Automated 15-min posture telemetry analyzed for Room 402', ip: 'internal-mesh', status: 'SUCCESS' },
    { id: 'log-5', timestamp: '07:05 AM', user: 'RN Sarah Jenkins (Nurse)', action: 'Logged baseline vitals check into EHR stream', ip: '10.204.12.92', status: 'SUCCESS' },
  ]);

  const handleSaveConfig = () => {
    setConfigSavedNotice(true);
    setTimeout(() => setConfigSavedNotice(false), 3000);
  };

  return (
    <div className="w-full flex-1 flex flex-col bg-[#f8f9ff]">
      {/* Admin Ribbon */}
      <div className="bg-white border-b border-[#c2c6d4]/60 px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-rose-900/10">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0b1c30] tracking-tight">
              Hospital Biomedical & HIPAA Admin Console
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Administrator: <strong>{currentUser.name}</strong> • Node: <code className="text-rose-700">ICU-CLUSTER-01</code>
            </p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'audit'
                ? 'bg-white text-rose-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            HIPAA Audit Log
          </button>
          <button
            onClick={() => setActiveTab('matrix')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'matrix'
                ? 'bg-white text-rose-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Role Permission Matrix
          </button>
          <button
            onClick={() => setActiveTab('telemetry')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'telemetry'
                ? 'bg-white text-rose-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Sensor Thresholds
          </button>
          <button
            onClick={() => setActiveTab('system')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === 'system'
                ? 'bg-white text-rose-700 shadow-2xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            System Health
          </button>
        </div>
      </div>

      {/* Main Content */}
      <ScrollView
        contentContainerClassName="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 pb-28"
        showsVerticalScrollIndicator={true}
      >
        {activeTab === 'audit' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-base font-bold text-[#0b1c30] flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                  <span>HIPAA Compliance Access & Audit Log</span>
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Real-time cryptographic audit trail of all unmasked camera views, PHI queries, and medication charting
                </p>
              </div>

              <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                AUDIT ENGINE: ONLINE
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-bold bg-slate-50">
                    <th className="py-3 px-3">Timestamp</th>
                    <th className="py-3 px-3">User & Credential</th>
                    <th className="py-3 px-4">Action & Resource</th>
                    <th className="py-3 px-3">Client IP</th>
                    <th className="py-3 px-3 text-right">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-mono">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 text-slate-500 font-bold">{log.timestamp}</td>
                      <td className="py-3 px-3 font-sans font-bold text-slate-900">{log.user}</td>
                      <td className="py-3 px-4 font-sans text-slate-700">{log.action}</td>
                      <td className="py-3 px-3 text-slate-500">{log.ip}</td>
                      <td className="py-3 px-3 text-right">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {log.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'matrix' && (
          <RoleAccessPanel
            currentRole={currentUser.role}
            onChangeRole={() => {}}
          />
        )}

        {activeTab === 'telemetry' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs space-y-6">
            <div>
              <h3 className="text-base font-bold text-[#0b1c30] flex items-center gap-2">
                <Sliders className="w-5 h-5 text-rose-600" />
                <span>Optical Flow AI & Telemetry Sensor Calibration</span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Adjust computer vision algorithms and automatic snapshot capture intervals for patient rooms
              </p>
            </div>

            {configSavedNotice && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Telemetry thresholds deployed to edge cameras!</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold text-slate-800">
                    Restlessness Sensitivity Threshold
                  </label>
                  <span className="text-xs font-mono font-bold text-rose-700">{movementThreshold}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={movementThreshold}
                  onChange={(e) => setMovementThreshold(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer"
                />
                <p className="text-[11px] text-slate-500">
                  Defines optical flow motion magnitude threshold required to trigger an agitation alert.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <label className="text-xs font-bold text-slate-800 block">
                  Automatic Snap Snapshot Interval
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {['5', '15', '30', '60'].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setAutoSnapInterval(mins)}
                      className={`py-2 rounded-xl text-xs font-bold border transition-all ${
                        autoSnapInterval === mins
                          ? 'bg-rose-600 text-white border-rose-600 shadow-xs'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500">
                  Periodic snapshot interval committed to patient clinical timeline.
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleSaveConfig}
                className="px-5 py-2.5 bg-[#00478d] hover:bg-[#005eb8] text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Save Telemetry Settings</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">Edge AI Inference</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900">18.4 ms</div>
              <p className="text-[11px] text-slate-500">Pose & optical flow processing latency</p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">Camera WebRTC Uptime</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900">99.98%</div>
              <p className="text-[11px] text-slate-500">Zero frame drops recorded in last 24h</p>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase">HIPAA Encryption</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              </div>
              <div className="text-2xl font-bold font-mono text-slate-900">AES-256</div>
              <p className="text-[11px] text-slate-500">All video frames obfuscated at origin</p>
            </div>
          </div>
        )}
      </ScrollView>
    </div>
  );
};
