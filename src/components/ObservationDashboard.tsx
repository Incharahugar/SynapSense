import React, { useState, useRef, useEffect } from 'react';
import { Patient, UserRole, TimelineEvent } from '../types';
import { ROLE_PERMISSIONS } from '../data/mockData';
import { 
  Camera, 
  Eye, 
  EyeOff, 
  Sparkles, 
  ZoomIn, 
  ZoomOut, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  Activity, 
  Heart, 
  AlertTriangle,
  Move,
  Clock,
  Crosshair,
  UserCheck,
  UserX,
  Radio,
  Hand,
  Terminal,
  Shield,
  Layers
} from 'lucide-react';

interface ObservationDashboardProps {
  patient: Patient;
  currentRole: UserRole;
  onAddTimelineEvent: (event: TimelineEvent) => void;
}

export const ObservationDashboard: React.FC<ObservationDashboardProps> = ({
  patient,
  currentRole,
  onAddTimelineEvent,
}) => {
  const permissions = ROLE_PERMISSIONS[currentRole];

  // Camera stream state
  const [cameraMode, setCameraMode] = useState<'simulation' | 'webcam'>('simulation');
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [privacyMask, setPrivacyMask] = useState<boolean>(currentRole === 'Family' || currentRole === 'Patient');
  const [aiOverlays, setAiOverlays] = useState<boolean>(true);
  const [showBedZone, setShowBedZone] = useState<boolean>(true);
  const [showPoseSkeletons, setShowPoseSkeletons] = useState<boolean>(true);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panPosition, setPanPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [autoSnapInterval, setAutoSnapInterval] = useState<number>(15); // minutes
  const [lastSnapTime, setLastSnapTime] = useState<string>('08:45 AM');
  const [snapCounter, setSnapCounter] = useState<number>(443);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [captureSuccessMessage, setCaptureSuccessMessage] = useState<string | null>(null);

  // Object & Proximity AI Logic State
  const [simZoneLocation, setSimZoneLocation] = useState<'Inside Bed Zone' | 'Outside Bed Zone (Ignored)'>('Inside Bed Zone');
  const [simPose, setSimPose] = useState<'Horizontal (Patient)' | 'Vertical (Staff)' | 'Both (Staff Bedside)'>('Both (Staff Bedside)');
  const [simProximityMeters, setSimProximityMeters] = useState<number>(1.8);
  const [simBodyPart, setSimBodyPart] = useState<string>('Right Hand / Digits');
  const [simIntensity, setSimIntensity] = useState<number>(82);
  const [isSimulatingMotion, setIsSimulatingMotion] = useState<boolean>(false);
  const [lastTriageLog, setLastTriageLog] = useState<{
    time: string;
    decision: 'SUPPRESSED_PROXIMITY' | 'SUPPRESSED_ZONE' | 'SUPPRESSED_STAFF' | 'DISPATCHED_SPONTANEOUS';
    modeText: 'Mode: Monitoring' | 'Mode: Interaction Detected.';
    message: string;
    details: string;
  } | null>(null);

  // Computed Real-Time Status Text based on User's Exact Specification
  const isInteractionModeActive = 
    simZoneLocation === 'Inside Bed Zone' && 
    (simPose === 'Vertical (Staff)' || simPose === 'Both (Staff Bedside)') && 
    simProximityMeters <= 1.5;

  const realTimeModeLabel: 'Mode: Monitoring' | 'Mode: Interaction Detected.' = 
    isInteractionModeActive ? 'Mode: Interaction Detected.' : 'Mode: Monitoring';

  // Live simulation telemetry state that fluctuates organically
  const [liveTelemetry, setLiveTelemetry] = useState({
    movementScore: 12,
    facialSymmetry: 94,
    eyeBlinkRate: 14,
    cameraHR: 72,
    cameraRR: 16,
    posture: 'Supine (30° Inclined)',
    distressState: 'Calm / Resting',
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Fluctuating micro-telemetry effect
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveTelemetry(prev => ({
        ...prev,
        movementScore: Math.min(100, Math.max(2, prev.movementScore + (Math.random() * 4 - 2))),
        facialSymmetry: Math.min(99, Math.max(88, prev.facialSymmetry + (Math.random() * 2 - 1))),
        cameraHR: Math.round(71 + Math.sin(Date.now() / 3000) * 3),
        cameraRR: Math.round(16 + Math.sin(Date.now() / 4000) * 1),
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Handle real webcam initialization
  useEffect(() => {
    let stream: MediaStream | null = null;

    async function startWebcam() {
      if (cameraMode === 'webcam') {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: false,
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
          }
          setWebcamError(null);
        } catch (err: any) {
          console.warn("Webcam access error:", err);
          setWebcamError("Camera access denied or unavailable in this container. Switched to simulated high-res ICU feed.");
          setCameraMode('simulation');
        }
      }
    }

    if (cameraMode === 'webcam') {
      startWebcam();
    } else {
      if (videoRef.current && videoRef.current.srcObject) {
        const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [cameraMode]);

  // =========================================================================
  // AI ALERT TRIAGE & SIMULATION LOGIC WITH STRICT CONSOLE.LOGS
  // =========================================================================
  const handleSimulateMovement = (
    overridePart?: string,
    overrideIntensity?: number,
    overrideZone?: 'Inside Bed Zone' | 'Outside Bed Zone (Ignored)',
    overridePose?: 'Horizontal (Patient)' | 'Vertical (Staff)' | 'Both (Staff Bedside)',
    overrideProximity?: number
  ) => {
    setIsSimulatingMotion(true);

    const activeZone = overrideZone || simZoneLocation;
    const activePose = overridePose || simPose;
    const activeProximity = overrideProximity !== undefined ? overrideProximity : simProximityMeters;
    const activePart = overridePart || simBodyPart;
    const activeIntensity = overrideIntensity !== undefined ? overrideIntensity : simIntensity;

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const snapNum = `SNAP #${snapCounter}`;

    const isInteractionMode = 
      activeZone === 'Inside Bed Zone' && 
      (activePose === 'Vertical (Staff)' || activePose === 'Both (Staff Bedside)') && 
      activeProximity <= 1.5;

    // CASE 1: Outside Bed Zone ROI
    if (activeZone === 'Outside Bed Zone (Ignored)') {
      console.log(`[SnapSense AI Alert Triage] Alert Suppressed: Motion detected outside Bed Zone ROI at ${timeFormatted}. Perimeter movement filtered out.`);
      console.log(`  -> Zone: ${activeZone}`);
      console.log(`  -> Proximity: ${activeProximity.toFixed(1)}m`);
      console.log(`  -> Action: Motion ignored. No snapshot or alert dispatched.`);

      setLastTriageLog({
        time: timeFormatted,
        decision: 'SUPPRESSED_ZONE',
        modeText: 'Mode: Monitoring',
        message: 'Alert Suppressed: Movement outside Bed Zone ROI',
        details: `Perimeter motion ignored. Distance: ${activeProximity.toFixed(1)}m. No multi-role alerts sent.`
      });

      setTimeout(() => setIsSimulatingMotion(false), 800);
      return;
    }

    // CASE 2: Staff Standing Bedside (Vertical Pose Only)
    if (activePose === 'Vertical (Staff)') {
      console.log(`[SnapSense AI Alert Triage] Alert Suppressed: Standing staff (Vertical Pose) detected at ${timeFormatted}. Logged as Provider Visit.`);
      if (activeProximity <= 1.5) {
        console.log(`[SnapSense AI Proximity Logic] Alert Suppressed: Standing staff detected bedside (Proximity: ${activeProximity.toFixed(1)}m <= 1.5m). Mode: Interaction Detected. Emergency alerts to Nurse and Family suppressed. Sent "Staff Present" status update.`);
      } else {
        console.log(`[SnapSense AI Alert Triage] Vertical Pose in room (${activeProximity.toFixed(1)}m). Spontaneous patient movement alert suppressed.`);
      }

      const visitEvent: TimelineEvent = {
        id: `evt-visit-${Date.now()}`,
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        dateFormatted: 'Oct 24, 2023',
        category: 'OBSERVATION',
        title: `Provider Visit (Vertical Pose Detected)`,
        description: `Attending staff detected standing at bedside (${activeProximity.toFixed(1)}m). Logged as clinical provider check. Spontaneous alerts suppressed.`,
        authorName: 'SnapSense Vision AI',
        authorRole: 'Nurse',
        severity: 'observation',
        movementNature: 'Provider Visit',
        snapDetails: {
          snapNumber: snapNum,
          imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
          isMasked: false,
          movementDetected: false,
          posture: 'Standing Staff (Vertical Pose)',
          gazeDirection: 'Bedside Exam',
          confidence: 0.99,
          cameraRoom: patient.room,
        }
      };
      onAddTimelineEvent(visitEvent);
      setSnapCounter(prev => prev + 1);

      setLastTriageLog({
        time: timeFormatted,
        decision: 'SUPPRESSED_STAFF',
        modeText: activeProximity <= 1.5 ? 'Mode: Interaction Detected.' : 'Mode: Monitoring',
        message: 'Provider Visit Logged (Alerts Suppressed)',
        details: `Vertical pose detected (${activeProximity.toFixed(1)}m). Spontaneous patient emergency alerts suppressed.`
      });

      setTimeout(() => setIsSimulatingMotion(false), 800);
      return;
    }

    // CASE 3: Proximity Alert Suppression (Interaction Mode: Staff <= 1.5m)
    if (isInteractionMode) {
      console.log(`[SnapSense AI Proximity Logic] Alert Suppressed: Proximity logic active at ${timeFormatted} (Distance: ${activeProximity.toFixed(1)}m <= 1.5m threshold).`);
      console.log(`[SnapSense AI Proximity Logic] Standing staff detected bedside. Mode: Interaction Detected.`);
      console.log(`[SnapSense AI Alert Triage] Alert Suppressed: Emergency alerts to Nurse and Family suppressed during active bedside care.`);
      console.log(`[SnapSense AI Alert Triage] Smart Timeline: Movement categorized as "Assisted / Provider-Induced". Status updated to "Staff Present".`);

      const assistedEvent: TimelineEvent = {
        id: `evt-assist-${Date.now()}`,
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted,
        dateFormatted: 'Oct 24, 2023',
        category: 'OBSERVATION',
        title: `Assisted Movement: ${activePart} (${activeIntensity}%)`,
        description: `Movement detected while staff present at bedside (Proximity ${activeProximity.toFixed(1)}m <= 1.5m). Mode: Interaction Detected. Categorized as Assisted/Provider-Induced. Emergency alerts suppressed.`,
        authorName: 'SnapSense Proximity Vision AI',
        authorRole: 'Nurse',
        severity: 'observation',
        movementNature: 'Assisted / Provider-Induced',
        snapDetails: {
          snapNumber: snapNum,
          imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
          isMasked: false,
          movementDetected: true,
          posture: 'Bedside Care / Turn',
          gazeDirection: 'Assisted Care',
          confidence: 0.96,
          cameraRoom: patient.room,
        }
      };
      onAddTimelineEvent(assistedEvent);
      setSnapCounter(prev => prev + 1);

      setLastTriageLog({
        time: timeFormatted,
        decision: 'SUPPRESSED_PROXIMITY',
        modeText: 'Mode: Interaction Detected.',
        message: 'Alert Suppressed: Proximity Logic Active (<= 1.5m)',
        details: `Bedside interaction detected at ${activeProximity.toFixed(1)}m. Emergency alerts to Nurse & Family suppressed. Categorized as Assisted / Provider-Induced.`
      });

      setTimeout(() => setIsSimulatingMotion(false), 800);
      return;
    }

    // CASE 4: Spontaneous Patient Movement (Horizontal Pose, Monitoring Mode)
    console.log(`[SnapSense AI Alert Triage] Alert Dispatched: Spontaneous patient movement detected at ${timeFormatted}!`);
    console.log(`  -> Body Part: ${activePart} (Intensity: ${activeIntensity}%)`);
    console.log(`  -> Pose: Horizontal (Patient Lying Down)`);
    console.log(`  -> Zone: ${activeZone}`);
    console.log(`  -> Proximity: ${activeProximity.toFixed(1)}m (> 1.5m threshold, staff clear)`);
    console.log(`  -> Status: Mode: Monitoring`);
    console.log(`  -> Dispatched Multi-Role Alerts to: Attending Doctor, Bedside Nurse Station, Family Care Portal`);

    const spontaneousEvent: TimelineEvent = {
      id: `evt-spont-${Date.now()}`,
      patientId: patient.id,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: 'Oct 24, 2023',
      category: 'OBSERVATION',
      title: `Spontaneous Movement: ${activePart} (${activeIntensity}%)`,
      description: `Spontaneous voluntary motor emergence in Horizontal Pose (Intensity ${activeIntensity}%). Dispatched alerts to Doctor, Nurse, and Family.`,
      authorName: 'SnapSense Coma Care AI',
      authorRole: 'Doctor',
      severity: activeIntensity >= 75 ? 'routine' : 'observation',
      movementNature: 'Spontaneous Patient Movement',
      snapDetails: {
        snapNumber: snapNum,
        imageUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
        isMasked: privacyMask,
        movementDetected: true,
        posture: 'Supine (Horizontal Pose)',
        gazeDirection: 'Lateral / Direct',
        confidence: 0.98,
        cameraRoom: patient.room,
      }
    };
    onAddTimelineEvent(spontaneousEvent);
    setSnapCounter(prev => prev + 1);
    setLastSnapTime(timeFormatted);

    setLastTriageLog({
      time: timeFormatted,
      decision: 'DISPATCHED_SPONTANEOUS',
      modeText: 'Mode: Monitoring',
      message: `Alert Dispatched: Spontaneous ${activePart} (${activeIntensity}%)`,
      details: `Horizontal pose confirmed. Distance: ${activeProximity.toFixed(1)}m. Multi-role alert broadcasted to Doctor, Nurse, and Family.`
    });

    setTimeout(() => setIsSimulatingMotion(false), 800);
  };

  // Capture instant snap and push to timeline
  const handleCaptureInstantSnap = () => {
    setIsCapturing(true);
    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const snapNum = `SNAP #${snapCounter}`;

      const newEvent: TimelineEvent = {
        id: `evt-${Date.now()}`,
        patientId: patient.id,
        timestamp: now.toISOString(),
        timeFormatted: timeStr,
        dateFormatted: 'Oct 24, 2023',
        category: 'OBSERVATION',
        title: `Observation Snap Review (${snapNum})`,
        description: `Optical analysis: Patient in ${liveTelemetry.posture}. Movement level: ${liveTelemetry.movementScore.toFixed(0)}%. No motor distress detected.`,
        severity: 'observation',
        snapDetails: {
          snapNumber: snapNum,
          imageUrl: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&auto=format&fit=crop&q=80',
          isMasked: privacyMask,
          movementDetected: liveTelemetry.movementScore > 30,
          posture: liveTelemetry.posture,
          gazeDirection: 'Forward, relaxed',
          confidence: 0.97,
          cameraRoom: `${patient.room} Overhead Cam`,
        },
        authorName: `${currentRole} (${patient.name} Care)`,
        authorRole: currentRole,
      };

      onAddTimelineEvent(newEvent);
      setSnapCounter(prev => prev + 1);
      setLastSnapTime(timeStr);
      setIsCapturing(false);
      setCaptureSuccessMessage(`${snapNum} captured & committed to Unified Timeline!`);
      setTimeout(() => setCaptureSuccessMessage(null), 4000);
    }, 600);
  };

  const handlePan = (dx: number, dy: number) => {
    setPanPosition(prev => ({
      x: Math.max(-50, Math.min(50, prev.x + dx)),
      y: Math.max(-50, Math.min(50, prev.y + dy)),
    }));
  };

  const resetPTZ = () => {
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
  };

  return (
    <div className="w-full flex flex-col gap-5" id="camera-observation-dashboard">
      {/* Dashboard Title & Mode Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold text-[#0b1c30] tracking-tight">Camera Observation Dashboard</h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
              LIVE FEED
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            AI Computer Vision, Bed Zone ROI, Pose Skeleton Tracking & Proximity Logic
          </p>
        </div>

        {/* Camera Source Selector & Quick Overlay Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowBedZone(!showBedZone)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              showBedZone 
                ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-2xs' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Crosshair className="w-3.5 h-3.5 text-emerald-700" />
            <span>{showBedZone ? 'Bed Zone: ON' : 'Bed Zone: OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPoseSkeletons(!showPoseSkeletons)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              showPoseSkeletons 
                ? 'bg-cyan-100 text-cyan-900 border border-cyan-300 shadow-2xs' 
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-cyan-700" />
            <span>{showPoseSkeletons ? 'Pose Skeletons: ON' : 'Skeletons: OFF'}</span>
          </button>

          <div className="bg-slate-100 p-1 rounded-lg border border-slate-200 flex items-center gap-1 text-xs">
            <button
              onClick={() => setCameraMode('simulation')}
              className={`px-3 py-1 rounded-md font-semibold transition-all ${
                cameraMode === 'simulation'
                  ? 'bg-white text-[#00478d] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Simulated Room
            </button>
            <button
              onClick={() => setCameraMode('webcam')}
              className={`px-3 py-1 rounded-md font-semibold transition-all flex items-center gap-1 ${
                cameraMode === 'webcam'
                  ? 'bg-[#00478d] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Live Webcam
            </button>
          </div>
        </div>
      </div>

      {webcamError && (
        <div className="bg-amber-50 border border-amber-200 text-amber-900 px-4 py-2.5 rounded-xl text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{webcamError}</span>
        </div>
      )}

      {captureSuccessMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 px-4 py-2.5 rounded-xl text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-bold">{captureSuccessMessage}</span>
          </div>
          <span className="text-[10px] text-emerald-700">Check the Timeline tab to inspect!</span>
        </div>
      )}

      {/* Main Viewport & Telemetry Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Dominant 8-column Viewport matching specifications */}
        <div className="lg:col-span-8 flex flex-col gap-3">
          <div className="relative w-full aspect-video bg-slate-950 rounded-2xl border-2 border-slate-800 overflow-hidden shadow-lg group select-none">
            {/* Real Webcam Video or Simulation Image */}
            {cameraMode === 'webcam' ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  transform: `scale(${zoomLevel}) translate(${panPosition.x}px, ${panPosition.y}px)`,
                  filter: privacyMask ? 'blur(16px)' : 'none',
                }}
                className="w-full h-full object-cover transition-transform duration-100"
              />
            ) : (
              <div
                style={{
                  transform: `scale(${zoomLevel}) translate(${panPosition.x}px, ${panPosition.y}px)`,
                  filter: privacyMask ? 'blur(16px)' : 'none',
                }}
                className="w-full h-full relative transition-transform duration-100"
              >
                {/* Clinical high-fidelity simulated patient bed background */}
                <img
                  src="https://images.unsplash.com/photo-1516549655169-df83a0774514?w=1200&auto=format&fit=crop&q=80"
                  alt="ICU Bedside Observation"
                  className="w-full h-full object-cover opacity-85 filter contrast-105"
                />
              </div>
            )}

            {/* AI Computer Vision Overlays */}
            {aiOverlays && !privacyMask && (
              <div className="absolute inset-0 pointer-events-none p-4 flex flex-col justify-between">
                {/* Visual Overlay: 1. Bed Zone Bounding Box */}
                {showBedZone && (
                  <div className="absolute top-[16%] left-[10%] w-[78%] h-[70%] border-2 border-dashed border-emerald-400/85 rounded-xl bg-emerald-500/5 flex flex-col justify-between p-2 shadow-[0_0_15px_rgba(52,211,153,0.15)]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 bg-emerald-950/90 text-emerald-300 border border-emerald-500/50 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                        <Crosshair className="w-3 h-3 text-emerald-400" />
                        <span>Bed Zone (Active ROI)</span>
                      </div>
                      <span className="text-[9px] font-mono text-emerald-300/90 bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-700">
                        ROI: [0.10, 0.16, 0.78, 0.70] • High Sensitivity
                      </span>
                    </div>

                    <div className="flex justify-between items-center text-[9px] font-mono text-emerald-400/80">
                      <span>Threshold: 0.05 mm/s</span>
                      <span className="bg-slate-950/80 px-1.5 py-0.5 rounded border border-slate-700">
                        {simZoneLocation === 'Inside Bed Zone' ? '🟢 Motion Inside ROI' : '🔴 Perimeter Filter Active'}
                      </span>
                    </div>
                  </div>
                )}

                {/* Visual Overlay: 2. Detected Pose Skeletons (Vertical vs Horizontal) */}
                {showPoseSkeletons && (
                  <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 1000 562">
                    {/* SVG Filters for Glow */}
                    <defs>
                      <filter id="cyanGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                      <filter id="tealGlow" x="-20%" y="-20%" width="140%" height="140%">
                        <feGaussianBlur stdDeviation="3" result="blur" />
                        <feComposite in="SourceGraphic" in2="blur" operator="over" />
                      </filter>
                    </defs>

                    {/* A. HORIZONTAL POSE SKELETON (Patient Lying Down) */}
                    {(simPose === 'Horizontal (Patient)' || simPose === 'Both (Staff Bedside)') && (
                      <g className="horizontal-skeleton" filter="url(#cyanGlow)">
                        {/* Bones */}
                        {/* Spine */}
                        <line x1="330" y1="280" x2="490" y2="280" stroke="#06b6d4" strokeWidth="4" strokeLinecap="round" />
                        {/* Shoulders */}
                        <line x1="360" y1="250" x2="360" y2="310" stroke="#06b6d4" strokeWidth="4" strokeLinecap="round" />
                        {/* Left Arm */}
                        <line x1="360" y1="250" x2="410" y2="230" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
                        <line x1="410" y1="230" x2={isSimulatingMotion ? "460" : "450"} y2={isSimulatingMotion ? "210" : "225"} stroke={isSimulatingMotion ? "#34d399" : "#06b6d4"} strokeWidth={isSimulatingMotion ? "5" : "3.5"} strokeLinecap="round" />
                        {/* Right Arm */}
                        <line x1="360" y1="310" x2="410" y2="325" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
                        <line x1="410" y1="325" x2="455" y2="335" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
                        {/* Pelvis */}
                        <line x1="490" y1="260" x2="490" y2="300" stroke="#06b6d4" strokeWidth="4" strokeLinecap="round" />
                        {/* Left Leg */}
                        <line x1="490" y1="265" x2="580" y2="270" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
                        <line x1="580" y1="270" x2="660" y2="275" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
                        {/* Right Leg */}
                        <line x1="490" y1="295" x2="580" y2="295" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
                        <line x1="580" y1="295" x2="660" y2="300" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />

                        {/* Joint Nodes */}
                        {/* Head */}
                        <circle cx="295" cy="280" r="18" fill="#0891b2" stroke="#22d3ee" strokeWidth="3" />
                        <circle cx="295" cy="280" r="6" fill="#ffffff" />
                        {/* Shoulders */}
                        <circle cx="360" cy="250" r="6" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.5" />
                        <circle cx="360" cy="310" r="6" fill="#22d3ee" stroke="#ffffff" strokeWidth="1.5" />
                        {/* Elbows */}
                        <circle cx="410" cy="230" r="5" fill="#22d3ee" />
                        <circle cx="410" cy="325" r="5" fill="#22d3ee" />
                        {/* Hands / Wrists (Flexion animated on trigger) */}
                        <circle cx={isSimulatingMotion ? "460" : "450"} cy={isSimulatingMotion ? "210" : "225"} r={isSimulatingMotion ? "9" : "6"} fill={isSimulatingMotion ? "#10b981" : "#22d3ee"} stroke="#ffffff" strokeWidth="2" className={isSimulatingMotion ? "animate-ping" : ""} />
                        <circle cx="455" cy="335" r="5" fill="#22d3ee" />
                        {/* Spine / Pelvis */}
                        <circle cx="430" cy="280" r="4.5" fill="#22d3ee" />
                        <circle cx="490" cy="265" r="5.5" fill="#22d3ee" />
                        <circle cx="490" cy="295" r="5.5" fill="#22d3ee" />
                        {/* Knees */}
                        <circle cx="580" cy="270" r="5" fill="#22d3ee" />
                        <circle cx="580" cy="295" r="5" fill="#22d3ee" />
                        {/* Feet */}
                        <circle cx="660" cy="275" r="5" fill="#22d3ee" />
                        <circle cx="660" cy="300" r="5" fill="#22d3ee" />
                      </g>
                    )}

                    {/* B. VERTICAL POSE SKELETON (Staff Standing) */}
                    {(simPose === 'Vertical (Staff)' || simPose === 'Both (Staff Bedside)') && (
                      <g className="vertical-skeleton" filter="url(#tealGlow)">
                        {/* Bones */}
                        {/* Spine */}
                        <line x1="740" y1="150" x2="740" y2="290" stroke="#14b8a6" strokeWidth="4.5" strokeLinecap="round" />
                        {/* Shoulders */}
                        <line x1="695" y1="180" x2="785" y2="180" stroke="#14b8a6" strokeWidth="4.5" strokeLinecap="round" />
                        {/* Left Arm (Reaching towards bed/patient) */}
                        <line x1="695" y1="180" x2="660" y2="235" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
                        <line x1="660" y1="235" x2="615" y2="270" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
                        {/* Right Arm */}
                        <line x1="785" y1="180" x2="805" y2="235" stroke="#14b8a6" strokeWidth="3.5" strokeLinecap="round" />
                        <line x1="805" y1="235" x2="795" y2="290" stroke="#14b8a6" strokeWidth="3.5" strokeLinecap="round" />
                        {/* Pelvis / Hips */}
                        <line x1="710" y1="290" x2="770" y2="290" stroke="#14b8a6" strokeWidth="4.5" strokeLinecap="round" />
                        {/* Left Leg */}
                        <line x1="720" y1="290" x2="715" y2="390" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
                        <line x1="715" y1="390" x2="710" y2="480" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
                        {/* Right Leg */}
                        <line x1="760" y1="290" x2="765" y2="390" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />
                        <line x1="765" y1="390" x2="770" y2="480" stroke="#14b8a6" strokeWidth="4" strokeLinecap="round" />

                        {/* Joint Nodes */}
                        {/* Head */}
                        <circle cx="740" cy="120" r="18" fill="#0f766e" stroke="#2dd4bf" strokeWidth="3" />
                        <circle cx="740" cy="120" r="6" fill="#ffffff" />
                        {/* Shoulders */}
                        <circle cx="695" cy="180" r="6" fill="#2dd4bf" stroke="#ffffff" strokeWidth="1.5" />
                        <circle cx="785" cy="180" r="6" fill="#2dd4bf" stroke="#ffffff" strokeWidth="1.5" />
                        {/* Elbows */}
                        <circle cx="660" cy="235" r="5" fill="#2dd4bf" />
                        <circle cx="805" cy="235" r="5" fill="#2dd4bf" />
                        {/* Hands */}
                        <circle cx="615" cy="270" r="6" fill="#2dd4bf" stroke="#ffffff" strokeWidth="1.5" />
                        <circle cx="795" cy="290" r="5" fill="#2dd4bf" />
                        {/* Pelvis & Spine */}
                        <circle cx="740" cy="235" r="4.5" fill="#2dd4bf" />
                        <circle cx="720" cy="290" r="5.5" fill="#2dd4bf" />
                        <circle cx="760" cy="290" r="5.5" fill="#2dd4bf" />
                        {/* Knees */}
                        <circle cx="715" cy="390" r="5.5" fill="#2dd4bf" />
                        <circle cx="765" cy="390" r="5.5" fill="#2dd4bf" />
                        {/* Feet */}
                        <circle cx="710" cy="480" r="6" fill="#2dd4bf" />
                        <circle cx="770" cy="480" r="6" fill="#2dd4bf" />
                      </g>
                    )}

                    {/* Proximity Laser between Staff & Patient */}
                    {(simPose === 'Vertical (Staff)' || simPose === 'Both (Staff Bedside)') && (
                      <g className="proximity-laser">
                        <line 
                          x1="460" 
                          y1="250" 
                          x2="615" 
                          y2="270" 
                          stroke={isInteractionModeActive ? "#f59e0b" : "#94a3b8"} 
                          strokeWidth={isInteractionModeActive ? "3" : "1.5"} 
                          strokeDasharray={isInteractionModeActive ? "6,4" : "4,4"} 
                        />
                      </g>
                    )}
                  </svg>
                )}

                {/* Skeletons Label Badges */}
                {showPoseSkeletons && (
                  <div className="absolute top-[18%] left-[12%] right-[12%] pointer-events-none flex justify-between">
                    {(simPose === 'Horizontal (Patient)' || simPose === 'Both (Staff Bedside)') && (
                      <div className="bg-slate-950/90 border border-cyan-400 text-cyan-300 px-2 py-0.5 rounded text-[10px] font-mono font-bold shadow-xs">
                        Pose Skeleton: Horizontal (Patient Lying) [98.2%]
                      </div>
                    )}
                    {(simPose === 'Vertical (Staff)' || simPose === 'Both (Staff Bedside)') && (
                      <div className="bg-slate-950/90 border border-teal-400 text-teal-300 px-2 py-0.5 rounded text-[10px] font-mono font-bold shadow-xs ml-auto">
                        Pose Skeleton: Vertical (Staff Standing) [99.1%]
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Top-Left: LIVE Badge & Room */}
            <div className="absolute top-3.5 left-3.5 flex items-center gap-2">
              <span className="bg-red-600/90 text-white text-[10px] font-bold font-mono px-2 py-0.5 rounded tracking-wider uppercase flex items-center gap-1.5 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
                LIVE
              </span>
              <span className="bg-slate-900/85 backdrop-blur-xs text-slate-200 text-xs font-mono px-2.5 py-0.5 rounded border border-slate-700">
                {patient.room} • Cam 01 (Overhead 4K)
              </span>
            </div>

            {/* Top-Right: REAL-TIME STATUS TEXT BADGE ('Mode: Monitoring' or 'Mode: Interaction Detected.') */}
            <div className="absolute top-3.5 right-3.5 flex items-center gap-2">
              <div 
                id="realtime-camera-mode-status"
                className={`px-3 py-1 rounded-lg font-mono font-extrabold text-xs flex items-center gap-1.5 shadow-md border transition-all ${
                  realTimeModeLabel === 'Mode: Interaction Detected.'
                    ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-400/40 animate-pulse'
                    : 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-emerald-900/30'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{realTimeModeLabel}</span>
              </div>
            </div>

            {/* Bottom Telemetry Status Ribbon inside Viewport */}
            <div className="absolute bottom-14 inset-x-3.5 flex items-center justify-between text-[11px] font-mono pointer-events-none">
              <div className="bg-slate-950/85 backdrop-blur-md px-2.5 py-1 rounded border border-slate-800 text-slate-300 flex items-center gap-2">
                <span>ZONE: <strong className="text-emerald-400">{simZoneLocation}</strong></span>
                <span>•</span>
                <span>POSE: <strong className="text-cyan-300">{simPose}</strong></span>
                <span>•</span>
                <span>PROXIMITY: <strong className={isInteractionModeActive ? 'text-amber-400' : 'text-slate-200'}>{simProximityMeters.toFixed(1)}m</strong></span>
              </div>

              {isInteractionModeActive && (
                <div className="bg-amber-950/90 border border-amber-500 text-amber-200 px-2.5 py-1 rounded font-bold">
                  ⚡ Proximity &le; 1.5m • Alert Suppression Active
                </div>
              )}
            </div>

            {/* Bottom Controls Bar inside Viewport */}
            <div className="absolute bottom-3 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-xl border border-slate-700 text-white text-xs">
              <div className="flex items-center gap-2">
                {/* Privacy toggle */}
                <button
                  onClick={() => setPrivacyMask(!privacyMask)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
                    privacyMask
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  }`}
                  title="Toggle Privacy Blur Mask"
                >
                  {privacyMask ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{privacyMask ? 'Blur ON' : 'Clear View'}</span>
                </button>

                {/* AI overlay toggle */}
                <button
                  onClick={() => setAiOverlays(!aiOverlays)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-semibold text-xs transition-all cursor-pointer ${
                    aiOverlays
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                  title="Toggle AI Neurological Landmarks"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>AI Landmarks</span>
                </button>
              </div>

              {/* PTZ Zoom shortcuts */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-slate-800 px-2 py-0.5 rounded-lg border border-slate-700">
                  <button
                    onClick={() => setZoomLevel(prev => Math.max(1, prev - 0.25))}
                    className="p-1 hover:bg-slate-700 rounded text-slate-300 cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut className="w-3 h-3" />
                  </button>
                  <span className="font-mono text-[11px] px-1 text-slate-200">{zoomLevel.toFixed(2)}x</span>
                  <button
                    onClick={() => setZoomLevel(prev => Math.min(3, prev + 0.25))}
                    className="p-1 hover:bg-slate-700 rounded text-slate-300 cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn className="w-3 h-3" />
                  </button>
                </div>

                <button
                  onClick={resetPTZ}
                  className="px-2 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 text-[11px] font-medium cursor-pointer"
                >
                  Reset
                </button>

                {/* Instant Snap Capture Button */}
                <button
                  onClick={handleCaptureInstantSnap}
                  disabled={isCapturing}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#00478d] hover:bg-[#005eb8] text-white font-bold text-xs active:scale-95 transition-all shadow-sm cursor-pointer"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>{isCapturing ? 'Snapping...' : 'Capture Snap'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* AI Alert Triage Verification & Quick Test Strip */}
          <div className="bg-white border border-[#c2c6d4]/80 rounded-2xl p-4 shadow-xs flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#00478d]" />
                <span className="text-xs sm:text-sm font-bold text-[#0b1c30]">
                  AI Alert Triage & Proximity Simulator
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-50 text-[#00478d] font-bold border border-blue-200">
                  {realTimeModeLabel}
                </span>
              </div>

              {/* TEST BUTTON: SIMULATE MOVEMENT (Requested by User) */}
              <button
                type="button"
                id="simulate-movement-button"
                onClick={() => handleSimulateMovement()}
                disabled={isSimulatingMotion}
                className="w-full sm:w-auto px-4 py-2 rounded-xl bg-[#00478d] hover:bg-[#005eb8] active:scale-98 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                <Zap className="w-4 h-4 text-cyan-300 animate-bounce" />
                <span>{isSimulatingMotion ? 'Testing AI Triage...' : 'Simulate Movement'}</span>
              </button>
            </div>

            {/* Quick 4 Clinical Simulation Scenarios */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Inside Bed Zone');
                  setSimPose('Horizontal (Patient)');
                  setSimProximityMeters(2.4);
                  setSimBodyPart('Right Hand / Digits');
                  setSimIntensity(82);
                  handleSimulateMovement('Right Hand / Digits', 82, 'Inside Bed Zone', 'Horizontal (Patient)', 2.4);
                }}
                className="p-2 rounded-xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-left transition-all cursor-pointer"
              >
                <span className="block text-[11px] font-bold text-emerald-950">1. Spontaneous Hand</span>
                <span className="text-[10px] text-emerald-700 block mt-0.5">Horizontal • Multi-Role Alert</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Inside Bed Zone');
                  setSimPose('Both (Staff Bedside)');
                  setSimProximityMeters(0.8);
                  setSimBodyPart('Assisted Reposition Turn');
                  setSimIntensity(65);
                  handleSimulateMovement('Assisted Reposition Turn', 65, 'Inside Bed Zone', 'Both (Staff Bedside)', 0.8);
                }}
                className="p-2 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 text-left transition-all cursor-pointer"
              >
                <span className="block text-[11px] font-bold text-amber-950">2. Interaction (&le;1.5m)</span>
                <span className="text-[10px] text-amber-700 block mt-0.5">0.8m • Alert Suppressed</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Inside Bed Zone');
                  setSimPose('Vertical (Staff)');
                  setSimProximityMeters(1.8);
                  setSimBodyPart('Staff Standing');
                  setSimIntensity(30);
                  handleSimulateMovement('Staff Standing', 30, 'Inside Bed Zone', 'Vertical (Staff)', 1.8);
                }}
                className="p-2 rounded-xl border border-teal-200 bg-teal-50/60 hover:bg-teal-100/70 text-left transition-all cursor-pointer"
              >
                <span className="block text-[11px] font-bold text-teal-950">3. Provider Visit</span>
                <span className="text-[10px] text-teal-700 block mt-0.5">Vertical • Log Visit Event</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSimZoneLocation('Outside Bed Zone (Ignored)');
                  setSimPose('Vertical (Staff)');
                  setSimProximityMeters(3.2);
                  setSimBodyPart('Hallway Motion');
                  setSimIntensity(45);
                  handleSimulateMovement('Hallway Motion', 45, 'Outside Bed Zone (Ignored)', 'Vertical (Staff)', 3.2);
                }}
                className="p-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition-all cursor-pointer"
              >
                <span className="block text-[11px] font-bold text-slate-800">4. Outside Bed Zone</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">ROI Filter • Movement Ignored</span>
              </button>
            </div>

            {/* Interactive Object & Proximity Parameters */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
              {/* Parameter 1: Bed Zone Selection */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Zone Location (ROI):</label>
                <select
                  value={simZoneLocation}
                  onChange={(e) => setSimZoneLocation(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5 text-slate-800 font-medium text-xs"
                >
                  <option value="Inside Bed Zone">Inside Bed Zone (Active ROI)</option>
                  <option value="Outside Bed Zone (Ignored)">Outside Bed Zone (Ignored)</option>
                </select>
              </div>

              {/* Parameter 2: Pose Classification */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Pose Classification:</label>
                <select
                  value={simPose}
                  onChange={(e) => setSimPose(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-1.5 text-slate-800 font-medium text-xs"
                >
                  <option value="Horizontal (Patient)">Horizontal (Patient Lying)</option>
                  <option value="Vertical (Staff)">Vertical (Staff Standing)</option>
                  <option value="Both (Staff Bedside)">Both (Staff Bedside + Patient Lying)</option>
                </select>
              </div>

              {/* Parameter 3: Proximity Distance Slider */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-slate-700">Proximity Distance:</label>
                  <span className={`font-mono font-bold text-xs ${isInteractionModeActive ? 'text-amber-600' : 'text-[#00478d]'}`}>
                    {simProximityMeters.toFixed(1)} m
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
              </div>
            </div>

            {/* Live Console Output Box inside UI */}
            {lastTriageLog && (
              <div className="mt-1 p-3 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-[11px] space-y-1">
                <div className="flex items-center justify-between text-slate-400 pb-1 border-b border-slate-800">
                  <span className="flex items-center gap-1.5 text-cyan-400 font-bold">
                    <Terminal className="w-3.5 h-3.5" />
                    SnapSense AI Console Log Output
                  </span>
                  <span className="text-[10px]">{lastTriageLog.time}</span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    lastTriageLog.decision === 'DISPATCHED_SPONTANEOUS'
                      ? 'bg-emerald-900 text-emerald-300 border border-emerald-700'
                      : lastTriageLog.decision === 'SUPPRESSED_PROXIMITY'
                      ? 'bg-amber-900 text-amber-300 border border-amber-700'
                      : lastTriageLog.decision === 'SUPPRESSED_STAFF'
                      ? 'bg-teal-900 text-teal-300 border border-teal-700'
                      : 'bg-slate-800 text-slate-300 border border-slate-700'
                  }`}>
                    {lastTriageLog.modeText}
                  </span>
                  <span className="text-white font-bold">{lastTriageLog.message}</span>
                </div>
                <p className="text-slate-300 text-[10px]">{lastTriageLog.details}</p>
                <div className="text-[10px] text-slate-500 pt-0.5">
                  💡 Check your Browser DevTools Console (F12) to view the full detailed JavaScript console.log statements.
                </div>
              </div>
            )}
          </div>
        </div>

        {/* 4-Column Live Neurological Telemetry Sidebar */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* AI Status & Rule Overview Card */}
          <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-4 shadow-xs">
            <h3 className="text-sm font-bold text-[#0b1c30] mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#00478d]" />
                AI Vision Status & Rules
              </span>
              <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                realTimeModeLabel === 'Mode: Interaction Detected.'
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
              }`}>
                {realTimeModeLabel}
              </span>
            </h3>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <Crosshair className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Bed Zone ROI Filter:</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Camera strictly monitors the bed perimeter. Outside movement is filtered out without false alerts.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <Activity className="w-3.5 h-3.5 text-blue-600" />
                  <span>Pose Skeletons (Vertical vs Horizontal):</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Standing vertical posture identifies staff. Horizontal posture activates high-sensitivity patient micro-movement tracking.
                </p>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                  <span>Contextual Proximity (&le; 1.5m):</span>
                </div>
                <p className="text-[11px] text-slate-600 leading-snug">
                  Bedside staff presence triggers <em>Interaction Mode</em>. Suppresses false emergency alerts to family & nurses.
                </p>
              </div>
            </div>
          </div>

          {/* AI Optical Telemetry Card */}
          <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-4 shadow-xs">
            <h3 className="text-sm font-bold text-[#0b1c30] mb-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#00478d]" />
                Camera PPG & Motion Telemetry
              </span>
              <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                ACTIVE
              </span>
            </h3>

            <div className="space-y-3 text-xs">
              {/* Optical PPG Heart Rate */}
              <div className="bg-[#f8f9ff] p-3 rounded-lg border border-[#c2c6d4]/60">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-500 font-medium flex items-center gap-1">
                    <Heart className="w-3.5 h-3.5 text-rose-500" />
                    Camera PPG Pulse Estimation
                  </span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{liveTelemetry.cameraHR} bpm</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-rose-500 h-full rounded-full animate-pulse" style={{ width: `${(liveTelemetry.cameraHR / 140) * 100}%` }}></div>
                </div>
              </div>

              {/* Respiratory Rate from Chest Rise */}
              <div className="bg-[#f8f9ff] p-3 rounded-lg border border-[#c2c6d4]/60">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-500 font-medium">Optical Chest Expansion (RR)</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{liveTelemetry.cameraRR} rpm</span>
                </div>
                <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-[#00478d] h-full rounded-full" style={{ width: `${(liveTelemetry.cameraRR / 30) * 100}%` }}></div>
                </div>
              </div>

              {/* Facial Symmetry Score */}
              <div className="bg-[#f8f9ff] p-3 rounded-lg border border-[#c2c6d4]/60">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-500 font-medium">Facial Symmetry Index</span>
                  <span className="font-mono font-bold text-[#13735D] text-sm">{liveTelemetry.facialSymmetry}%</span>
                </div>
                <p className="text-[10px] text-slate-400">Continuous bilateral facial landmark alignment</p>
              </div>
            </div>
          </div>

          {/* Automated Snap Scheduler Card */}
          <div className="bg-white border border-[#c2c6d4]/80 rounded-xl p-4 shadow-xs text-xs space-y-3">
            <h3 className="text-sm font-bold text-[#0b1c30] flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#00478d]" />
              Automated Snap Telemetry
            </h3>

            <div className="flex justify-between items-center bg-slate-50 p-2.5 rounded border border-slate-200">
              <span className="text-slate-600">Auto-Snap Frequency:</span>
              <select
                value={autoSnapInterval}
                onChange={(e) => setAutoSnapInterval(Number(e.target.value))}
                className="bg-white border border-slate-300 rounded px-2 py-1 font-bold text-slate-800 cursor-pointer"
              >
                <option value={5}>Every 5 min</option>
                <option value={15}>Every 15 min (Standard)</option>
                <option value={30}>Every 30 min</option>
                <option value={60}>Every 1 hour</option>
              </select>
            </div>

            <div className="flex justify-between items-center text-slate-500 text-[11px] px-1">
              <span>Last Snapshot: <strong>{lastSnapTime}</strong></span>
              <span>Next Snapshot in: <strong>~9 min</strong></span>
            </div>

            <button
              onClick={handleCaptureInstantSnap}
              disabled={isCapturing}
              className="w-full bg-[#00478d] text-white py-2 rounded-lg font-bold hover:bg-[#005eb8] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Log Manual Snap Now</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
