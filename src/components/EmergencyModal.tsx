import React, { useState } from 'react';
import { Patient, UserRole } from '../types';
import { X, AlertTriangle, PhoneCall, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  currentRole: UserRole;
  onConfirmEmergency: (type: string) => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  patient,
  currentRole,
  onConfirmEmergency,
}) => {
  if (!isOpen) return null;

  const [selectedEmergency, setSelectedEmergency] = useState<'Code Blue (Cardiac/Resp)' | 'Rapid Response (Neuro/Stroke)' | 'Seizure Status Alert'>('Rapid Response (Neuro/Stroke)');
  const [confirmed, setConfirmed] = useState(false);

  const handleDispatch = () => {
    onConfirmEmergency(selectedEmergency);
    setConfirmed(true);
    setTimeout(() => {
      setConfirmed(false);
      onClose();
    }, 2500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border-2 border-[#ba1a1a] animate-in zoom-in-95">
        <div className="flex justify-between items-center pb-3 border-b border-rose-100">
          <div className="flex items-center gap-2 text-[#ba1a1a]">
            <span className="material-symbols-outlined text-2xl animate-bounce">emergency</span>
            <h3 className="text-lg font-bold">Emergency Team Dispatch</h3>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        {confirmed ? (
          <div className="py-8 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Hospital Resuscitation Team Dispatched</h4>
            <p className="text-xs text-slate-500 font-medium">
              Location: <strong>{patient.room} ({patient.bed})</strong> • ETA: &lt; 90 seconds
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4 text-xs">
            <div className="bg-rose-50 p-3.5 rounded-xl border border-rose-200 text-rose-950">
              <div className="font-bold text-sm mb-1">Patient: {patient.name} ({patient.room})</div>
              <p className="text-[11px] text-rose-800">
                Code Status: <strong>{patient.codeStatus}</strong> • MRN: {patient.mrn}
              </p>
            </div>

            <div>
              <label className="font-bold text-slate-800 block mb-1.5">Select Clinical Escalation Tier</label>
              <div className="space-y-2">
                {[
                  { title: 'Rapid Response (Neuro/Stroke)', desc: 'Acute neurological deterioration, sudden facial droop or altered LOC' },
                  { title: 'Code Blue (Cardiac/Resp)', desc: 'Cardiopulmonary arrest or loss of pulse' },
                  { title: 'Seizure Status Alert', desc: 'Continuous ictal convulsion > 3 minutes requiring emergency IV push' },
                ].map((item: any) => (
                  <div
                    key={item.title}
                    onClick={() => setSelectedEmergency(item.title)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedEmergency === item.title
                        ? 'bg-rose-50 border-rose-500 ring-2 ring-rose-300/40'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <div className="font-bold text-slate-900">{item.title}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDispatch}
                className="px-5 py-2 rounded-lg bg-[#ba1a1a] hover:bg-[#93000a] text-white font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all uppercase tracking-wider"
              >
                <span className="material-symbols-outlined text-[16px]">broadcast_on_personal</span>
                <span>Broadcast Emergency</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
