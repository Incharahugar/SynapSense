import React, { useState } from 'react';
import { AuthUser, Patient, TimelineEvent, FamilyCareMessage, PatientMovement } from '../../types';
import { ScrollView } from '../layout/ScrollView';
import { INITIAL_FAMILY_MESSAGES, INITIAL_PATIENT_MOVEMENTS } from '../../data/mockData';
import { 
  HeartHandshake, 
  Heart, 
  EyeOff, 
  MessageSquarePlus, 
  Send, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Smile, 
  Camera, 
  Lock, 
  HelpCircle,
  Activity,
  Sparkles,
  Hand
} from 'lucide-react';

interface FamilyDashboardProps {
  currentUser: AuthUser;
  patient: Patient;
  timelineEvents: TimelineEvent[];
  patientMovements?: PatientMovement[];
  onAddTimelineEvent: (e: TimelineEvent) => void;
}

export const FamilyDashboard: React.FC<FamilyDashboardProps> = ({
  currentUser,
  patient,
  timelineEvents,
  patientMovements = INITIAL_PATIENT_MOVEMENTS,
  onAddTimelineEvent,
}) => {
  const [messages, setMessages] = useState<FamilyCareMessage[]>(INITIAL_FAMILY_MESSAGES);
  const [newMsgText, setNewMsgText] = useState('');
  const [msgSentSuccess, setMsgSentSuccess] = useState(false);
  const [plannedVisitDate, setPlannedVisitDate] = useState('Today at 4:00 PM');
  const [visitLogged, setVisitLogged] = useState(false);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMsgText.trim()) return;

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newMsg: FamilyCareMessage = {
      id: `msg-${Date.now()}`,
      patientId: patient.id,
      authorName: currentUser.name,
      relation: 'Family',
      message: newMsgText.trim(),
      timestamp: now.toISOString(),
      timeFormatted,
    };

    setMessages((prev) => [newMsg, ...prev]);

    // Also post an event to the timeline
    const newEvt: TimelineEvent = {
      id: `evt-fam-${Date.now()}`,
      patientId: patient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: 'Oct 24, 2023',
      category: 'FAMILY',
      title: `Family Care Message from ${currentUser.name}`,
      description: `"${newMsgText.trim()}" - Displayed on bedside tablet.`,
      authorName: currentUser.name,
      authorRole: 'Family',
      severity: 'info',
    };
    onAddTimelineEvent(newEvt);

    setNewMsgText('');
    setMsgSentSuccess(true);
    setTimeout(() => setMsgSentSuccess(false), 3000);
  };

  const handleLogPlannedVisit = () => {
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newEvt: TimelineEvent = {
      id: `evt-fam-visit-${Date.now()}`,
      patientId: patient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: 'Oct 24, 2023',
      category: 'FAMILY',
      title: `Scheduled Family Visit Logged`,
      description: `${currentUser.name} scheduled an in-person bedside visit (${plannedVisitDate}).`,
      authorName: currentUser.name,
      authorRole: 'Family',
      severity: 'info',
    };
    onAddTimelineEvent(newEvt);
    setVisitLogged(true);
    setTimeout(() => setVisitLogged(false), 3000);
  };

  // Filter family-accessible simplified events
  const patientEvents = timelineEvents.filter((e) => e.patientId === patient.id);

  return (
    <div className="w-full flex-1 flex flex-col bg-[#fffbf5]">
      {/* Family Header */}
      <div className="bg-white border-b border-amber-100 px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-md shadow-amber-900/10">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0b1c30] tracking-tight">
              {patient.name}'s Family Care Portal
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Care Access Code: <strong className="font-mono text-amber-700">{patient.familyAccessCode}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            <span>Condition: {patient.status}</span>
          </span>
        </div>
      </div>

      {/* Main Scrollable Area */}
      <ScrollView
        contentContainerClassName="p-4 sm:p-6 md:p-8 max-w-6xl mx-auto space-y-6 pb-28"
        showsVerticalScrollIndicator={true}
      >
        {/* Top Reassurance Status Card */}
        <div className="bg-white rounded-3xl border border-amber-200 p-6 shadow-2xs">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full inline-block mb-1.5">
                Plain-Language Clinical Summary
              </span>
              <h3 className="text-lg font-bold text-slate-900">
                {patient.name} is resting comfortably in {patient.room}
              </h3>
              <p className="text-xs text-slate-600 mt-1 max-w-xl">
                {patient.notesSummary || 'Cognitive and vital signs are stable. Speech therapy exercises are progressing well.'}
              </p>
            </div>

            <div className="flex items-center gap-3 bg-amber-50/70 p-3 rounded-2xl border border-amber-200">
              <Activity className="w-6 h-6 text-amber-600" />
              <div>
                <span className="text-[10px] text-slate-500 font-bold block">Heart Rate & Rhythm</span>
                <span className="text-sm font-bold font-mono text-slate-900">{patient.vitals.hr} bpm • Steady</span>
              </div>
            </div>
          </div>

          {/* Privacy Dignity Guarantee Banner */}
          <div className="mt-4 p-3 bg-amber-50/50 rounded-2xl border border-amber-200/80 text-xs text-amber-950 flex items-start gap-2.5">
            <EyeOff className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed">
              <strong>Patient Dignity Protection:</strong> Overhead camera images of {patient.name}'s room are automatically masked with gaussian blur for personal privacy. Real-time posture telemetry confirms your loved one is resting safely without exposing vulnerable bedside views.
            </p>
          </div>
        </div>

        {/* AI Recovery Trajectory Milestone Card */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 shadow-md border border-emerald-500/40">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-300 shrink-0 border border-emerald-400/30">
                <Sparkles className="w-6 h-6 text-emerald-300" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-700">
                    Bedside Telemetry Milestone
                  </span>
                  <span className="text-xs text-emerald-200">10:45 AM</span>
                </div>
                <h4 className="text-lg font-bold text-white">
                  &ldquo;Significant hand movement detected at 10:45 AM. Progressing towards recovery.&rdquo;
                </h4>
                <p className="text-xs text-slate-300 mt-2 leading-relaxed max-w-2xl">
                  {patient.name} demonstrated voluntary digit and hand movement during morning rounds. The care team (Dr. Thorne and RN Jenkins) noted this as an encouraging step in neurologic motor recovery.
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex px-3 py-1 bg-emerald-400 text-slate-950 text-xs font-bold rounded-xl shrink-0">
              Positive Milestone
            </span>
          </div>
        </div>

        {/* Two Columns: Send Care Message & Dignity-Masked Recent Updates */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Send Care Message */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white rounded-3xl border border-amber-200 p-6 shadow-2xs">
              <h3 className="text-base font-bold text-[#0b1c30] flex items-center gap-2 mb-2">
                <MessageSquarePlus className="w-5 h-5 text-amber-600" />
                <span>Send a Bedside Message</span>
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Your message appears directly on {patient.name}'s bedside tablet screen.
              </p>

              {msgSentSuccess && (
                <div className="mb-4 p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-900 text-xs font-bold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Message delivered to bedside tablet!</span>
                </div>
              )}

              <form onSubmit={handleSendMessage} className="space-y-3">
                <textarea
                  rows={3}
                  value={newMsgText}
                  onChange={(e) => setNewMsgText(e.target.value)}
                  placeholder="e.g. Thinking of you Dad! We are bringing your favorite books this afternoon..."
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-2xl text-xs font-medium text-slate-900 outline-hidden focus:border-amber-500 focus:bg-white transition-all"
                  required
                />
                <div className="flex justify-between items-center">
                  <span className="text-[11px] text-slate-400">Signed as: {currentUser.name}</span>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Send to Bedside</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Schedule a Visit */}
            <div className="bg-white rounded-3xl border border-amber-200 p-6 shadow-2xs">
              <h3 className="text-base font-bold text-[#0b1c30] flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-amber-600" />
                <span>Plan Your Next Visit</span>
              </h3>
              <p className="text-xs text-slate-500 mb-3">
                Let the nursing team know when you'll be visiting Room {patient.room}.
              </p>

              {visitLogged && (
                <div className="mb-3 p-2.5 bg-emerald-50 text-emerald-800 rounded-xl text-xs font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Visit logged on the nursing shift board!</span>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  value={plannedVisitDate}
                  onChange={(e) => setPlannedVisitDate(e.target.value)}
                  placeholder="e.g. Tomorrow at 2:00 PM"
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={handleLogPlannedVisit}
                  className="px-4 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-all"
                >
                  Log Visit
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Dignity-Masked Observation Feed */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bg-white rounded-3xl border border-amber-200 p-6 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-[#0b1c30] flex items-center gap-2">
                  <Camera className="w-5 h-5 text-amber-600" />
                  <span>Recent Rest & Routine Milestones</span>
                </h3>
                <span className="text-[10px] font-bold text-slate-400">Chronological</span>
              </div>

              <div className="space-y-3">
                {patientEvents.slice(0, 5).map((evt) => (
                  <div
                    key={evt.id}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1.5"
                  >
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-900">{evt.title}</span>
                      <span className="text-[11px] font-mono text-slate-500">{evt.timeFormatted}</span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{evt.description}</p>

                    {/* Masked Snap Badge */}
                    {evt.snapDetails && (
                      <div className="mt-2 p-2 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-1 text-amber-800 font-semibold">
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Bedside Telemetry Snapshot (Privacy Mask Active)</span>
                        </span>
                        <span className="font-mono text-slate-500 font-bold">{evt.snapDetails.snapNumber}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </ScrollView>
    </div>
  );
};
