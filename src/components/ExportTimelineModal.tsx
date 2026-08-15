import React, { useState } from 'react';
import { TimelineEvent, Patient, UserRole } from '../types';
import { X, Printer, Download, Check, FileText, Share2 } from 'lucide-react';

interface ExportTimelineModalProps {
  isOpen: boolean;
  onClose: () => void;
  patient: Patient;
  events: TimelineEvent[];
  currentRole: UserRole;
}

export const ExportTimelineModal: React.FC<ExportTimelineModalProps> = ({
  isOpen,
  onClose,
  patient,
  events,
  currentRole,
}) => {
  if (!isOpen) return null;

  const [copied, setCopied] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadCSV = () => {
    const headers = ['Time', 'Date', 'Category', 'Title', 'Description', 'Author'];
    const rows = events.map(e => [
      `"${e.timeFormatted}"`,
      `"${e.dateFormatted}"`,
      `"${e.category}"`,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.description.replace(/"/g, '""')}"`,
      `"${e.authorName || ''}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SnapSense_Timeline_${patient.name.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopySummary = () => {
    const text = `=== SNAPSENSE UNIFIED TIMELINE REPORT ===
Patient: ${patient.name} (MRN: ${patient.mrn})
DOB: ${patient.dob} | Room: ${patient.room}
Attending: ${patient.attendingPhysician}
Date of Export: ${new Date().toLocaleString()}

Recorded Events:
${events.map(e => `[${e.dateFormatted} ${e.timeFormatted}] [${e.category}] ${e.title} - ${e.description}`).join('\n')}
`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-bold text-[#0b1c30]">Export Unified Patient Timeline</h3>
            <p className="text-xs text-slate-500 font-medium">EHR-ready documentation for {patient.name}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Clinical Document Preview */}
        <div className="my-4 p-4 bg-slate-50 rounded-xl border border-slate-200 overflow-y-auto flex-1 font-mono text-xs text-slate-800 space-y-3">
          <div className="border-b border-slate-200 pb-2 text-[11px]">
            <div className="font-bold text-slate-900 text-sm">SNAPSENSE CLINICAL OBSERVATION RECORD</div>
            <div className="text-slate-600">Patient: {patient.name} | MRN: {patient.mrn} | Room: {patient.room}</div>
            <div className="text-slate-500">Attending: {patient.attendingPhysician}</div>
            <div className="text-slate-500">Exported by: {currentRole} on {new Date().toLocaleDateString()}</div>
          </div>

          <div className="space-y-2">
            {events.slice(0, 8).map(e => (
              <div key={e.id} className="text-[11px] pb-1.5 border-b border-slate-200/60">
                <span className="font-bold text-[#00478d]">[{e.timeFormatted}]</span>{' '}
                <span className="px-1.5 py-0.2 bg-slate-200 text-slate-700 rounded text-[9px] font-bold uppercase">{e.category}</span>{' '}
                <strong className="text-slate-900">{e.title}</strong>
                <p className="text-slate-600 font-sans mt-0.5 text-[11px]">{e.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <button
            onClick={handleCopySummary}
            className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <FileText className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard!' : 'Copy Summary'}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadCSV}
              className="px-3.5 py-2 rounded-lg bg-[#eff4ff] text-[#00478d] border border-blue-200 font-bold hover:bg-blue-100 flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-lg bg-[#00478d] hover:bg-[#005eb8] text-white font-bold flex items-center gap-1.5 shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
