import React, { useState, useEffect, useRef } from 'react';
import { Patient, UserRole, TimelineEvent, ClinicalAlert, PatientMovement } from '../../types';
import { 
  Brain, 
  Activity, 
  Camera, 
  Sparkles, 
  Bell, 
  Play, 
  RotateCcw, 
  CheckCircle, 
  AlertCircle, 
  Eye, 
  Hand, 
  Flame, 
  TrendingUp, 
  Clock, 
  ShieldCheck, 
  Sliders, 
  Zap, 
  Layers, 
  CheckCircle2, 
  Info,
  Maximize2,
  Volume2,
  RefreshCw,
  Send,
  Users,
  ShieldAlert,
  Crosshair,
  UserCheck,
  UserX,
  Radio,
  Footprints,
  AlertTriangle,
  Compass
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  ReferenceLine,
  ReferenceDot,
  BarChart,
  Bar,
  Cell
} from 'recharts';

interface ComaCareDocModuleProps {
  patient: Patient;
  currentRole: UserRole;
  patientMovements: PatientMovement[];
  onTriggerMotion: (movement: Partial<PatientMovement>) => void;
  onAddTimelineEvent: (event: TimelineEvent) => void;
  onSendNotification: (alert: Partial<ClinicalAlert>) => void;
}

