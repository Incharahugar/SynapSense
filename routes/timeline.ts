import { Router, Request, Response } from 'express';
import { TimelineEvent } from '../models/TimelineEvent';

const router = Router();

/**
 * GET /api/timeline
 * Fetch all timeline events (optional filter by patientId)
 */
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { patientId, category, limit = 100 } = req.query;
    const filter: any = {};

    if (patientId) filter.patientId = patientId;
    if (category) filter.category = category;

    const events = await TimelineEvent.find(filter)
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/timeline
 * Add a new clinical note, observation, medication pass, or snapshot event
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const now = new Date();
    const eventData = {
      ...req.body,
      timestamp: req.body.timestamp || now.toISOString(),
      timeFormatted: req.body.timeFormatted || now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      dateFormatted: req.body.dateFormatted || now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
    };

    const newEvent = await TimelineEvent.create(eventData);

    // Broadcast new event in real time via Socket.io
    const io = req.app.get('socketio');
    if (io) {
      io.emit('timeline:new_event', newEvent);
    }

    res.status(201).json({ success: true, data: newEvent });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;
