import React, { useState } from 'react';
import { AuthUser, Patient, TimelineEvent, ComfortRequest, FamilyCareMessage } from '../../types';
import { ScrollView } from '../layout/ScrollView';
import { INITIAL_COMFORT_REQUESTS, INITIAL_FAMILY_MESSAGES } from '../../data/mockData';
import { 
  Bell, 
  Heart, 
  Droplet, 
  Moon, 
  HelpCircle, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Smile, 
  Bed, 
  MessageSquare,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

interface PatientDashboardProps {
  currentUser: AuthUser;
  patient: Patient;
  timelineEvents: TimelineEvent[];
  onOpenEmergency: () => void;
}

export const PatientDashboard: React.FC<PatientDashboardProps> = ({
  currentUser,
  patient,
  timelineEvents,
  onOpenEmergency,
}) => {
  const [comfortRequests, setComfortRequests] = useState<ComfortRequest[]>(INITIAL_COMFORT_REQUESTS);
  const [familyMessages, setFamilyMessages] = useState<FamilyCareMessage[]>(INITIAL_FAMILY_MESSAGES);
  const [requestSentNotice, setRequestSentNotice] = useState<string | null>(null);

  const handleSendComfortRequest = (type: ComfortRequest['type']) => {
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newReq: ComfortRequest = {
      id: `req-${Date.now()}`,
      patientId: patient.id,
      type,
      timestamp: now.toISOString(),
      timeFormatted,
      status: 'Pending',
      notes: 'Request submitted via Bedside Tablet',
    };

    setComfortRequests((prev) => [newReq, ...prev]);
    setRequestSentNotice(`Request for "${type}" sent to Nursing Station!`);
    setTimeout(() => setRequestSentNotice(null), 4000);
  };

  const patientEvents = timelineEvents.filter((e) => e.patientId === patient.id);

  return (
    <div className="w-full flex-1 flex flex-col bg-[#f5f7fc]">
      {/* Patient Tablet Header Bar */}
      <div className="bg-white border-b border-purple-100 px-4 sm:px-8 py-4 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-600 text-white flex items-center justify-center font-bold text-lg shadow-md shadow-purple-900/20">
            {patient.name[0]}
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#0b1c30] tracking-tight">
              Good day, {patient.name}!
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              Room {patient.room} • Attending: {patient.attendingPhysician}
            </p>
          </div>
        </div>

        {/* Big Nurse Call Button */}
        <button
          onClick={onOpenEmergency}
          className="px-5 sm:px-6 py-3 rounded-2xl bg-[#ba1a1a] hover:bg-[#93000a] text-white text-sm sm:text-base font-black flex items-center gap-2 shadow-lg shadow-rose-900/30 active:scale-95 transition-all cursor-pointer"
        >
          <Bell className="w-5 h-5 animate-bounce" />
          <span>Call Nurse</span>
        </button>
      </div>

      {/* Main Tablet Scrollable View */}
      <ScrollView
        contentContainerClassName="p-4 sm:p-6 md:p-8 max-w-6xl mx-auto space-y-6 pb-28"
        showsVerticalScrollIndicator={true}
      >
        {/* Reassurance Banner */}
        <div className="bg-gradient-to-r from-purple-500 to-indigo-600 rounded-3xl p-6 text-white shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold uppercase tracking-wider inline-block mb-2">
              Recovery Health Update
            </span>
            <h3 className="text-lg sm:text-xl font-bold">
              Your vital signs are stable and continuous monitoring is active.
            </h3>
            <p className="text-xs sm:text-sm text-purple-100 mt-1 max-w-xl">
              Rest comfortably. Your nurse ({patient.primaryNurse}) is stationed right outside and receives all automated updates.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-2xl backdrop-blur-xs">
            <Heart className="w-5 h-5 text-pink-300" />
            <div className="text-center">
              <span className="text-[10px] uppercase font-bold text-purple-200 block">Heart Rate</span>
              <span className="text-lg font-black font-mono">{patient.vitals.hr} bpm</span>
            </div>
          </div>
        </div>

        {/* Success Alert Notice */}
        {requestSentNotice && (
          <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl text-emerald-900 text-sm font-bold flex items-center gap-2 animate-in zoom-in-95">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{requestSentNotice}</span>
          </div>
        )}

        {/* Quick Comfort Assistance Grid */}
        <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base sm:text-lg font-black text-[#0b1c30]">
                Bedside Comfort & Assistance
              </h3>
              <p className="text-xs text-slate-500 font-medium">Tap any button to dispatch an assistance request</p>
            </div>
            <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full">
              1-Tap Service
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              { type: 'Water / Drink' as const, label: 'Cup of Water', icon: Droplet, color: 'text-blue-600 bg-blue-50' },
              { type: 'Extra Pillow / Blanket' as const, label: 'Pillow / Blanket', icon: Moon, color: 'text-indigo-600 bg-indigo-50' },
              { type: 'Pain Relief Assessment' as const, label: 'Pain Relief', icon: HelpCircle, color: 'text-rose-600 bg-rose-50' },
              { type: 'Adjust Bed Angle' as const, label: 'Adjust Bed Angle', icon: Bed, color: 'text-amber-600 bg-amber-50' },
              { type: 'Assistance with Restroom' as const, label: 'Restroom Help', icon: HelpCircle, color: 'text-teal-600 bg-teal-50' },
              { type: 'Doctor / Nurse Call' as const, label: 'Speak to Care Team', icon: Bell, color: 'text-purple-600 bg-purple-50' },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.type}
                  onClick={() => handleSendComfortRequest(btn.type)}
                  className="p-4 rounded-2xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/40 transition-all flex flex-col items-center justify-center text-center gap-2 cursor-pointer active:scale-95 group shadow-2xs"
                >
                  <div className={`w-12 h-12 rounded-2xl ${btn.color} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-slate-800">
                    {btn.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Two Columns: Daily Schedule & Messages from Family */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Daily Schedule */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs">
            <h3 className="text-base font-black text-[#0b1c30] flex items-center gap-2 mb-4">
              <Calendar className="w-5 h-5 text-purple-600" />
              <span>Today's Care Schedule</span>
            </h3>

            <div className="space-y-3">
              {[
                { time: '08:00 AM', title: 'Breakfast & Morning Vitals', desc: 'Completed by RN Sarah', done: true },
                { time: '10:30 AM', title: 'Bedside Speech & Voice Therapy', desc: 'Vowel clarity & phonation pacing', done: true },
                { time: '12:30 PM', title: 'Lunch & Nutrition Check', desc: 'Soft diet with fruit puree', done: false },
                { time: '04:00 PM', title: 'Family Bedside Visit', desc: 'Claire & grandkids arriving', done: false },
                { time: '06:30 PM', title: 'Evening Doctor Round', desc: 'Dr. Aris Thorne neurological evaluation', done: false },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-2xl border flex items-center justify-between ${
                    item.done
                      ? 'bg-emerald-50/50 border-emerald-200'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-bold text-slate-500">{item.time}</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{item.title}</h4>
                      <p className="text-[11px] text-slate-500">{item.desc}</p>
                    </div>
                  </div>
                  {item.done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Clock className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Messages from Loved Ones */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-2xs">
            <h3 className="text-base font-black text-[#0b1c30] flex items-center gap-2 mb-4">
              <MessageSquare className="w-5 h-5 text-pink-500" />
              <span>Messages from Your Family</span>
            </h3>

            <div className="space-y-3">
              {familyMessages.map((msg) => (
                <div key={msg.id} className="p-4 rounded-2xl bg-pink-50/50 border border-pink-200">
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-xs text-slate-900">
                      {msg.authorName} ({msg.relation})
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">{msg.timeFormatted}</span>
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed font-medium">"{msg.message}"</p>
                  {msg.photoUrl && (
                    <img
                      src={msg.photoUrl}
                      alt="Family card"
                      className="mt-2.5 rounded-xl h-28 w-full object-cover border border-pink-200"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Privacy Notice for Patient */}
        <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 text-xs text-purple-900 flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-purple-700 shrink-0" />
          <span>
            <strong>Your Privacy is Guaranteed:</strong> The overhead camera telemetry protects your visual privacy with automated blur masking for all non-clinical observers.
          </span>
        </div>
      </ScrollView>
    </div>
  );
};
