import { Router, Request, Response } from 'express';
import { PatientMovement } from '../models/PatientMovement';
import { TimelineEvent } from '../models/TimelineEvent';
import { ClinicalAlert } from '../models/ClinicalAlert';

const router = Router();

/**
 * GET /api/movements
 * Retrieve recorded patient movements
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientId, limit = 50 } = req.query;
    const filter: any = {};
    if (patientId) filter.patientId = patientId;

    const movements = await PatientMovement.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.status(200).json({ success: true, count: movements.length, data: movements });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/movements
 * Store a new movement event detected by Camera AI / Optical Flow
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const now = new Date();
    const movement = await PatientMovement.create({
      ...req.body,
      timestamp: req.body.timestamp || now.toISOString(),
      timeFormatted: req.body.timeFormatted || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      hour: req.body.hour !== undefined ? req.body.hour : now.getHours(),
    });

    const io = req.app.get('socketio');
    if (io) {
      io.emit('movement:detected', movement);
    }

    res.status(201).json({ success: true, data: movement });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/movements/simulate
 * Simulates movement with Bed Zone ROI, Pose classification, and Proximity Alert Triage logic
 */
router.post('/simulate', async (req: Request, res: Response): Promise<void> => {
  try {
    const {
      patientId,
      bodyPart = 'Right Hand / Digits',
      intensity = 82,
      zoneLocation = 'Inside Bed Zone',
      poseClassification = 'Horizontal (Patient)',
      proximityDistanceMeters = 2.4,
    } = req.body;

    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const isInteractionMode =
      zoneLocation === 'Inside Bed Zone' &&
      (poseClassification === 'Vertical (Staff)' || poseClassification === 'Both (Staff Bedside)') &&
      proximityDistanceMeters <= 1.5;

    // CASE 1: Outside Bed Zone ROI -> Filtered Out
    if (zoneLocation === 'Outside Bed Zone (Ignored)') {
      res.status(200).json({
        success: true,
        triaged: 'SUPPRESSED_ZONE',
        mode: 'Mode: Monitoring',
        message: 'Alert Suppressed: Movement outside Bed Zone ROI',
        details: 'Perimeter motion filtered out. No alert or snapshot stored.',
      });
      return;
    }

    // CASE 2: Staff Standing Bedside (Vertical Pose)
    if (poseClassification === 'Vertical (Staff)') {
      const visitEvent = await TimelineEvent.create({
        patientId,
        timestamp: now.toISOString(),
        timeFormatted,
        dateFormatted: now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
        category: 'OBSERVATION',
        title: 'Provider Visit: Bedside Presence',
        description: `Staff member detected standing at bedside (${proximityDistanceMeters}m). Movement alerts suppressed.`,
        authorName: 'SnapSense Vision AI',
        authorRole: 'Nurse',
        severity: 'observation',
        movementNature: 'Provider Visit',
        isProviderVisit: true,
      });

      const io = req.app.get('socketio');
      if (io) io.emit('timeline:new_event', visitEvent);

      res.status(200).json({
        success: true,
        triaged: 'SUPPRESSED_STAFF',
        mode: proximityDistanceMeters <= 1.5 ? 'Mode: Interaction Detected.' : 'Mode: Monitoring',
        message: 'Provider Visit Logged (Spontaneous Alerts Suppressed)',
        event: visitEvent,
      });
      return;
    }

    // CASE 3: Bedside Interaction Mode (<= 1.5m)
    if (isInteractionMode) {
      const assistedEvent = await TimelineEvent.create({
        patientId,
        timestamp: now.toISOString(),
        timeFormatted,
        dateFormatted: now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
        category: 'OBSERVATION',
        title: `Assisted Movement: ${bodyPart} (${intensity}%)`,
        description: `Movement detected during staff bedside interaction (${proximityDistanceMeters}m). Categorized as Assisted/Provider-Induced.`,
        authorName: 'SnapSense Proximity AI',
        authorRole: 'Nurse',
        severity: 'observation',
        movementNature: 'Assisted / Provider-Induced',
      });

      const io = req.app.get('socketio');
      if (io) io.emit('timeline:new_event', assistedEvent);

      res.status(200).json({
        success: true,
        triaged: 'SUPPRESSED_PROXIMITY',
        mode: 'Mode: Interaction Detected.',
        message: 'Alert Suppressed: Bedside Interaction Mode Active (<= 1.5m)',
        event: assistedEvent,
      });
      return;
    }

    // CASE 4: Spontaneous Patient Movement (Horizontal Pose) -> Dispatched to Doctor, Nurse, Family
    const movement = await PatientMovement.create({
      patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      hour: now.getHours(),
      intensity,
      bodyPart,
      triggerType: 'Camera AI',
      snapNumber: `SNAP #${Math.floor(400 + Math.random() * 100)}`,
      recoverySignificance: 'High',
      crsImpact: 'CRS-R Motor Score +1 (Voluntary movement)',
      aiInsight: `${bodyPart} voluntary movement detected. Progressing towards consciousness emergence.`,
      notifiedRoles: ['Doctor', 'Nurse', 'Family'],
      poseClassification,
      zoneLocation,
      movementNature: 'Spontaneous Patient Movement',
      proximityDistanceMeters,
    });

    const timelineEvent = await TimelineEvent.create({
      patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
      category: 'OBSERVATION',
      title: `Spontaneous Movement: ${bodyPart} (${intensity}%)`,
      description: `Spontaneous voluntary motor emergence in Horizontal Pose (Intensity ${intensity}%).`,
      authorName: 'SnapSense Coma Care AI',
      authorRole: 'Doctor',
      severity: intensity >= 75 ? 'routine' : 'observation',
      movementNature: 'Spontaneous Patient Movement',
    });

    const alert = await ClinicalAlert.create({
      patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      level: 'INFO',
      title: `Spontaneous Movement: ${bodyPart}`,
      message: `Voluntary motor activity (${intensity}%) detected in Room 402.`,
      source: 'Camera AI',
      acknowledged: false,
      actionRequired: 'Assess neurological emergence / CRS-R validation',
    });

    const io = req.app.get('socketio');
    if (io) {
      io.emit('movement:detected', movement);
      io.emit('timeline:new_event', timelineEvent);
      io.emit('alert:new', alert);
    }

    res.status(201).json({
      success: true,
      triaged: 'DISPATCHED_SPONTANEOUS',
      mode: 'Mode: Monitoring',
      message: `Spontaneous Movement Dispatched to Doctor, Nurse & Family`,
      movement,
      timelineEvent,
      alert,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
