import { Router, Request, Response } from 'express';
import { ClinicalAlert } from '../models/ClinicalAlert';
import { TimelineEvent } from '../models/TimelineEvent';

const router = Router();

/**
 * GET /api/alerts
 * Retrieve clinical alerts
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientId, acknowledged } = req.query;
    const filter: any = {};

    if (patientId) filter.patientId = patientId;
    if (acknowledged !== undefined) filter.acknowledged = acknowledged === 'true';

    const alerts = await ClinicalAlert.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: alerts.length, data: alerts });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/alerts
 * Dispatch new clinical alert with real-time Socket.io emission
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const now = new Date();
    const alertData = {
      ...req.body,
      timestamp: req.body.timestamp || now.toISOString(),
      timeFormatted: req.body.timeFormatted || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const newAlert = await ClinicalAlert.create(alertData);

    // Real-time broadcast via Socket.io
    const io = req.app.get('socketio');
    if (io) {
      io.emit('alert:new', newAlert);
      if (newAlert.level === 'CRITICAL') {
        io.emit('alert:critical', newAlert);
      }
    }

    res.status(201).json({ success: true, data: newAlert });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * PATCH /api/alerts/:id/acknowledge
 * Nurse / Doctor alert acknowledgement
 */
router.patch('/:id/acknowledge', async (req: Request, res: Response): Promise<void> => {
  try {
    const { acknowledgedBy } = req.body;
    const alert = await ClinicalAlert.findById(req.params.id);

    if (!alert) {
      res.status(404).json({ success: false, error: 'Alert not found' });
      return;
    }

    alert.acknowledged = true;
    alert.acknowledgedBy = acknowledgedBy || 'Staff';
    await alert.save();

    const io = req.app.get('socketio');
    if (io) {
      io.emit('alert:acknowledged', { alertId: alert._id, acknowledgedBy: alert.acknowledgedBy });
    }

    res.status(200).json({ success: true, data: alert });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/alerts/emergency
 * Broadcast hospital emergency (Code Blue, Rapid Response, Stroke Code)
 */
router.post('/emergency', async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientId, type, callerName, callerRole, room } = req.body;
    const now = new Date();
    const timeFormatted = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Create Critical Alert
    const emergencyAlert = await ClinicalAlert.create({
      patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      level: 'CRITICAL',
      title: `${type} Dispatched`,
      message: `Emergency response broadcast initiated for room ${room}.`,
      source: 'Nurse Call',
      acknowledged: false,
      actionRequired: 'Bedside resuscitation team en route.',
    });

    // 2. Create Critical Timeline Event
    const emergencyEvent = await TimelineEvent.create({
      patientId,
      timestamp: now.toISOString(),
      timeFormatted,
      dateFormatted: now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
      category: 'CRITICAL',
      title: `${type} Activated`,
      description: `Hospital resuscitation team dispatched to room ${room} by ${callerName} (${callerRole}).`,
      severity: 'critical',
      authorName: callerName,
      authorRole: callerRole,
    });

    // 3. Socket.io high-priority broadcast
    const io = req.app.get('socketio');
    if (io) {
      io.emit('emergency:broadcast', {
        type,
        alert: emergencyAlert,
        event: emergencyEvent,
      });
    }

    res.status(201).json({
      success: true,
      message: `${type} broadcasted to all clinical units`,
      alert: emergencyAlert,
      event: emergencyEvent,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