export const ComaCareDocModule: React.FC<ComaCareDocModuleProps> = ({
  patient,
  currentRole,
  patientMovements,
  onTriggerMotion,
  onAddTimelineEvent,
  onSendNotification,
}) => {
  // Active Filter for 24h Graph & Movement Types
  const [selectedBodyPartFilter, setSelectedBodyPartFilter] = useState<string>('ALL');
  const [selectedNatureFilter, setSelectedNatureFilter] = useState<'ALL' | 'SPONTANEOUS' | 'ASSISTED' | 'VISITS'>('ALL');
  const [graphViewMode, setGraphViewMode] = useState<'hourly' | 'individual'>('hourly');

  // Object Differentiation & Contextual Proximity Controls
  const [simZoneLocation, setSimZoneLocation] = useState<'Inside Bed Zone' | 'Outside Bed Zone (Ignored)'>('Inside Bed Zone');
  const [simPose, setSimPose] = useState<'Horizontal (Patient)' | 'Vertical (Staff)' | 'Both (Staff Bedside)'>('Horizontal (Patient)');
  const [simProximityMeters, setSimProximityMeters] = useState<number>(0.8);
  const [showBedZoneOverlay, setShowBedZoneOverlay] = useState<boolean>(true);

  // Simulation & Detection Controls
  const [simIntensity, setSimIntensity] = useState<number>(82);
  const [simBodyPart, setSimBodyPart] = useState<string>('Right Hand / Digits');
  const [simTriggerType, setSimTriggerType] = useState<'Camera AI' | 'Optical Flow' | 'Pose Velocity'>('Camera AI');
  const [isAutoMonitoring, setIsAutoMonitoring] = useState<boolean>(false);
  const [lastDetectedToast, setLastDetectedToast] = useState<{
    time: string;
    bodyPart: string;
    intensity: number;
    snapNumber?: string;
    roles: string[];
    nature: 'Spontaneous Patient Movement' | 'Assisted / Provider-Induced' | 'Provider Visit' | 'Suppressed (Outside Zone)';
    isInteractionMode?: boolean;
    proximity?: number;
    message: string;
  } | null>(null);

  // Live Optical Flow Simulation State for Camera Feed
  const [isCameraActive, setIsCameraActive] = useState<boolean>(true);
  const [motionBoxVisible, setMotionBoxVisible] = useState<boolean>(false);
  const [opticalFlowMagnitude, setOpticalFlowMagnitude] = useState<number>(18);
  const [motionDetectedSource, setMotionDetectedSource] = useState<'patient' | 'staff' | 'outside'>('patient');

  // Computed Proximity Interaction Mode State
  const isInteractionModeActive = 
    simZoneLocation === 'Inside Bed Zone' &&
    (simPose === 'Both (Staff Bedside)' || (simPose === 'Vertical (Staff)' && simProximityMeters <= 1.5));

  // CRS-R Subscales State
  const [crsScores, setCrsScores] = useState({
    auditory: 2,
    visual: 2,
    motor: 3, // Reflecting recent 10:45 AM hand movement progression
    oromotor: 1,
    communication: 1,
    arousal: 3,
  });

  const crsTotal = (Object.values(crsScores) as number[]).reduce((a, b) => a + b, 0);
  const crsConsciousnessState = 
    crsTotal >= 18 ? 'Emerged from Minimally Conscious (EMCS)' :
    crsTotal >= 10 ? 'Minimally Conscious State Plus (MCS+)' :
    crsTotal >= 6 ? 'Minimally Conscious State Minus (MCS-)' : 'Vegetative State / UWS';

  // Format 24-Hour Graph Data
  const hourlyData = Array.from({ length: 24 }, (_, hour) => {
    const hourMovements = patientMovements.filter((m) => {
      const matchPatient = m.patientId === patient.id;
      const matchHour = m.hour === hour;
      const matchFilter = selectedBodyPartFilter === 'ALL' || m.bodyPart.includes(selectedBodyPartFilter);
      return matchPatient && matchHour && matchFilter;
    });

    const count = hourMovements.length;
    const maxIntensity = hourMovements.length > 0 
      ? Math.max(...hourMovements.map(m => m.intensity)) 
      : 0;
    const avgIntensity = hourMovements.length > 0
      ? Math.round(hourMovements.reduce((acc, m) => acc + m.intensity, 0) / count)
      : 0;

    const labelHour = hour === 0 ? '12 AM' : hour === 12 ? '12 PM' : hour < 12 ? `${hour} AM` : `${hour - 12} PM`;

    const topEvent = hourMovements.find(m => m.intensity === maxIntensity);

    return {
      hour,
      timeLabel: labelHour,
      count,
      intensity: maxIntensity,
      avgIntensity,
      eventDetails: topEvent ? `${topEvent.bodyPart} (${topEvent.timeFormatted})` : 'Resting / Baseline',
      isMilestone: hour === 10, // 10:45 AM significant movement
    };
  });

  // Filtered movements list with nature and body part support
  const filteredMovements = patientMovements
    .filter(m => m.patientId === patient.id)
    .filter(m => selectedBodyPartFilter === 'ALL' || m.bodyPart.includes(selectedBodyPartFilter))
    .filter(m => {
      if (selectedNatureFilter === 'ALL') return true;
      if (selectedNatureFilter === 'SPONTANEOUS') return !m.movementNature || m.movementNature === 'Spontaneous Patient Movement';
      if (selectedNatureFilter === 'ASSISTED') return m.movementNature === 'Assisted / Provider-Induced';
      if (selectedNatureFilter === 'VISITS') return m.movementNature === 'Provider Visit';
      return true;
    })
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  // Trigger function: Object Differentiation, Zone Monitoring & Contextual Proximity Pipeline
  const handleExecuteMotionDetection = (
    bodyPart: string = simBodyPart,
    intensity: number = simIntensity,
    customInsight?: string,
    overrideZone?: 'Inside Bed Zone' | 'Outside Bed Zone (Ignored)',
    overridePose?: 'Horizontal (Patient)' | 'Vertical (Staff)' | 'Both (Staff Bedside)',
    overrideProximity?: number
  ) => {
    const activeZone = overrideZone || simZoneLocation;
    const activePose = overridePose || simPose;
    const activeProximity = overrideProximity !== undefined ? overrideProximity : simProximityMeters;
    const isInteractionMode = 
      activeZone === 'Inside Bed Zone' && 
      (activePose === 'Both (Staff Bedside)' || (activePose === 'Vertical (Staff)' && activeProximity <= 1.5));

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const currentHour = now.getHours();
    const snapNum = `SNAP #${Math.floor(450 + Math.random() * 50)}`;

    // Set camera visual feedback
    setMotionBoxVisible(true);
    setOpticalFlowMagnitude(intensity);
    setMotionDetectedSource(
      activeZone === 'Outside Bed Zone (Ignored)' ? 'outside' :
      activePose === 'Vertical (Staff)' ? 'staff' : 'patient'
    );
    setTimeout(() => setMotionBoxVisible(false), 2600);

    // =========================================================================
    // CASE 1: ZONE MONITORING - MOTION OUTSIDE BED ZONE
    // "Define a 'Bed Zone' in camera view. Ignore motion outside this zone."
    // =========================================================================
    if (activeZone === 'Outside Bed Zone (Ignored)') {
      console.log(`[SnapSense AI Alert Triage] Alert Suppressed: Motion detected outside Bed Zone ROI at ${timeFormatted}. Perimeter movement filtered out.`);
      console.log(`  -> Zone: ${activeZone}`);
      console.log(`  -> Action: Movement ignored. No snapshot or alert dispatched.`);

      setLastDetectedToast({
        time: timeFormatted,
        bodyPart: 'Perimeter / Hallway Traffic',
        intensity,
        roles: [],
        nature: 'Suppressed (Outside Zone)',
        message: 'Motion Filtered: Movement detected outside Bed Zone ROI. Snapshot & alerts ignored.',
      });
      setTimeout(() => setLastDetectedToast(null), 5000);
      return;
    }

    // =========================================================================
    // CASE 2: STAFF DETECTION (STANDING / VERTICAL POSE)
    // "If a person is detected 'Standing' (Vertical Pose), do not trigger a movement alert. 
    // Instead, log this as a 'Provider Visit' on the timeline."
    // =========================================================================
    if (activePose === 'Vertical (Staff)') {
      console.log(`[SnapSense AI Alert Triage] Alert Suppressed: Standing staff (Vertical Pose) detected at ${timeFormatted}. Logged as Provider Visit.`);
      if (activeProximity <= 1.5) {
        console.log(`[SnapSense AI Proximity Logic] Alert Suppressed: Standing staff detected bedside (Proximity: ${activeProximity.toFixed(1)}m <= 1.5m). Mode: Interaction Detected. Emergency alerts to Nurse and Family suppressed. Sent Staff Present status.`);
      } else {
        console.log(`[SnapSense AI Alert Triage] Vertical Pose in room (${activeProximity.toFixed(1)}m). Spontaneous patient movement alert suppressed.`);
      }

      const visitTitle = 'Provider Visit: Bedside Presence & Assessment';
      const visitDescription = `Staff member detected standing at bedside (Vertical Pose, Proximity ${activeProximity.toFixed(1)}m). Camera AI classified as Provider Visit. Movement alert suppressed.`;

      // 1. Log Provider Visit to Patient Timeline
      const visitTimelineEvent: TimelineEvent = {
        id: `evt-visit-${Date.now()}`,
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        dateFormatted: 'Oct 24, 2023',
        category: 'CLINICAL',
        title: visitTitle,
        description: visitDescription,
        authorName: 'Dr. Aris Thorne, MD / Clinical Staff',
        authorRole: 'Doctor',
        severity: 'routine',
        isProviderVisit: true,
        movementNature: 'Provider Visit',
      };
      onAddTimelineEvent(visitTimelineEvent);

      // 2. Append to Patient Movements record
      onTriggerMotion({
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        hour: currentHour,
        intensity: Math.min(30, intensity),
        bodyPart: 'Staff Presence (Vertical Pose)',
        triggerType: 'Pose Velocity',
        recoverySignificance: 'N/A (Staff Visit)',
        aiInsight: visitDescription,
        notifiedRoles: ['Nurse'],
        poseClassification: 'Vertical (Staff)',
        zoneLocation: 'Inside Bed Zone',
        movementNature: 'Provider Visit',
        proximityDistanceMeters: activeProximity,
        inInteractionMode: activeProximity <= 1.5,
        snapshotSuppressed: true,
        notes: `Vertical pose classified. Alert suppressed. Logged as Provider Visit in room ${patient.room}.`,
      });

      // 3. Nurse Notification: Send 'Staff Present' status update if in proximity
      if (activeProximity <= 1.5) {
        onSendNotification({
          patientId: patient.id,
          timestamp: now.toISOString(),
          timeFormatted,
          level: 'INFO',
          title: 'Staff Present: Bedside Interaction',
          message: `Clinical provider standing bedside (${activeProximity.toFixed(1)}m). Movement alerts temporarily suppressed.`,
          source: 'Camera AI',
          acknowledged: true,
          acknowledgedBy: 'Camera AI',
        });
      }

      setLastDetectedToast({
        time: timeFormatted,
        bodyPart: 'Standing Person (Staff)',
        intensity,
        roles: activeProximity <= 1.5 ? ['Nurse Station (Staff Present)'] : [],
        nature: 'Provider Visit',
        proximity: activeProximity,
        message: `Standing staff detected (Vertical Pose). Logged as Provider Visit. Movement alerts suppressed.${activeProximity <= 1.5 ? ' Nurse "Staff Present" status updated.' : ''}`,
      });
      setTimeout(() => setLastDetectedToast(null), 6000);
      return;
    }

    // =========================================================================
    // CASE 3: CONTEXTUAL PROXIMITY & INTERACTION MODE
    // "If a standing person (Staff) is within a defined distance of the lying person (Patient),
    // enter 'Interaction Mode'. Alert Suppression: do not send movement alerts to family/nurses.
    // Smart Timeline: Categorize as 'Assisted/Provider-Induced'.
    // Nurse Notification: Send 'Staff Present' status update."
    // =========================================================================
    if (isInteractionMode) {
      console.log(`[SnapSense AI Proximity Logic] Alert Suppressed: Proximity logic active at ${timeFormatted} (Distance: ${activeProximity.toFixed(1)}m <= 1.5m threshold).`);
      console.log(`[SnapSense AI Proximity Logic] Standing staff detected bedside. Mode: Interaction Detected.`);
      console.log(`[SnapSense AI Alert Triage] Alert Suppressed: Emergency alerts to Nurse and Family suppressed during bedside care.`);
      console.log(`[SnapSense AI Alert Triage] Smart Timeline: Movement categorized as Assisted / Provider-Induced. Status updated to Staff Present.`);

      const assistedTitle = `Assisted Movement: ${bodyPart} (${intensity}%)`;
      const assistedDescription = `Movement detected while staff present at bedside (Proximity ${activeProximity.toFixed(1)}m <= 1.5m). Categorized as Assisted/Provider-Induced in Interaction Mode. Emergency alerts suppressed.`;

      // 1. Log Assisted Movement to Timeline
      const assistedTimelineEvent: TimelineEvent = {
        id: `evt-assisted-${Date.now()}`,
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        dateFormatted: 'Oct 24, 2023',
        category: 'OBSERVATION',
        title: assistedTitle,
        description: assistedDescription,
        authorName: 'SnapSense Interaction Vision AI',
        authorRole: 'Nurse',
        severity: 'observation',
        movementNature: 'Assisted / Provider-Induced',
        interactionMode: true,
        snapDetails: {
          snapNumber: snapNum,
          imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
          isMasked: false,
          movementDetected: true,
          posture: 'Assisted Bedside Care',
          gazeDirection: 'Attending Care',
          confidence: 0.96,
          cameraRoom: patient.room,
        },
      };
      onAddTimelineEvent(assistedTimelineEvent);

      // 2. Append to Patient Movements record
      onTriggerMotion({
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        hour: currentHour,
        intensity,
        bodyPart: `${bodyPart} (Assisted)`,
        triggerType: 'Camera AI',
        snapNumber: snapNum,
        snapshotUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
        recoverySignificance: 'N/A (Assisted)',
        crsImpact: 'Caregiver-induced movement / repositioning',
        aiInsight: assistedDescription,
        notifiedRoles: ['Nurse'], // Only staff status, no emergency alerts
        poseClassification: 'Horizontal (Patient)',
        zoneLocation: 'Inside Bed Zone',
        movementNature: 'Assisted / Provider-Induced',
        proximityDistanceMeters: activeProximity,
        inInteractionMode: true,
        snapshotSuppressed: false,
        notes: `Bedside interaction detected at ${activeProximity.toFixed(1)}m. Emergency alerts suppressed.`,
      });

      // 3. Nurse Notification: Send 'Staff Present' status update instead of emergency alert
      onSendNotification({
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        level: 'INFO',
        title: 'Staff Present: Bedside Interaction',
        message: `Attending staff bedside with ${patient.name} (${activeProximity.toFixed(1)}m). Movement categorized as Assisted/Provider-Induced. Family and nurse emergency alerts suppressed.`,
        source: 'Camera AI',
        acknowledged: true,
        acknowledgedBy: 'Camera AI',
      });

      setLastDetectedToast({
        time: timeFormatted,
        bodyPart,
        intensity,
        snapNumber: snapNum,
        roles: ['Nurse Station (Staff Present Status)'],
        nature: 'Assisted / Provider-Induced',
        isInteractionMode: true,
        proximity: activeProximity,
        message: `Interaction Mode Active (${activeProximity.toFixed(1)}m). Categorized as Assisted/Provider-Induced. Movement alerts to Family & Nurse suppressed.`,
      });
      setTimeout(() => setLastDetectedToast(null), 6000);
      return;
    }

    // =========================================================================
    // CASE 4: PATIENT SENSITIVITY & SNAPSHOT LOGIC (HORIZONTAL / LYING DOWN POSE)
    // "Patient Sensitivity: If the person is 'Lying down' (Horizontal Pose), enable high-sensitivity micro-movement detection.
    // Snapshot Logic: Only trigger snapshots and alerts if movement comes from Horizontal (Patient) pose."
    // =========================================================================
    const isHand = bodyPart.toLowerCase().includes('hand') || bodyPart.toLowerCase().includes('digit');
    const significance = intensity >= 70 ? 'High' : intensity >= 40 ? 'Moderate' : 'Subtle';
    const insightText = customInsight || (
      intensity >= 75 && isHand
        ? `Significant hand movement detected at ${timeFormatted}. Progressing towards recovery.`
        : `Spontaneous ${bodyPart.toLowerCase()} activity detected (intensity ${intensity}%). Optical motion confirmed.`
    );

    // 1. Trigger snapshot & movement record for Horizontal Pose
    console.log(`[SnapSense AI Alert Triage] Alert Dispatched: Spontaneous patient movement detected at ${timeFormatted}!`);
    console.log(`  -> Body Part: ${bodyPart} (Intensity: ${intensity}%)`);
    console.log(`  -> Pose: Horizontal (Patient Lying Down)`);
    console.log(`  -> Zone: Inside Bed Zone`);
    console.log(`  -> Proximity: ${activeProximity.toFixed(1)}m (> 1.5m, staff clear)`);
    console.log(`  -> Status: Mode: Monitoring`);
    console.log(`  -> Dispatched Multi-Role Alerts to: Attending Doctor, Bedside Nurse Station, Family Care Portal`);

    onTriggerMotion({
      patientId: patient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      hour: currentHour,
      intensity,
      bodyPart,
      triggerType: simTriggerType,
      snapNumber: snapNum,
      snapshotUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
      recoverySignificance: significance,
      crsImpact: isHand ? 'CRS-R Motor Score +1 (Voluntary flexion candidate)' : 'Arousal / Reflex activity',
      aiInsight: insightText,
      notifiedRoles: ['Doctor', 'Nurse', 'Family'],
      poseClassification: 'Horizontal (Patient)',
      zoneLocation: 'Inside Bed Zone',
      movementNature: 'Spontaneous Patient Movement',
      inInteractionMode: false,
      snapshotSuppressed: false,
      notes: `High-sensitivity optical flow motion detection (Horizontal Patient Pose) in ${patient.room}. Verified intensity ${intensity}%.`
    });

    // 2. Save Spontaneous Movement Event to Patient Timeline Record
    const newTimelineEvent: TimelineEvent = {
      id: `evt-doc-${Date.now()}`,
      patientId: patient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: 'Oct 24, 2023',
      category: 'OBSERVATION',
      title: `Spontaneous Movement: ${bodyPart} (${intensity}%)`,
      description: insightText,
      authorName: 'SnapSense Coma Care (DoC) AI',
      authorRole: 'Doctor',
      severity: intensity >= 70 ? 'routine' : 'observation',
      movementNature: 'Spontaneous Patient Movement',
      snapDetails: {
        snapNumber: snapNum,
        imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
        isMasked: false,
        movementDetected: true,
        posture: 'Supine (Horizontal Pose)',
        gazeDirection: 'Direct / Lateral',
        confidence: 0.94,
        cameraRoom: patient.room,
      },
    };
    onAddTimelineEvent(newTimelineEvent);

    // 3. Send Notification to Doctor, Nurse, and Family
    onSendNotification({
      patientId: patient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      level: intensity >= 70 ? 'INFO' : 'INFO',
      title: `Coma Care Alert: ${bodyPart} Movement (${intensity}%)`,
      message: `${insightText} Logged in snapshot ${snapNum}. Notification dispatched to Attending Doctor, Bedside Nurse, and Family Care Portal.`,
      source: 'Camera AI',
      acknowledged: false,
      actionRequired: intensity >= 70 ? 'Perform bedside CRS-R motor test validation' : undefined,
    });

    // Show on-screen multi-role broadcast feedback
    setLastDetectedToast({
      time: timeFormatted,
      bodyPart,
      intensity,
      snapNumber: snapNum,
      roles: ['Doctor', 'Nurse', 'Family'],
      nature: 'Spontaneous Patient Movement',
      isInteractionMode: false,
      message: `Spontaneous movement detected (Horizontal Pose). Snapshot ${snapNum} captured and multi-role alert broadcasted.`,
    });

    setTimeout(() => {
      setLastDetectedToast(null);
    }, 6000);
  };

  // Auto-monitoring simulated loop
  useEffect(() => {
    if (!isAutoMonitoring) return;

    const interval = setInterval(() => {
      // Periodic subtle to moderate motion simulation every 12 seconds
      const simulatedParts = [
        'Right Hand / Digits',
        'Facial / Eye Twitch',
        'Spontaneous Head Turn',
        'Left Hand / Digits'
      ];
      const randomPart = simulatedParts[Math.floor(Math.random() * simulatedParts.length)];
      const randomIntensity = Math.floor(45 + Math.random() * 45);

      handleExecuteMotionDetection(randomPart, randomIntensity);
    }, 14000);

    return () => clearInterval(interval);
  }, [isAutoMonitoring, patient.id]);

  // Highlighted milestone event (10:45 AM Hand Movement)
  const milestoneEvent = patientMovements.find(m => m.timeFormatted.includes('10:45') || m.aiInsight?.includes('10:45 AM')) || patientMovements[0];

  return (
    <div className="w-full flex flex-col gap-6" id="coma-care-doc-module">
      {/* 1. Header Banner with CRS-R Diagnostics */}
      <div className="bg-gradient-to-r from-[#002f6c] via-[#00478d] to-[#0066b2] rounded-2xl p-5 sm:p-7 text-white shadow-md relative overflow-hidden">
        {/* Abstract Background Accent */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 skew-x-12 pointer-events-none"></div>
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wider uppercase bg-cyan-400 text-slate-950 flex items-center gap-1 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Continuous Coma Care (DoC) Telemetry</span>
              </span>
              <span className="text-xs text-blue-200 font-medium">Room {patient.room} • {patient.name}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Disorders of Consciousness & Motion Tracking
            </h2>
            <p className="text-sm text-blue-100 max-w-2xl mt-1">
              AI camera monitoring system tracking voluntary micro-movements, spontaneous motor emergence, and Coma Recovery Scale (CRS-R) trajectory.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/20">
            <div className="text-center pr-3 border-r border-white/20">
              <div className="text-[10px] text-blue-200 font-bold uppercase">24h Movements</div>
              <div className="text-xl font-mono font-bold text-white">{patientMovements.filter(m => m.patientId === patient.id).length}</div>
            </div>
            <div className="text-center pr-3 border-r border-white/20">
              <div className="text-[10px] text-blue-200 font-bold uppercase">Peak Intensity</div>
              <div className="text-xl font-mono font-bold text-cyan-300">82%</div>
            </div>
            <div className="text-center">
              <div className="text-[10px] text-blue-200 font-bold uppercase">CRS-R Score</div>
              <div className="text-xl font-mono font-bold text-emerald-300">{crsTotal} / 23</div>
            </div>
          </div>
        </div>
      </div>

      {/* Broadcast Delivery Toast / Banner when Motion Triggered */}
      {lastDetectedToast && (
        <div 
          id="motion-broadcast-alert-toast"
          className={`rounded-2xl p-4 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-300 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-white ${
            lastDetectedToast.nature === 'Suppressed (Outside Zone)'
              ? 'bg-slate-900/95 border-2 border-slate-500'
              : lastDetectedToast.nature === 'Provider Visit'
              ? 'bg-teal-950/95 border-2 border-teal-400'
              : lastDetectedToast.nature === 'Assisted / Provider-Induced'
              ? 'bg-amber-950/95 border-2 border-amber-400'
              : 'bg-emerald-950/95 border-2 border-emerald-400'
          }`}
        >
          <div className="flex items-start gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold shrink-0 mt-0.5 ${
              lastDetectedToast.nature === 'Suppressed (Outside Zone)'
                ? 'bg-slate-700 text-slate-200'
                : lastDetectedToast.nature === 'Provider Visit'
                ? 'bg-teal-400 text-slate-950'
                : lastDetectedToast.nature === 'Assisted / Provider-Induced'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-emerald-400 text-slate-950'
            }`}>
              {lastDetectedToast.nature === 'Suppressed (Outside Zone)' ? (
                <UserX className="w-5 h-5" />
              ) : lastDetectedToast.nature === 'Provider Visit' ? (
                <UserCheck className="w-5 h-5" />
              ) : lastDetectedToast.nature === 'Assisted / Provider-Induced' ? (
                <ShieldCheck className="w-5 h-5" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`text-xs font-bold uppercase px-2 py-0.5 rounded-md ${
                  lastDetectedToast.nature === 'Suppressed (Outside Zone)'
                    ? 'bg-slate-700 text-slate-200'
                    : lastDetectedToast.nature === 'Provider Visit'
                    ? 'bg-teal-400 text-slate-950'
                    : lastDetectedToast.nature === 'Assisted / Provider-Induced'
                    ? 'bg-amber-400 text-slate-950'
                    : 'bg-emerald-400 text-slate-950'
                }`}>
                  {lastDetectedToast.nature}
                </span>
                {lastDetectedToast.snapNumber && (
                  <span className="text-xs font-mono opacity-90">{lastDetectedToast.snapNumber}</span>
                )}
                <span className="text-xs font-mono opacity-75">• {lastDetectedToast.time}</span>
              </div>
              <p className="text-sm font-bold text-white mt-1">
                {lastDetectedToast.message}
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs">
                <span className="font-semibold text-slate-300">Dispatch Status:</span>
                {lastDetectedToast.roles.length > 0 ? (
                  lastDetectedToast.roles.map((role) => (
                    <span key={role} className="inline-flex items-center gap-1 bg-white/15 px-2 py-0.5 rounded border border-white/20">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {role}
                    </span>
                  ))
                ) : (
                  <span className="inline-flex items-center gap-1 bg-white/10 px-2 py-0.5 rounded text-slate-300 italic">
                    Alerts Suppressed (No Emergency False Alarm)
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setLastDetectedToast(null)}
            className="text-xs text-slate-300 hover:text-white px-2.5 py-1 bg-white/10 rounded-lg hover:bg-white/20 transition-colors"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 2. Primary AI Insight Card (Requested UI Feature) */}
      <div 
        id="coma-care-ai-insight-card"
        className="relative bg-gradient-to-br from-indigo-900 via-[#1e1b4b] to-[#0f172a] text-white rounded-2xl p-6 sm:p-7 shadow-lg border border-indigo-500/40 overflow-hidden"
      >
        {/* Subtle decorative glow */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-indigo-700/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-indigo-500 text-slate-950 flex items-center justify-center font-bold shadow-md">
              <Sparkles className="w-5 h-5 text-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold tracking-wider uppercase text-cyan-300">
                  AI Clinical Insight • Recovery Trajectory
                </span>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold">
                  High Diagnostic Significance
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white">
                Optical Flow & Pose Landmark Evaluation
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-indigo-200 bg-indigo-950/80 px-3 py-1.5 rounded-lg border border-indigo-700 font-mono">
              Model: SnapSense-Vision-Neuro v4.2
            </span>
          </div>
        </div>

        {/* The Exact User Requested AI Insight Content */}
        <div className="relative z-10 my-5 bg-indigo-950/70 border border-indigo-500/30 rounded-xl p-4 sm:p-5 backdrop-blur-md">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-300 mt-0.5 shrink-0">
              <Hand className="w-6 h-6" />
            </div>
            <div>
              <blockquote className="text-lg sm:text-xl font-bold text-cyan-200 tracking-tight leading-snug">
                &ldquo;Significant hand movement detected at 10:45 AM. Progressing towards recovery.&rdquo;
              </blockquote>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                Optical flow velocity algorithm identified voluntary 82% flexion in right second and third digits following nursing voice prompt. 
                Motor response pattern exceeds baseline spinal reflex threshold and suggests emergence of reproducible command response (CRS-R Motor candidate +1).
              </p>
            </div>
          </div>
        </div>

        {/* Clinical Breakdown & Multi-Role Notification Status */}
        <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <div className="text-indigo-300 font-semibold mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Attending Doctor (Dr. Thorne)</span>
            </div>
            <p className="text-slate-300 text-[11px]">
              Flagged for bedside neuro re-assessment to evaluate transition from UWS to MCS+.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <div className="text-indigo-300 font-semibold mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Charge Nurse (RN Jenkins)</span>
            </div>
            <p className="text-slate-300 text-[11px]">
              Recorded in eMAR shift vitals. Right hand splint removed to encourage range of motion.
            </p>
          </div>

          <div className="bg-white/5 border border-white/10 rounded-xl p-3">
            <div className="text-indigo-300 font-semibold mb-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Family Portal (Claire Evans)</span>
            </div>
            <p className="text-slate-300 text-[11px]">
              Dignified comfort update displayed on family portal celebrating positive motor reflex progress.
            </p>
          </div>
        </div>
      </div>

      {/* 3. 24-Hour Movement Visualization & Recovery Trends Graph (Requested Feature) */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-2xl p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 mb-6 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg sm:text-xl font-bold text-[#0b1c30] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#00478d]" />
                24-Hour Patient Movement & Recovery Trend
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-[#00478d]">
                Graph Visualization
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Hourly movement frequency and peak optical intensity (0-100%) tracking spontaneous recovery milestones
            </p>
          </div>

          {/* Filter Chips by Body Part */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400 font-semibold mr-1">Filter:</span>
            {[
              { id: 'ALL', label: 'All Movements' },
              { id: 'Hand', label: '🖐️ Hands / Digits' },
              { id: 'Eye', label: '👁️ Eyes / Facial' },
              { id: 'Head', label: '👤 Head / Posture' },
              { id: 'Limb', label: '🦵 Lower Extremity' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSelectedBodyPartFilter(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedBodyPartFilter === btn.id
                    ? 'bg-[#00478d] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {/* 24-Hour Recharts Area Graph */}
        <div className="w-full h-72 sm:h-80 relative">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={hourlyData}
              margin={{ top: 20, right: 20, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorIntensity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00478d" stopOpacity={0.45}/>
                  <stop offset="95%" stopColor="#00478d" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis 
                dataKey="timeLabel" 
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <YAxis 
                domain={[0, 100]} 
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(v) => `${v}%`}
                tickLine={false}
                axisLine={{ stroke: '#cbd5e1' }}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-slate-900 text-white p-3 rounded-xl shadow-xl border border-slate-700 text-xs max-w-xs">
                        <div className="font-bold text-cyan-300 mb-1 flex items-center justify-between">
                          <span>{data.timeLabel}</span>
                          {data.isMilestone && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-slate-950 text-[10px] font-bold">
                              Milestone Peak
                            </span>
                          )}
                        </div>
                        <div className="space-y-1">
                          <div>Peak Intensity: <strong className="text-white">{data.intensity}%</strong></div>
                          <div>Movement Events: <strong className="text-white">{data.count} event(s)</strong></div>
                          <div className="text-[11px] text-slate-300 border-t border-slate-700 pt-1 mt-1">
                            {data.eventDetails}
                          </div>
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              {/* Reference Line for 10:45 AM Milestone */}
              <ReferenceLine
                x="10 AM"
                stroke="#10b981"
                strokeDasharray="4 4"
                strokeWidth={2}
                label={{
                  value: '10:45 AM Significant Hand Movement (82%)',
                  position: 'top',
                  fill: '#059669',
                  fontSize: 11,
                  fontWeight: 'bold',
                }}
              />
              {/* Highlight Dot for 10:45 AM Milestone */}
              <ReferenceDot
                x="10 AM"
                y={82}
                r={6}
                fill="#10b981"
                stroke="#ffffff"
                strokeWidth={2}
              />
              <Area
                type="monotone"
                dataKey="intensity"
                stroke="#00478d"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorIntensity)"
                name="Movement Intensity (%)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Graph Legend & Recovery Highlights */}
        <div className="flex flex-wrap items-center justify-between gap-4 mt-4 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#00478d]"></span>
              <span className="text-slate-700 font-medium">Movement Intensity (%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-slate-700 font-medium">Key Milestone (10:45 AM)</span>
            </div>
          </div>

          <div className="text-slate-500 flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-blue-600" />
            <span>Trajectory: <strong>+34% motor emergence</strong> vs 24h baseline</span>
          </div>
        </div>
      </div>

      {/* 4. Motion Detection Simulation Engine & Live Camera Feed (Requested Logic) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interactive Motion Simulator */}
        <div className="lg:col-span-5 bg-white border border-[#c2c6d4]/80 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-900 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5 text-cyan-700" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-[#0b1c30]">Object & Proximity Simulator</h3>
                <p className="text-[11px] text-slate-500 font-medium">Test Zone Monitoring, Pose Classification & Proximity Logic</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsAutoMonitoring(!isAutoMonitoring)}
              className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                isAutoMonitoring 
                  ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isAutoMonitoring ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`}></span>
              <span>{isAutoMonitoring ? 'Auto Loop: ON' : 'Auto Loop: OFF'}</span>
            </button>
          </div>

          {/* Quick Simulation Presets Matching User Clinical Rules */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-slate-700 block">
                Clinical Workflow Presets
              </label>
              <span className="text-[10px] text-slate-500">Click to run scenario</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {/* Preset 1: Spontaneous Patient Movement */}
              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Inside Bed Zone');
                  setSimPose('Horizontal (Patient)');
                  setSimProximityMeters(2.4);
                  setSimBodyPart('Right Hand / Digits');
                  setSimIntensity(82);
                  handleExecuteMotionDetection(
                    'Right Hand / Digits',
                    82,
                    'Significant hand movement detected at 10:45 AM. Progressing towards recovery.',
                    'Inside Bed Zone',
                    'Horizontal (Patient)',
                    2.4
                  );
                }}
                className="p-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100/70 text-left transition-all group flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <Hand className="w-3.5 h-3.5 text-emerald-700" />
                    Spontaneous Hand
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-900">82%</span>
                </div>
                <p className="text-[10px] text-emerald-800 line-clamp-1">Horizontal Pose • Alert All Roles</p>
              </button>

              {/* Preset 2: Staff Standing Bedside (Provider Visit) */}
              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Inside Bed Zone');
                  setSimPose('Vertical (Staff)');
                  setSimProximityMeters(1.8);
                  setSimBodyPart('Staff Presence (Vertical Pose)');
                  setSimIntensity(25);
                  handleExecuteMotionDetection(
                    'Staff Presence (Vertical Pose)',
                    25,
                    'Staff detected standing bedside. Logged as Provider Visit. Movement alert suppressed.',
                    'Inside Bed Zone',
                    'Vertical (Staff)',
                    1.8
                  );
                }}
                className="p-2.5 rounded-xl border border-teal-200 bg-teal-50/70 hover:bg-teal-100/70 text-left transition-all group flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-bold text-teal-950 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-teal-700" />
                    Provider Visit
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-200 text-teal-900">Standing</span>
                </div>
                <p className="text-[10px] text-teal-800 line-clamp-1">Vertical Pose • Log Provider Visit</p>
              </button>

              {/* Preset 3: Active Bedside Interaction Mode (<1.5m) */}
              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Inside Bed Zone');
                  setSimPose('Both (Staff Bedside)');
                  setSimProximityMeters(0.8);
                  setSimBodyPart('Assisted Reposition Turn');
                  setSimIntensity(65);
                  handleExecuteMotionDetection(
                    'Assisted Reposition Turn',
                    65,
                    'Bedside interaction detected at 0.8m. Categorized as Assisted/Provider-Induced. Emergency alerts suppressed.',
                    'Inside Bed Zone',
                    'Both (Staff Bedside)',
                    0.8
                  );
                }}
                className="p-2.5 rounded-xl border border-amber-200 bg-amber-50/70 hover:bg-amber-100/70 text-left transition-all group flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-700" />
                    Interaction Mode
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">0.8m</span>
                </div>
                <p className="text-[10px] text-amber-800 line-clamp-1">Proximity &lt;1.5m • Assisted Log</p>
              </button>

              {/* Preset 4: Outside Bed Zone (Ignored) */}
              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Outside Bed Zone (Ignored)');
                  setSimPose('Vertical (Staff)');
                  setSimProximityMeters(3.2);
                  setSimBodyPart('Hallway Motion');
                  setSimIntensity(50);
                  handleExecuteMotionDetection(
                    'Hallway Motion',
                    50,
                    'Movement detected outside Bed Zone ROI. Snapshot and alerts suppressed.',
                    'Outside Bed Zone (Ignored)',
                    'Vertical (Staff)',
                    3.2
                  );
                }}
                className="p-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition-all group flex flex-col justify-between cursor-pointer"
              >
                <div className="flex items-center justify-between w-full mb-1">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <UserX className="w-3.5 h-3.5 text-slate-600" />
                    Outside Bed Zone
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">Ignored</span>
                </div>
                <p className="text-[10px] text-slate-500 line-clamp-1">Perimeter ROI • Suppress Alert</p>
              </button>
            </div>
          </div>

          {/* Interactive Object Differentiation & Proximity Custom Controls */}
          <div className="space-y-3.5 pt-3 border-t border-slate-100 text-xs">
            {/* 1. Zone Monitoring Selector */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Crosshair className="w-3.5 h-3.5 text-blue-600" />
                  1. Zone Monitoring (Camera ROI):
                </span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  simZoneLocation === 'Inside Bed Zone' 
                    ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                    : 'bg-slate-100 text-slate-600 border border-slate-300'
                }`}>
                  {simZoneLocation === 'Inside Bed Zone' ? 'Active Tracking' : 'Motion Filtered'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSimZoneLocation('Inside Bed Zone')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    simZoneLocation === 'Inside Bed Zone'
                      ? 'bg-blue-900 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  Inside Bed Zone
                </button>
                <button
                  type="button"
                  onClick={() => setSimZoneLocation('Outside Bed Zone (Ignored)')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                    simZoneLocation === 'Outside Bed Zone (Ignored)'
                      ? 'bg-slate-800 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <UserX className="w-3 h-3" />
                  Outside (Ignore)
                </button>
              </div>
            </div>

            {/* 2. Detected Pose Classification */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-600" />
                  2. Person Pose Classification:
                </span>
                <span className="text-[10px] font-mono text-indigo-700 font-bold bg-indigo-50 px-1.5 py-0.5 rounded">
                  {simPose === 'Horizontal (Patient)' ? 'High-Sensitivity Micro' : 'Provider Classification'}
                </span>
              </div>
              <select
                value={simPose}
                onChange={(e) => setSimPose(e.target.value as any)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-medium text-slate-800"
              >
                <option value="Horizontal (Patient)">Horizontal (Patient Lying Down) - High Sensitivity</option>
                <option value="Vertical (Staff)">Vertical (Staff Standing) - Logs Provider Visit</option>
                <option value="Both (Staff Bedside)">Both (Staff Standing Bedside + Patient Lying)</option>
              </select>
            </div>

            {/* 3. Contextual Proximity Distance Slider */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-amber-600" />
                  3. Contextual Proximity Distance:
                </span>
                <span className={`font-mono font-bold px-2 py-0.5 rounded text-xs border ${
                  isInteractionModeActive
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : 'bg-blue-50 text-[#00478d] border-blue-200'
                }`}>
                  {simProximityMeters.toFixed(1)} m {isInteractionModeActive && '⚡ Interaction Mode'}
                </span>
              </div>
              <input
                type="range"
                min="0.3"
                max="3.5"
                step="0.1"
                value={simProximityMeters}
                onChange={(e) => setSimProximityMeters(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                <span className="text-amber-700 font-bold">0.3m (Bedside Touch)</span>
                <span className="text-amber-600 font-bold">1.5m (Interaction Threshold)</span>
                <span>3.5m (Far Room)</span>
              </div>
            </div>

            {/* Target Body Part & Intensity */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Body Part:</label>
                <select
                  value={simBodyPart}
                  onChange={(e) => setSimBodyPart(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5 font-medium text-slate-800 text-xs"
                >
                  <option value="Right Hand / Digits">Right Hand / Digits</option>
                  <option value="Left Hand / Digits">Left Hand / Digits</option>
                  <option value="Eye Opening & Saccades">Eye Opening & Saccades</option>
                  <option value="Spontaneous Head Turn">Spontaneous Head Turn</option>
                  <option value="Facial / Lip Twitch">Facial / Lip Twitch</option>
                  <option value="Assisted Reposition Turn">Assisted Reposition Turn</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-700">Intensity:</label>
                  <span className="font-mono font-bold text-[#00478d]">{simIntensity}%</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="100"
                  value={simIntensity}
                  onChange={(e) => setSimIntensity(Number(e.target.value))}
                  className="w-full accent-[#00478d] cursor-pointer mt-1"
                />
              </div>
            </div>

            {/* Execute Button */}
            <button
              type="button"
              onClick={() => handleExecuteMotionDetection()}
              className={`w-full py-2.5 px-4 rounded-xl text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer mt-1 ${
                simZoneLocation === 'Outside Bed Zone (Ignored)'
                  ? 'bg-slate-700 hover:bg-slate-800'
                  : isInteractionModeActive
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : simPose === 'Vertical (Staff)'
                  ? 'bg-teal-700 hover:bg-teal-800'
                  : 'bg-[#00478d] hover:bg-[#005eb8]'
              }`}
            >
              <Camera className="w-4 h-4 text-cyan-300" />
              <span>
                {simZoneLocation === 'Outside Bed Zone (Ignored)'
                  ? 'Simulate Motion (Outside Zone - Ignored)'
                  : isInteractionModeActive
                  ? 'Simulate Interaction Mode (Log Assisted & Nurse Status)'
                  : simPose === 'Vertical (Staff)'
                  ? 'Simulate Staff Detection (Log Provider Visit)'
                  : 'Trigger Snapshot & Multi-Role Alert'}
              </span>
            </button>
          </div>
        </div>

        {/* Right: Camera Vision Simulation with Optical Flow Overlay */}
        <div className="lg:col-span-7 bg-white border border-[#c2c6d4]/80 rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#00478d]" />
              <h3 className="text-sm sm:text-base font-bold text-[#0b1c30]">
                Bedside Camera Optical Flow & Proximity Feed ({patient.room})
              </h3>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowBedZoneOverlay(!showBedZoneOverlay)}
                className="text-[11px] font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1 rounded-md transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Crosshair className="w-3 h-3 text-blue-600" />
                <span>{showBedZoneOverlay ? 'Hide Bed Zone' : 'Show Bed Zone'}</span>
              </button>

              <div className="flex items-center gap-1.5">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-xs font-mono font-bold text-emerald-700">LIVE FEED</span>
              </div>
            </div>
          </div>

          {/* Camera Stage Simulation with HUD and Overlays */}
          <div className="relative w-full aspect-video bg-slate-950 rounded-xl overflow-hidden shadow-inner border border-slate-800">
            {/* ICU Bed Simulation Image */}
            <img
              src="https://images.unsplash.com/photo-1516549655169-df83a0774514?w=1000&auto=format&fit=crop&q=80"
              alt="ICU Patient Monitoring Bed"
              className="w-full h-full object-cover opacity-75 filter contrast-105"
            />

            {/* Optical Flow Grid Overlay */}
            <div className="absolute inset-0 bg-radial from-transparent to-black/60 pointer-events-none"></div>

            {/* AI HUD Overlay Elements */}
            <div className="absolute top-3 left-3 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-700 text-white font-mono text-[11px] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              <span>CAM-DOC-04 • {patient.room}</span>
            </div>

            <div className="absolute top-3 right-3 flex items-center gap-2">
              <div 
                className={`px-2.5 py-1 rounded-lg font-mono font-extrabold text-[10px] flex items-center gap-1 shadow-md border ${
                  isInteractionModeActive 
                    ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-400/40 animate-pulse'
                    : 'bg-emerald-500 text-slate-950 border-emerald-400'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isInteractionModeActive ? 'Mode: Interaction Detected.' : 'Mode: Monitoring'}</span>
              </div>
              <div className="bg-slate-900/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-slate-700 text-cyan-300 font-mono text-[10px]">
                FPS: 30 • Flow: {opticalFlowMagnitude}%
              </div>
            </div>

            {/* 1. Bed Zone ROI Bounding Box Overlay */}
            {showBedZoneOverlay && (
              <div className="absolute top-[18%] left-[12%] w-[72%] h-[68%] border-2 border-dashed border-emerald-400/80 rounded-xl pointer-events-none bg-emerald-500/5 flex flex-col justify-between p-2">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono font-bold bg-emerald-950/90 text-emerald-300 px-2 py-0.5 rounded border border-emerald-500/40 uppercase flex items-center gap-1">
                    <Crosshair className="w-2.5 h-2.5" />
                    Bed Zone ROI (Active Monitoring)
                  </span>
                  <span className="text-[9px] font-mono text-emerald-300/80 bg-slate-950/80 px-1.5 py-0.5 rounded">
                    Coordinates: [0.12, 0.18, 0.72, 0.68]
                  </span>
                </div>

                <div className="text-[8px] font-mono text-emerald-400/70 text-right">
                  Zone Sensitivity: High (Micro-movement 0.05 mm/s)
                </div>
              </div>
            )}

            {/* Outside Zone Label if active */}
            {simZoneLocation === 'Outside Bed Zone (Ignored)' && (
              <div className="absolute top-12 left-4 border border-rose-500/80 bg-rose-950/80 text-rose-200 px-2 py-1 rounded font-mono text-[10px] flex items-center gap-1 animate-pulse">
                <UserX className="w-3.5 h-3.5 text-rose-400" />
                <span>Motion Detected Outside Bed Zone ROI • Filtered Out</span>
              </div>
            )}

            {/* 2. Patient Horizontal Pose ROI Box */}
            <div 
              className={`absolute top-[38%] left-[22%] w-44 h-32 border-2 rounded-lg transition-all duration-300 flex flex-col justify-between p-1.5 ${
                motionBoxVisible && motionDetectedSource === 'patient'
                  ? 'border-emerald-400 bg-emerald-500/25 shadow-[0_0_20px_rgba(52,211,153,0.6)] scale-105'
                  : 'border-cyan-400/60 bg-cyan-500/10'
              }`}
            >
              <div className="flex justify-between items-center text-[9px] font-mono font-bold text-white bg-slate-950/85 px-1.5 py-0.5 rounded">
                <span className="text-cyan-300">PATIENT: HORIZONTAL POSE</span>
                <span className={motionBoxVisible && motionDetectedSource === 'patient' ? 'text-emerald-400' : 'text-slate-300'}>
                  {motionBoxVisible && motionDetectedSource === 'patient' ? 'MOTION DETECTED' : 'SUPINE (BED 30°)'}
                </span>
              </div>

              {motionBoxVisible && motionDetectedSource === 'patient' && (
                <div className="text-center font-bold text-xs text-white bg-emerald-950/90 py-0.5 rounded border border-emerald-400/50 animate-bounce">
                  ✨ {simBodyPart} ({opticalFlowMagnitude}%)
                </div>
              )}

              <div className="flex justify-between items-center text-[8px] font-mono text-cyan-200/90 bg-slate-950/70 px-1 py-0.5 rounded">
                <span>Micro-Sensitivity: ON</span>
                <span>Snapshot: Ready</span>
              </div>
            </div>

            {/* 3. Standing Staff Pose Landmark (if Vertical or Both) */}
            {(simPose === 'Vertical (Staff)' || simPose === 'Both (Staff Bedside)') && (
              <div className={`absolute top-[16%] right-[16%] w-28 h-56 border-2 rounded-xl transition-all duration-300 flex flex-col justify-between p-1.5 ${
                motionBoxVisible && motionDetectedSource === 'staff'
                  ? 'border-teal-400 bg-teal-500/25 shadow-[0_0_20px_rgba(45,212,191,0.6)]'
                  : 'border-teal-400/70 bg-teal-500/10'
              }`}>
                <div className="flex justify-between items-center text-[8px] font-mono font-bold text-white bg-slate-950/85 px-1 py-0.5 rounded">
                  <span className="text-teal-300">STAFF: VERTICAL</span>
                  <span className="text-emerald-400">STAND</span>
                </div>

                <div className="text-center bg-teal-950/90 border border-teal-400/40 text-teal-200 text-[9px] font-bold py-1 px-1 rounded">
                  {simPose === 'Vertical (Staff)' ? 'Provider Visit Active' : 'Bedside Interaction'}
                </div>

                <div className="text-[8px] font-mono text-teal-300 bg-slate-950/80 px-1 py-0.5 rounded text-center">
                  Alerts Suppressed
                </div>
              </div>
            )}

            {/* 4. Proximity Connection Laser between Staff & Patient */}
            {(simPose === 'Vertical (Staff)' || simPose === 'Both (Staff Bedside)') && (
              <div className="absolute top-[45%] left-[45%] right-[28%] pointer-events-none flex items-center justify-center">
                <div className={`w-full h-0.5 border-b-2 border-dashed ${
                  simProximityMeters <= 1.5 ? 'border-amber-400 animate-pulse' : 'border-slate-400'
                }`}></div>
                <div className={`absolute px-2 py-0.5 rounded-full font-mono text-[9px] font-bold shadow-md ${
                  simProximityMeters <= 1.5 
                    ? 'bg-amber-400 text-slate-950 border border-amber-200' 
                    : 'bg-slate-800 text-slate-200 border border-slate-600'
                }`}>
                  Dist: {simProximityMeters.toFixed(1)}m {simProximityMeters <= 1.5 ? '(<=1.5m Interaction)' : '(>1.5m)'}
                </div>
              </div>
            )}

            {/* Bottom Camera AI Telemetry Ribbon */}
            <div className="absolute bottom-0 inset-x-0 bg-slate-950/90 backdrop-blur-md px-4 py-2 flex flex-wrap items-center justify-between text-white font-mono text-[10px] border-t border-slate-800">
              <div className="flex items-center gap-3">
                <span>EST RESP: <strong>{patient.vitals.rr} rpm</strong></span>
                <span>EST HR: <strong>{patient.vitals.hr} bpm</strong></span>
                <span>ZONE: <strong className="text-emerald-400">{simZoneLocation}</strong></span>
              </div>
              <div className="text-slate-300">
                Mode: <strong className={isInteractionModeActive ? 'text-amber-400' : 'text-cyan-300'}>
                  {isInteractionModeActive ? 'Interaction Mode (Alert Suppression)' : 'High-Sensitivity Patient Surveillance'}
                </strong>
              </div>
            </div>
          </div>

          {/* Clinical Object Differentiation & Contextual Proximity Logic Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-3 text-slate-700">
              <h4 className="font-bold text-blue-950 mb-1 flex items-center gap-1.5">
                <Crosshair className="w-4 h-4 text-blue-700" />
                Object Differentiation Rules
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">
                <li><strong>Bed Zone ROI:</strong> Ignores movement outside bed zone.</li>
                <li><strong>Standing Staff (Vertical):</strong> Suppresses movement alerts; logs as <em>Provider Visit</em> on timeline.</li>
                <li><strong>Lying Patient (Horizontal):</strong> Enables high-sensitivity micro-movement detection & snapshots.</li>
              </ul>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-3 text-slate-700">
              <h4 className="font-bold text-amber-950 mb-1 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                Contextual Proximity Logic
              </h4>
              <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600">
                <li><strong>Interaction Mode:</strong> Triggers when standing staff is &le; 1.5m from bed.</li>
                <li><strong>Alert Suppression:</strong> Suppresses family and nurse false emergency alerts during care.</li>
                <li><strong>Smart Logging:</strong> Logs as <em>Assisted/Provider-Induced</em> & sends nurse <em>Staff Present</em> update.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Complete 24-Hour Patient Movements History Table with Nature Filters */}
      <div className="bg-white border border-[#c2c6d4]/80 rounded-2xl p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base sm:text-lg font-bold text-[#0b1c30] flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#00478d]" />
              <code className="text-sm font-mono text-[#00478d] bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                patientMovements
              </code>{' '}
              Telemetry Records (24-Hour Log)
            </h3>
            <p className="text-xs text-slate-500">
              Categorized by Spontaneous vs. Assisted vs. Provider Visits with snapshot verification
            </p>
          </div>

          {/* Nature Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-400 font-semibold mr-1">Classification:</span>
            {[
              { id: 'ALL', label: 'All Events' },
              { id: 'SPONTANEOUS', label: '🟢 Spontaneous' },
              { id: 'ASSISTED', label: '🟡 Assisted / Care' },
              { id: 'VISITS', label: '🔵 Provider Visits' },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSelectedNatureFilter(btn.id as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  selectedNatureFilter === btn.id
                    ? 'bg-[#00478d] text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-bold">
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Pose & Nature</th>
                <th className="py-2.5 px-3">Body Part</th>
                <th className="py-2.5 px-3">Intensity</th>
                <th className="py-2.5 px-3">Snapshot #</th>
                <th className="py-2.5 px-3">Proximity</th>
                <th className="py-2.5 px-3">Notified Roles</th>
                <th className="py-2.5 px-3">AI Clinical Record</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredMovements.map((mov) => {
                const is1045 = mov.timeFormatted.includes('10:45') || mov.intensity >= 80;
                const isAssisted = mov.movementNature === 'Assisted / Provider-Induced';
                const isVisit = mov.movementNature === 'Provider Visit';

                return (
                  <tr 
                    key={mov.id}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      is1045 
                        ? 'bg-emerald-50/60 font-semibold' 
                        : isAssisted 
                        ? 'bg-amber-50/40' 
                        : isVisit 
                        ? 'bg-teal-50/40' 
                        : ''
                    }`}
                  >
                    <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {mov.timeFormatted}
                    </td>

                    {/* Nature & Pose Classification Badge */}
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${
                        isVisit
                          ? 'bg-teal-100 text-teal-900 border border-teal-200'
                          : isAssisted
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-900 border border-emerald-200'
                      }`}>
                        {isVisit ? <UserCheck className="w-3 h-3" /> : isAssisted ? <ShieldCheck className="w-3 h-3" /> : <Sparkles className="w-3 h-3" />}
                        {mov.movementNature || 'Spontaneous Patient Movement'}
                      </span>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                        {mov.poseClassification || 'Horizontal (Patient)'}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1.5">
                        {mov.bodyPart.includes('Hand') ? (
                          <Hand className="w-3.5 h-3.5 text-indigo-600" />
                        ) : mov.bodyPart.includes('Eye') ? (
                          <Eye className="w-3.5 h-3.5 text-blue-600" />
                        ) : (
                          <Activity className="w-3.5 h-3.5 text-slate-600" />
                        )}
                        <span className="text-slate-900 font-bold">{mov.bodyPart}</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">{mov.triggerType}</div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <div className="w-14 bg-slate-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              mov.intensity >= 70
                                ? 'bg-emerald-500'
                                : mov.intensity >= 40
                                ? 'bg-cyan-500'
                                : 'bg-blue-400'
                            }`}
                            style={{ width: `${mov.intensity}%` }}
                          ></div>
                        </div>
                        <span className="font-mono font-bold text-slate-800">{mov.intensity}%</span>
                      </div>
                    </td>

                    <td className="py-3 px-3 font-mono text-slate-600">
                      {mov.snapshotSuppressed ? (
                        <span className="text-slate-400 italic text-[10px]">Suppressed</span>
                      ) : (
                        mov.snapNumber || 'SNAP #448'
                      )}
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px] text-slate-700">
                      {mov.proximityDistanceMeters ? (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200">
                          {mov.proximityDistanceMeters.toFixed(1)}m
                        </span>
                      ) : (
                        <span className="text-slate-400">&gt;2.0m</span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1">
                        {mov.notifiedRoles.map((role) => (
                          <span
                            key={role}
                            className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                              role === 'Doctor'
                                ? 'bg-blue-100 text-blue-800'
                                : role === 'Nurse'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {role}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-700 text-[11px] max-w-xs">
                      {mov.aiInsight || mov.notes || 'Routine baseline observation.'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
