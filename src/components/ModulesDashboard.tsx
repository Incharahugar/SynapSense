import React, { useState } from 'react';
import { Patient, UserRole, NeuroModuleKey, PatientMovement, TimelineEvent, ClinicalAlert } from '../types';
import { NEURO_MODULES_METADATA, ROLE_PERMISSIONS, INITIAL_PATIENT_MOVEMENTS } from '../data/mockData';
import { ComaCareDocModule } from './modules/ComaCareDocModule';
import { 
  Brain, 
  Activity, 
  ChevronRight, 
  Sparkles, 
  CheckCircle, 
  Clock, 
  Sliders, 
  ShieldCheck, 
  Zap, 
  Heart, 
  AlertCircle,
  Play,
  RotateCcw,
  Volume2,
  Mic,
  Eye,
  Thermometer,
  Layers
} from 'lucide-react';

interface ModulesDashboardProps {
  patient: Patient;
  currentRole: UserRole;
  patientMovements?: PatientMovement[];
  onTriggerMotion?: (movement: Partial<PatientMovement>) => void;
  onAddTimelineEvent?: (event: TimelineEvent) => void;
  onSendNotification?: (alert: Partial<ClinicalAlert>) => void;
  onOpenModuleModal?: (moduleKey: NeuroModuleKey) => void;
}

