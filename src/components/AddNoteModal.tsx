import React, { useState } from 'react';
import { TimelineEvent, EventCategory, UserRole, Patient } from '../types';
import { X, Plus, Clock, FileText, Pill, Heart, Camera, Check } from 'lucide-react';

interface AddNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddEvent: (event: TimelineEvent) => void;
  currentRole: UserRole;
  patient: Patient;
}

export const AddNoteModal: React.FC<AddNoteModalProps> = ({
  isOpen,
  onClose,
  onAddEvent,
  currentRole,
  patient,
}) => {
  if (!isOpen) return null;

  const [category, setCategory] = useState<EventCategory>(currentRole === 'Family' ? 'FAMILY' : 'CLINICAL');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [bp, setBp] = useState(patient.vitals.bp);
  const [hr, setHr] = useState(patient.vitals.hr.toString());
  const [spo2, setSpo2] = useState(patient.vitals.spo2.toString());
  const [drugName, setDrugName] = useState('');
  const [drugDosage, setDrugDosage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      alert("Please provide both a title and description for this entry.");
      return;
    }

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newEvent: TimelineEvent = {
      id: `evt-${Date.now()}`,
      patientId: patient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: 'Oct 24, 2023',
      category,
      title: title.trim(),
      description: description.trim(),
      authorName: `${currentRole} (${currentRole === 'Family' ? 'Bedside Visitor' : 'Staff Clinician'})`,
      authorRole: currentRole,
      severity: category === 'CRITICAL' ? 'critical' : category === 'ROUTINE' ? 'routine' : 'info',
    };

    if (category === 'ROUTINE' && bp && hr && spo2) {
      newEvent.vitals = {
        bp,
        hr: Number(hr) || 72,
        spo2: Number(spo2) || 98,
      };
    }

    if (drugName.trim()) {
      newEvent.medicationDetails = {
        drugName: drugName.trim(),
        dosage: drugDosage.trim() || 'Standard Dose',
        route: 'Oral / IV',
        administeredBy: `${currentRole}`,
        status: 'Given',
      };
    }

    onAddEvent(newEvent);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-[#0b1c30]">Log Event / Clinical Note</h3>
            <p className="text-xs text-slate-500 font-medium">Add record to {patient.name}'s Unified Timeline</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Category selection */}
          <div>
            <label className="font-bold text-slate-700 block mb-1.5">Event Category</label>
            <div className="grid grid-cols-3 gap-2">
              {(['ROUTINE', 'OBSERVATION', 'CLINICAL', 'CRITICAL', 'FAMILY'] as EventCategory[]).map(cat => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`py-2 px-2.5 rounded-lg font-bold text-center border transition-all ${
                    category === cat
                      ? 'bg-[#00478d] text-white border-[#00478d] shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">Event Title</label>
            <input
              type="text"
              placeholder="e.g., Bedside Neuro Check / Pain Assessment"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-900 outline-hidden focus:border-[#00478d] focus:bg-white"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">Clinical Note / Description</label>
            <textarea
              rows={3}
              placeholder="Provide objective observations, patient response, or intervention details..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-lg text-slate-900 font-medium outline-hidden focus:border-[#00478d] focus:bg-white"
              required
            />
          </div>

          {/* Optional Vitals if Routine/Critical */}
          {(category === 'ROUTINE' || category === 'CRITICAL') && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-700 block mb-2">Optional Vitals Snapshot</span>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">BP</span>
                  <input
                    type="text"
                    value={bp}
                    onChange={(e) => setBp(e.target.value)}
                    className="w-full p-1.5 bg-white border border-slate-300 rounded font-mono font-bold"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">HR (bpm)</span>
                  <input
                    type="number"
                    value={hr}
                    onChange={(e) => setHr(e.target.value)}
                    className="w-full p-1.5 bg-white border border-slate-300 rounded font-mono font-bold"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">SpO2 (%)</span>
                  <input
                    type="number"
                    value={spo2}
                    onChange={(e) => setSpo2(e.target.value)}
                    className="w-full p-1.5 bg-white border border-slate-300 rounded font-mono font-bold"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Optional Medication if Routine */}
          {category === 'ROUTINE' && (
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-700 block mb-2">Optional Medication Administered</span>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">Drug Name</span>
                  <input
                    type="text"
                    placeholder="e.g. Lisinopril / Keppra"
                    value={drugName}
                    onChange={(e) => setDrugName(e.target.value)}
                    className="w-full p-1.5 bg-white border border-slate-300 rounded font-medium"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">Dosage & Route</span>
                  <input
                    type="text"
                    placeholder="e.g. 10mg PO"
                    value={drugDosage}
                    onChange={(e) => setDrugDosage(e.target.value)}
                    className="w-full p-1.5 bg-white border border-slate-300 rounded font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Footer buttons */}
          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-bold hover:bg-slate-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#00478d] hover:bg-[#005eb8] text-white font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>Commit to Timeline</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
