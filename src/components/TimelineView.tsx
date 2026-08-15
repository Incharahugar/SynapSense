import React, { useState } from 'react';
import { TimelineEvent, EventCategory, UserRole } from '../types';
import { ROLE_PERMISSIONS } from '../data/mockData';
import { 
  Calendar, 
  Search, 
  Filter, 
  Eye, 
  EyeOff, 
  Plus, 
  Pill, 
  Activity, 
  Camera, 
  Heart, 
  UserCheck, 
  AlertOctagon, 
  FileText, 
  Check, 
  Clock, 
  Lock,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';

interface TimelineViewProps {
  events: TimelineEvent[];
  currentRole: UserRole;
  onOpenAddNote: () => void;
  onSelectEventDetail?: (event: TimelineEvent) => void;
}

export const TimelineView: React.FC<TimelineViewProps> = ({
  events,
  currentRole,
  onOpenAddNote,
  onSelectEventDetail,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedDate, setSelectedDate] = useState<string>('Oct 24, 2023');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [unmaskedSnaps, setUnmaskedSnaps] = useState<Record<string, boolean>>({});
  const [expandedEventId, setExpandedEventId] = useState<string | null>(null);

  const permissions = ROLE_PERMISSIONS[currentRole];

  const categories: { label: string; value: string; count?: number }[] = [
    { label: 'All Events', value: 'ALL' },
    { label: 'Critical', value: 'CRITICAL' },
    { label: 'Routine', value: 'ROUTINE' },
    { label: 'Observation', value: 'OBSERVATION' },
    { label: 'Clinical', value: 'CLINICAL' },
    { label: 'Family', value: 'FAMILY' },
  ];

  const toggleSnapMask = (eventId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!permissions.canUnmaskRawSnaps) {
      alert("Family/Patient accounts use automated privacy masking on raw bedside camera snaps to protect patient dignity. Clinicians can view full visual records.");
      return;
    }
    setUnmaskedSnaps(prev => ({
      ...prev,
      [eventId]: !prev[eventId]
    }));
  };

  const filteredEvents = events.filter(evt => {
    const matchesCategory = selectedCategory === 'ALL' || evt.category === selectedCategory;
    const matchesDate = selectedDate === 'ALL' || evt.dateFormatted === selectedDate;
    const matchesSearch = 
      searchQuery === '' ||
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (evt.authorName && evt.authorName.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesCategory && matchesDate && matchesSearch;
  });

  const getCategoryBadge = (category: EventCategory) => {
    switch (category) {
      case 'CRITICAL':
        return (
          <span className="bg-[#ba1a1a] text-white px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase font-mono">
            CRITICAL
          </span>
        );
      case 'ROUTINE':
        return (
          <span className="bg-[#E7F3F0] text-[#13735D] px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase font-mono border border-[#BDE3D8]">
            ROUTINE
          </span>
        );
      case 'OBSERVATION':
        return (
          <span className="bg-[#d3e4fe] text-[#00478d] px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase font-mono">
            OBSERVATION
          </span>
        );
      case 'CLINICAL':
        return (
          <span className="bg-purple-100 text-purple-800 px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase font-mono border border-purple-200">
            CLINICAL NOTE
          </span>
        );
      case 'FAMILY':
        return (
          <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase font-mono border border-amber-200">
            FAMILY VISIT
          </span>
        );
      default:
        return (
          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] font-bold tracking-wider uppercase font-mono">
            {category}
          </span>
        );
    }
  };

  const getTimelineIcon = (evt: TimelineEvent) => {
    if (evt.category === 'CRITICAL') {
      return (
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-[#ffdad6] text-[#93000a] flex items-center justify-center border-2 border-white z-10 shadow-xs">
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            monitor_heart
          </span>
        </div>
      );
    }

    if (evt.title.includes('Provider Visit') || evt.movementDetails?.movementNature === 'Provider Visit') {
      return (
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center border-2 border-white z-10 shadow-xs">
          <UserCheck className="w-5 h-5 text-teal-700" />
        </div>
      );
    }

    if (evt.title.includes('Assisted') || evt.movementDetails?.movementNature === 'Assisted / Provider-Induced') {
      return (
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center border-2 border-white z-10 shadow-xs">
          <ShieldAlert className="w-5 h-5 text-amber-700" />
        </div>
      );
    }

    if (evt.category === 'OBSERVATION') {
      return (
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-[#d9e5e2] text-[#3e4947] flex items-center justify-center border-2 border-white z-10 shadow-xs">
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            photo_camera
          </span>
        </div>
      );
    }

    if (evt.medicationDetails) {
      return (
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-[#d3e4fe] text-[#00478d] flex items-center justify-center border-2 border-white z-10 shadow-xs">
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            pill
          </span>
        </div>
      );
    }

    if (evt.vitals) {
      return (
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-[#d3e4fe] text-[#00478d] flex items-center justify-center border-2 border-white z-10 shadow-xs">
          <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>
            favorite
          </span>
        </div>
      );
    }

    if (evt.category === 'FAMILY') {
      return (
        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center border-2 border-white z-10 shadow-xs">
          <span className="material-symbols-outlined text-[20px]">group</span>
        </div>
      );
    }

    return (
      <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-[#d3e4fe] text-[#00478d] flex items-center justify-center border-2 border-white z-10 shadow-xs">
        <span className="material-symbols-outlined text-[20px]">description</span>
      </div>
    );
  };

  return (
    <section className="w-full flex flex-col gap-4">
      {/* Timeline Title & Controls Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight">Today's Timeline</h2>
          <p className="text-xs text-slate-500 font-medium">Categorized physiological alerts, snap observations & clinical logs</p>
        </div>

        {/* Date Selector */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#c2c6d4]/80 text-[#0b1c30] text-xs font-semibold shadow-xs">
            <span className="material-symbols-outlined text-[18px] text-[#00478d]">calendar_today</span>
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent outline-hidden font-bold cursor-pointer"
            >
              <option value="Oct 24, 2023">Oct 24, 2023 (Today)</option>
              <option value="Oct 23, 2023">Oct 23, 2023 (Yesterday)</option>
              <option value="ALL">All Recorded Dates</option>
            </select>
          </div>

          <button
            onClick={onOpenAddNote}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00478d] text-white text-xs font-bold hover:bg-[#005eb8] transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Event</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-3 shadow-xs space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search timeline events, meds, symptoms, staff..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg outline-hidden focus:border-[#00478d] focus:bg-white transition-all text-slate-800"
            />
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => setSelectedCategory(cat.value)}
              className={`px-3 py-1 rounded-full font-bold whitespace-nowrap transition-all text-[11px] ${
                selectedCategory === cat.value
                  ? 'bg-[#00478d] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Timeline Card Container */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-4 sm:p-6 shadow-xs">
        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Clock className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="font-semibold text-slate-700">No timeline events found</p>
            <p className="text-xs text-slate-400 mt-1">Try changing the date or category filter</p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredEvents.map((evt, index) => {
              const isLast = index === filteredEvents.length - 1;
              const isCritical = evt.category === 'CRITICAL';
              const isSnap = evt.category === 'OBSERVATION' && evt.snapDetails;
              const isUnmasked = unmaskedSnaps[evt.id] || false;

              return (
                <div key={evt.id} className="relative pl-12 timeline-event group">
                  {/* Vertical timeline line */}
                  {!isLast && (
                    <div 
                      className="absolute left-[19px] top-[24px] bottom-[-28px] w-[2px] bg-[#00478d]/30 group-hover:bg-[#00478d]/60 transition-colors"
                      style={{ zIndex: 0 }}
                    />
                  )}

                  {/* Icon Circle */}
                  {getTimelineIcon(evt)}

                  {/* Event Content Box */}
                  <div 
                    onClick={() => setExpandedEventId(expandedEventId === evt.id ? null : evt.id)}
                    className={`bg-white rounded-lg p-4 shadow-xs transition-all cursor-pointer hover:shadow-md ${
                      isCritical
                        ? 'border-l-4 border-l-[#ba1a1a] border-t border-r border-b border-slate-200 bg-rose-50/20'
                        : 'border border-[#c2c6d4]/70 hover:border-[#00478d]/60'
                    }`}
                  >
                    {/* Timestamp & Category Badge */}
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-mono text-xs font-bold text-slate-500 tracking-tight">
                        {evt.timeFormatted} <span className="text-[10px] text-slate-400 font-sans">• {evt.dateFormatted}</span>
                      </span>
                      {getCategoryBadge(evt.category)}
                    </div>

                    {/* Title */}
                    <h4 className="text-base font-bold text-[#0b1c30] mb-1">
                      {evt.title}
                    </h4>

                    {/* Description */}
                    <p className="text-sm text-[#424752] leading-relaxed">
                      {evt.description}
                    </p>

                    {/* Observation Snap Review image card if present */}
                    {isSnap && evt.snapDetails && (
                      <div className="mt-3">
                        <div className="w-full h-40 rounded-lg bg-[#eff4ff] border border-[#c2c6d4] relative overflow-hidden flex items-center justify-center group/snap">
                          {isUnmasked && evt.snapDetails.imageUrl ? (
                            <img
                              src={evt.snapDetails.imageUrl}
                              alt="Bedside Snap Review"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center text-slate-400 gap-1.5 p-4 text-center">
                              <span className="material-symbols-outlined text-4xl text-slate-400">
                                visibility_off
                              </span>
                              <span className="text-xs font-semibold text-slate-600">Privacy Mask Enabled</span>
                              <span className="text-[10px] text-slate-400 max-w-xs">
                                {permissions.canUnmaskRawSnaps 
                                  ? 'Click toggle button below to inspect raw observation frame.'
                                  : 'Protected clinical privacy feed.'}
                              </span>
                            </div>
                          )}

                          {/* Snap Tag */}
                          <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-xs text-[#0b1c30] text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-slate-200 shadow-xs">
                            {evt.snapDetails.snapNumber}
                          </div>

                          {/* Privacy Toggle Button */}
                          <button
                            onClick={(e) => toggleSnapMask(evt.id, e)}
                            className="absolute bottom-2 right-2 px-2.5 py-1 rounded bg-white/95 hover:bg-white text-slate-800 text-xs font-semibold flex items-center gap-1.5 shadow-sm border border-slate-200 transition-all active:scale-95"
                          >
                            {isUnmasked ? (
                              <>
                                <EyeOff className="w-3.5 h-3.5 text-slate-600" />
                                <span>Mask View</span>
                              </>
                            ) : (
                              <>
                                <Eye className="w-3.5 h-3.5 text-[#00478d]" />
                                <span>{permissions.canUnmaskRawSnaps ? 'Reveal Snap' : 'Privacy Locked'}</span>
                              </>
                            )}
                          </button>
                        </div>

                        {/* Snap Neuro Metrics */}
                        <div className="mt-2 grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px] bg-slate-50 p-2 rounded border border-slate-100 text-slate-600">
                          <div><strong className="text-slate-700">Posture:</strong> {evt.snapDetails.posture}</div>
                          <div><strong className="text-slate-700">Gaze:</strong> {evt.snapDetails.gazeDirection}</div>
                          <div><strong className="text-slate-700">Movement:</strong> {evt.snapDetails.movementDetected ? 'Active (Restless)' : 'None (Calm)'}</div>
                        </div>
                      </div>
                    )}

                    {/* Vitals Data 3-column Grid (matching design) */}
                    {evt.vitals && (
                      <div className="grid grid-cols-3 gap-2 mt-3">
                        {evt.vitals.bp && (
                          <div className="bg-[#f8f9ff] p-2.5 rounded border border-[#c2c6d4]/60 text-center">
                            <span className="block text-[10px] font-bold text-[#424752] uppercase tracking-wider">BP</span>
                            <span className="text-base font-bold font-mono text-slate-900">{evt.vitals.bp}</span>
                          </div>
                        )}
                        {evt.vitals.hr && (
                          <div className="bg-[#f8f9ff] p-2.5 rounded border border-[#c2c6d4]/60 text-center">
                            <span className="block text-[10px] font-bold text-[#424752] uppercase tracking-wider">HR</span>
                            <span className="text-base font-bold font-mono text-slate-900">
                              {evt.vitals.hr} <span className="text-xs font-normal">bpm</span>
                            </span>
                          </div>
                        )}
                        {evt.vitals.spo2 && (
                          <div className="bg-[#f8f9ff] p-2.5 rounded border border-[#c2c6d4]/60 text-center">
                            <span className="block text-[10px] font-bold text-[#424752] uppercase tracking-wider">SpO2</span>
                            <span className="text-base font-bold font-mono text-slate-900">{evt.vitals.spo2}%</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Medication Details if applicable */}
                    {evt.medicationDetails && (
                      <div className="mt-3 flex items-center justify-between bg-emerald-50/50 p-2.5 rounded border border-emerald-200 text-xs">
                        <div>
                          <span className="font-bold text-emerald-900">{evt.medicationDetails.drugName}</span>
                          <span className="text-emerald-700 ml-2">({evt.medicationDetails.dosage} • {evt.medicationDetails.route})</span>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                          {evt.medicationDetails.status}
                        </span>
                      </div>
                    )}

                    {/* Motion & Proximity Details if applicable */}
                    {evt.movementDetails && (
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            evt.movementDetails.movementNature === 'Provider Visit'
                              ? 'bg-teal-100 text-teal-900 border border-teal-200'
                              : evt.movementDetails.movementNature === 'Assisted / Provider-Induced'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                          }`}>
                            {evt.movementDetails.movementNature}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                            Pose: {evt.movementDetails.poseClassification}
                          </span>
                          {evt.movementDetails.proximityDistanceMeters && (
                            <span className="text-[10px] font-mono text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                              Proximity: {evt.movementDetails.proximityDistanceMeters.toFixed(1)}m
                            </span>
                          )}
                        </div>
                        {evt.movementDetails.intensity !== undefined && (
                          <span className="font-mono text-xs font-bold text-slate-700">
                            Intensity: {evt.movementDetails.intensity}%
                          </span>
                        )}
                      </div>
                    )}

                    {/* Author & Signature footer */}
                    {evt.authorName && (
                      <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
                        <span>Logged by: <strong className="text-slate-600 font-semibold">{evt.authorName}</strong></span>
                        <span className="text-[10px] uppercase font-mono tracking-wider">{evt.id}</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