export const ModulesDashboard: React.FC<ModulesDashboardProps> = ({
  patient,
  currentRole,
  patientMovements = INITIAL_PATIENT_MOVEMENTS,
  onTriggerMotion = () => {},
  onAddTimelineEvent = () => {},
  onSendNotification = () => {},
  onOpenModuleModal,
}) => {
  const [selectedModuleKey, setSelectedModuleKey] = useState<NeuroModuleKey>('doc_coma');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  // Interactive module states
  // 1. DoC / Coma CRS-R state
  const [crsScores, setCrsScores] = useState({
    auditory: 2,
    visual: 2,
    motor: 3,
    oromotor: 1,
    communication: 1,
    arousal: 3,
  });

  // 2. Stroke NIHSS state
  const [nihssItems, setNihssItems] = useState({
    loc: 0,
    gaze: 0,
    visual: 0,
    facial: 1,
    leftArm: 1,
    rightArm: 0,
    leftLeg: 1,
    rightLeg: 0,
    ataxia: 0,
    sensory: 0,
    language: 1,
    dysarthria: 1,
  });

  // 3. Speech live test state
  const [isMicTesting, setIsMicTesting] = useState(false);
  const [speechDecibel, setSpeechDecibel] = useState(64);
  const [speechClarity, setSpeechClarity] = useState(78);

  // 4. Cognitive MoCA state
  const [mocaScores, setMocaScores] = useState({
    visuospatial: 4,
    naming: 3,
    attention: 5,
    language: 2,
    abstraction: 2,
    delayedRecall: 3,
    orientation: 6,
  });

  // 5. Dementia state
  const [cmaiScore, setCmaiScore] = useState(28);
  const [bedExitArmed, setBedExitArmed] = useState(true);
  const [circadianLight, setCircadianLight] = useState<'Day (6500K)' | 'Evening (3000K)' | 'Night (2200K)'>('Day (6500K)');

  // 6. Epilepsy state
  const [eegRunning, setEegRunning] = useState(true);
  const [seizureAlertTriggered, setSeizureAlertTriggered] = useState(false);

  // 7. TBI GCS state
  const [gcsEyes, setGcsEyes] = useState(4);
  const [gcsVerbal, setGcsVerbal] = useState(4);
  const [gcsMotor, setGcsMotor] = useState(6);
  const [icpValue, setIcpValue] = useState(11);

  // 8. Parkinson's Tap Test state
  const [tapCount, setTapCount] = useState(0);
  const [tapTestRunning, setTapTestRunning] = useState(false);
  const [tapTimeLeft, setTapTimeLeft] = useState(10);
  const [lastTapResult, setLastTapResult] = useState<number | null>(42);

  // 9. MS 9-Hole Peg Test state
  const [msEdss, setMsEdss] = useState(3.5);
  const [pegboardTime, setPegboardTime] = useState(26.4);

  const permissions = ROLE_PERMISSIONS[currentRole];

  // Calculate CRS-R total
  const crsTotal = (Object.values(crsScores) as number[]).reduce((a, b) => a + b, 0);
  const crsConsciousnessState = 
    crsTotal >= 18 ? 'Emerged from Minimally Conscious (EMCS)' :
    crsTotal >= 10 ? 'Minimally Conscious State Plus (MCS+)' :
    crsTotal >= 6 ? 'Minimally Conscious State Minus (MCS-)' : 'Vegetative State / UWS';

  // Calculate NIHSS total
  const nihssTotal = (Object.values(nihssItems) as number[]).reduce((a, b) => a + b, 0);

  // Calculate MoCA total
  const mocaTotal = (Object.values(mocaScores) as number[]).reduce((a, b) => a + b, 0);

  // Calculate GCS total
  const gcsTotal = gcsEyes + gcsVerbal + gcsMotor;

  // Tap test handler
  const handleFingertap = () => {
    if (!tapTestRunning) {
      setTapTestRunning(true);
      setTapCount(1);
      setTapTimeLeft(10);
      const timer = setInterval(() => {
        setTapTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            setTapTestRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setTapCount(prev => prev + 1);
    }
  };

  const selectedModule = NEURO_MODULES_METADATA.find(m => m.key === selectedModuleKey) || NEURO_MODULES_METADATA[0];

  return (
    <div className="w-full flex flex-col gap-5">
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight">9 Specialized Neuro Modules</h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-[#00478d]">
              Clinical Protocols
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">Standardized neurological assessment tools & continuous diagnostic telemetry</p>
        </div>
      </div>

      {/* 9 Modules Horizontal Tabs / Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-9 gap-2">
        {NEURO_MODULES_METADATA.map((mod) => {
          const isSelected = mod.key === selectedModuleKey;
          return (
            <button
              key={mod.key}
              onClick={() => setSelectedModuleKey(mod.key)}
              className={`p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                isSelected
                  ? 'bg-[#00478d] text-white border-[#00478d] shadow-md scale-[1.02]'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#00478d]/40 hover:bg-blue-50/30'
              }`}
            >
              <div className="flex items-center justify-between w-full mb-1.5">
                <span className="material-symbols-outlined text-[20px]">{mod.icon}</span>
                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                }`}>
                  {mod.key.toUpperCase().slice(0, 4)}
                </span>
              </div>
              <div>
                <div className="font-bold text-xs leading-tight line-clamp-1">{mod.shortName}</div>
                <div className={`text-[10px] line-clamp-1 mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-500'}`}>
                  {mod.category}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Module Deep Interactive Workspace */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-2xl p-5 sm:p-7 shadow-xs">
        {/* Module Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-slate-100 mb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#00478d] flex items-center justify-center border border-blue-200">
              <span className="material-symbols-outlined text-2xl">{selectedModule.icon}</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-[#0b1c30]">{selectedModule.name}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#E7F3F0] text-[#13735D] border border-[#BDE3D8]">
                  {selectedModule.statusBadge}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{selectedModule.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 font-medium">Assigned to: <strong className="text-slate-700">{patient.name}</strong></span>
          </div>
        </div>

        {/* 1. MODULE: DoC / Coma Care */}
        {selectedModuleKey === 'doc_coma' && (
          <ComaCareDocModule
            patient={patient}
            currentRole={currentRole}
            patientMovements={patientMovements}
            onTriggerMotion={onTriggerMotion}
            onAddTimelineEvent={onAddTimelineEvent}
            onSendNotification={onSendNotification}
          />
        )}

        {/* 2. MODULE: Stroke */}
        {selectedModuleKey === 'stroke' && (
          <div className="space-y-6">
            <div className="bg-blue-50/50 border border-blue-200 rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-blue-950 text-sm">National Institutes of Health Stroke Scale (NIHSS)</h4>
                <span className="text-base font-bold font-mono text-[#00478d] bg-white px-3 py-1 rounded-lg border border-blue-200 shadow-xs">
                  Score: {nihssTotal} / 42 ({nihssTotal === 0 ? 'No Stroke' : nihssTotal <= 4 ? 'Minor Stroke' : nihssTotal <= 15 ? 'Moderate Stroke' : 'Severe Stroke'})
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">1a. Level of Consciousness</label>
                  <select
                    value={nihssItems.loc}
                    onChange={(e) => setNihssItems({ ...nihssItems, loc: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs"
                  >
                    <option value={0}>0 - Alert, keenly responsive</option>
                    <option value={1}>1 - Not alert, arousable minor</option>
                    <option value={2}>2 - Repeated stimulation needed</option>
                    <option value={3}>3 - Unresponsive / Reflexive</option>
                  </select>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">4. Facial Palsy</label>
                  <select
                    value={nihssItems.facial}
                    onChange={(e) => setNihssItems({ ...nihssItems, facial: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs"
                  >
                    <option value={0}>0 - Normal symmetrical</option>
                    <option value={1}>1 - Minor paralysis (nasolabial flat)</option>
                    <option value={2}>2 - Partial lower face paralysis</option>
                    <option value={3}>3 - Complete unilateral palsy</option>
                  </select>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">5a. Left Arm Motor Drift</label>
                  <select
                    value={nihssItems.leftArm}
                    onChange={(e) => setNihssItems({ ...nihssItems, leftArm: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs"
                  >
                    <option value={0}>0 - No drift for 10 sec</option>
                    <option value={1}>1 - Drift before 10 sec, no fall</option>
                    <option value={2}>2 - Falls to bed before 10 sec</option>
                    <option value={3}>3 - No effort against gravity</option>
                    <option value={4}>4 - No movement</option>
                  </select>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">10. Dysarthria / Slurred Speech</label>
                  <select
                    value={nihssItems.dysarthria}
                    onChange={(e) => setNihssItems({ ...nihssItems, dysarthria: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 text-xs"
                  >
                    <option value={0}>0 - Normal articulation</option>
                    <option value={1}>1 - Mild-to-moderate slurring</option>
                    <option value={2}>2 - Severe, unintelligible/mute</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. MODULE: Speech */}
        {selectedModuleKey === 'speech' && (
          <div className="space-y-6">
            <div className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-4">
              <h4 className="font-bold text-emerald-950 text-sm mb-2 flex items-center gap-2">
                <Mic className="w-4 h-4 text-emerald-700" />
                Acoustic Dysarthria & Intelligibility Analyzer
              </h4>
              <p className="text-xs text-slate-600 mb-4">Live voice assessment measuring formant stability, vowel prolongation, and phonation decibels.</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white p-4 rounded-lg border border-slate-200 text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase block mb-1">Acoustic Clarity</span>
                  <span className="text-2xl font-bold font-mono text-emerald-700">{speechClarity}%</span>
                  <div className="mt-2 w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-500 h-full" style={{ width: `${speechClarity}%` }}></div>
                  </div>
                </div>

                <div className="bg-white p-4 rounded-lg border border-slate-200 text-center">
                  <span className="text-xs font-bold text-slate-500 uppercase block mb-1">Peak Audio Level</span>
                  <span className="text-2xl font-bold font-mono text-slate-800">{speechDecibel} dB</span>
                  <span className="text-[11px] text-slate-400 block mt-1">Normal conversation: 60-70 dB</span>
                </div>

                <div className="bg-white p-4 rounded-lg border border-slate-200 flex flex-col justify-center items-center">
                  <button
                    onClick={() => {
                      setIsMicTesting(!isMicTesting);
                      if (!isMicTesting) {
                        setSpeechClarity(Math.round(75 + Math.random() * 10));
                        setSpeechDecibel(Math.round(62 + Math.random() * 8));
                      }
                    }}
                    className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 transition-all ${
                      isMicTesting
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-emerald-700 text-white hover:bg-emerald-800'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    <span>{isMicTesting ? 'Recording Phonation...' : 'Start Voice Test'}</span>
                  </button>
                  <span className="text-[10px] text-slate-400 mt-1.5">Pronounce sustained /a/ for 5 seconds</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. MODULE: Cognitive Screen */}
        {selectedModuleKey === 'cognitive' && (
          <div className="space-y-6">
            <div className="bg-purple-50/50 border border-purple-200 rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-purple-950 text-sm">Montreal Cognitive Assessment (MoCA)</h4>
                <span className="text-base font-bold font-mono text-purple-800 bg-white px-3 py-1 rounded-lg border border-purple-200">
                  MoCA Score: {mocaTotal} / 30 ({mocaTotal >= 26 ? 'Normal' : 'Mild Cognitive Impairment'})
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">Visuospatial / Executive (5)</label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={mocaScores.visuospatial}
                    onChange={(e) => setMocaScores({ ...mocaScores, visuospatial: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-mono text-sm font-bold"
                  />
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">Attention & Digits (6)</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={mocaScores.attention}
                    onChange={(e) => setMocaScores({ ...mocaScores, attention: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-mono text-sm font-bold"
                  />
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">Delayed Recall (5)</label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={mocaScores.delayedRecall}
                    onChange={(e) => setMocaScores({ ...mocaScores, delayedRecall: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-mono text-sm font-bold"
                  />
                </div>
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">Orientation (6)</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    value={mocaScores.orientation}
                    onChange={(e) => setMocaScores({ ...mocaScores, orientation: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-1.5 font-mono text-sm font-bold"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. MODULE: Dementia */}
        {selectedModuleKey === 'dementia' && (
          <div className="space-y-6">
            <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-4">
              <h4 className="font-bold text-amber-950 text-sm mb-3">Dementia & Delirium Environmental Controls</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">Bed Exit Sensor Safety</span>
                  <button
                    onClick={() => setBedExitArmed(!bedExitArmed)}
                    className={`w-full py-2 rounded font-bold transition-all ${
                      bedExitArmed ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {bedExitArmed ? 'ARMED & MONITORING' : 'DISARMED (Manual Care)'}
                  </button>
                  <p className="text-[10px] text-slate-400 mt-1">Triggers nurse dispatch if patient leaves mattress.</p>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">Circadian Dynamic Lighting</span>
                  <select
                    value={circadianLight}
                    onChange={(e: any) => setCircadianLight(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-xs font-bold"
                  >
                    <option value="Day (6500K)">Day Spectrum (6500K Blue-Enriched)</option>
                    <option value="Evening (3000K)">Evening Warm (3000K Calming)</option>
                    <option value="Night (2200K)">Night Red/Amber (Melatonin Preserve)</option>
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">Prevents evening sundowning agitation.</p>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">Cohen-Mansfield Agitation (CMAI)</span>
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xl font-bold font-mono text-amber-900">{cmaiScore} / 203</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">Calm</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. MODULE: Epilepsy */}
        {selectedModuleKey === 'epilepsy' && (
          <div className="space-y-6">
            <div className="bg-rose-50/50 border border-rose-200 rounded-xl p-4">
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-bold text-rose-950 text-sm flex items-center gap-2">
                  <Zap className="w-4 h-4 text-rose-700" />
                  Video-EEG Continuous Telemetry Synchronizer
                </h4>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  No Ictal Spikes Active
                </span>
              </div>

              {/* Simulated 8-channel EEG wave display */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[10px] text-emerald-400 space-y-2">
                <div className="flex justify-between text-slate-500 text-[9px] border-b border-slate-800 pb-1">
                  <span>FP1-F7 (Frontal L)</span>
                  <span>F7-T3 (Temporal L)</span>
                  <span>T3-T5 (Post-Temporal L)</span>
                  <span>T5-O1 (Occipital L)</span>
                </div>
                {/* Visual waves */}
                <div className="h-16 flex items-center justify-between gap-1 overflow-hidden opacity-90">
                  {[...Array(40)].map((_, i) => (
                    <div
                      key={i}
                      className="w-1.5 bg-emerald-500 rounded-full transition-all duration-150"
                      style={{
                        height: `${20 + Math.sin(i * 0.5 + Date.now() / 200) * 15 + Math.random() * 10}px`,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-3 flex justify-between items-center text-xs">
                <span className="text-slate-600">Emergency Abort Rx: <strong>Lorazepam 2mg IV PUSH PRN</strong> for seizure &gt; 3 min</span>
                <button
                  onClick={() => alert("Emergency Seizure Protocol Initiated: Attending Neurologist & RRT Dispatched!")}
                  className="px-3 py-1.5 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs"
                >
                  Log Ictal Event / Alert Team
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 7. MODULE: TBI */}
        {selectedModuleKey === 'tbi' && (
          <div className="space-y-6">
            <div className="bg-cyan-50/50 border border-cyan-200 rounded-xl p-4">
              <h4 className="font-bold text-cyan-950 text-sm mb-3">Traumatic Brain Injury & Intracranial Dynamics</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">Glasgow Coma Scale: {gcsTotal} / 15</label>
                  <div className="space-y-1 text-[11px] text-slate-600">
                    <div>Eye Opening: E{gcsEyes}/4</div>
                    <div>Verbal Response: V{gcsVerbal}/5</div>
                    <div>Motor Response: M{gcsMotor}/6</div>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">Intracranial Pressure (ICP)</label>
                  <div className="flex justify-between items-center">
                    <span className="text-xl font-bold font-mono text-cyan-900">{icpValue} mmHg</span>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Safe (&lt;15)</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={25}
                    value={icpValue}
                    onChange={(e) => setIcpValue(Number(e.target.value))}
                    className="w-full mt-2 accent-cyan-700"
                  />
                </div>

                <div className="bg-white p-3 rounded-lg border border-slate-200">
                  <label className="font-bold text-slate-800 block mb-1">Automated Pupillometry</label>
                  <div className="flex justify-around items-center pt-1 text-center font-bold">
                    <div>
                      <span className="block text-[10px] text-slate-400">Left Eye</span>
                      <span className="text-sm text-slate-800 font-mono">3.1 mm (Brisk)</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Right Eye</span>
                      <span className="text-sm text-slate-800 font-mono">3.0 mm (Brisk)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 8. MODULE: Parkinson's */}
        {selectedModuleKey === 'parkinsons' && (
          <div className="space-y-6">
            <div className="bg-teal-50/50 border border-teal-200 rounded-xl p-4">
              <h4 className="font-bold text-teal-950 text-sm mb-3">Parkinson's Motor Assessment & 10-Second Fingertap Test</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Interactive tap test */}
                <div className="bg-white p-4 rounded-xl border border-slate-200 text-center flex flex-col justify-between">
                  <div>
                    <span className="font-bold text-slate-800 block">Finger-Tapping Bradykinesia Test</span>
                    <p className="text-[10px] text-slate-400">Tap button repeatedly to measure tap cadence.</p>
                  </div>
                  
                  <div className="my-3">
                    <div className="text-2xl font-bold font-mono text-teal-800">{tapCount} taps</div>
                    <div className="text-[11px] text-slate-500">
                      {tapTestRunning ? `Time remaining: ${tapTimeLeft}s` : `Last Score: ${lastTapResult} taps/10s`}
                    </div>
                  </div>

                  <button
                    onClick={handleFingertap}
                    className="w-full py-2.5 rounded-lg bg-teal-700 text-white font-bold hover:bg-teal-800 active:scale-95 transition-all shadow-xs"
                  >
                    {tapTestRunning ? 'TAP HERE FAST!' : 'Start 10s Tap Test'}
                  </button>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">Tremor Frequency Tracker</span>
                  <div className="text-2xl font-bold font-mono text-slate-800 mt-2">4.6 Hz</div>
                  <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-bold inline-block mt-1">
                    Classic Pill-Rolling Resting Tremor
                  </span>
                  <p className="text-[11px] text-slate-400 mt-2">Measured via accelerometer sensor #3.</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">MDS-UPDRS Motor Subscore</span>
                  <div className="text-2xl font-bold font-mono text-teal-800 mt-2">18 / 132</div>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold inline-block mt-1">
                    Good Levodopa Response
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 9. MODULE: MS */}
        {selectedModuleKey === 'ms' && (
          <div className="space-y-6">
            <div className="bg-orange-50/50 border border-orange-200 rounded-xl p-4">
              <h4 className="font-bold text-orange-950 text-sm mb-3">Multiple Sclerosis Functional Metrics</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">Expanded Disability Status (EDSS)</span>
                  <div className="text-2xl font-bold font-mono text-orange-800">{msEdss} / 10.0</div>
                  <p className="text-[11px] text-slate-500 mt-1">Moderate disability in one functional system; fully ambulatory.</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">9-Hole Peg Test (Dexterity)</span>
                  <div className="text-2xl font-bold font-mono text-slate-800">{pegboardTime} sec</div>
                  <p className="text-[11px] text-slate-400 mt-1">Dominant right hand placement time.</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200">
                  <span className="font-bold text-slate-800 block mb-1">Uhthoff's Phenomenon Thermal Guard</span>
                  <div className="flex items-center gap-2 mt-2">
                    <Thermometer className="w-5 h-5 text-emerald-600" />
                    <div>
                      <div className="text-sm font-bold text-slate-800 font-mono">68.2°F (20.1°C)</div>
                      <span className="text-[10px] text-emerald-700 font-bold">Optimal neuro-conduction range</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
