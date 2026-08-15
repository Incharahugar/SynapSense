import { Router, Request, Response } from 'express';
import { Patient } from '../models/Patient';

const router = Router();

/**
 * GET /api/patients
 * Retrieve all patients in the department
 */
router.get('/', async (_req: Request, res: Response): Promise<void> => {
  try {
    const patients = await Patient.find().sort({ room: 1 });
    res.status(200).json({ success: true, count: patients.length, data: patients });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/patients/:id
 * Retrieve a single patient by ID or MRN
 */
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const patient = await Patient.findOne({
      $or: [{ _id: req.params.id }, { mrn: req.params.id }, { id: req.params.id }],
    });

    if (!patient) {
      res.status(404).json({ success: false, error: 'Patient not found' });
      return;
    }

    res.status(200).json({ success: true, data: patient });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * POST /api/patients
 * Create a new patient record
 */
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json({ success: true, message: 'Patient created successfully', data: patient });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * PUT /api/patients/:id
 * Update patient core info
 */
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!patient) {
      res.status(404).json({ success: false, error: 'Patient not found' });
      return;
    }

    res.status(200).json({ success: true, data: patient });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * PATCH /api/patients/:id/vitals
 * Update patient shift vitals
 */
router.patch('/:id/vitals', async (req: Request, res: Response): Promise<void> => {
  try {
    const { bp, hr, spo2, temp, rr, gcs } = req.body;
    const nowFormatted = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      res.status(404).json({ success: false, error: 'Patient not found' });
      return;
    }

    patient.vitals = {
      bp: bp || patient.vitals.bp,
      hr: hr !== undefined ? Number(hr) : patient.vitals.hr,
      spo2: spo2 !== undefined ? Number(spo2) : patient.vitals.spo2,
      temp: temp !== undefined ? Number(temp) : patient.vitals.temp,
      rr: rr !== undefined ? Number(rr) : patient.vitals.rr,
      gcs: gcs !== undefined ? Number(gcs) : patient.vitals.gcs,
      lastUpdated: nowFormatted,
    };

    await patient.save();

    // Broadcast updated vitals via Socket.io if attached to app
    const io = req.app.get('socketio');
    if (io) {
      io.emit('vitals:updated', { patientId: patient._id, vitals: patient.vitals });
    }

    res.status(200).json({ success: true, data: patient });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

/**
 * PATCH /api/patients/:id/modules/:moduleKey
 * Update dynamic neuro module assessment (e.g. doc_coma, stroke, cognitive)
 */
router.patch('/:id/modules/:moduleKey', async (req: Request, res: Response): Promise<void> => {
  try {
    const { id, moduleKey } = req.params;
    const assessmentData = req.body;

    const patient = await Patient.findById(id);
    if (!patient) {
      res.status(404).json({ success: false, error: 'Patient not found' });
      return;
    }

    if (!patient.moduleData) {
      patient.moduleData = {};
    }

    (patient.moduleData as any)[moduleKey] = {
      ...(patient.moduleData as any)[moduleKey],
      ...assessmentData,
      lastUpdated: new Date().toISOString(),
    };

    patient.markModified('moduleData');
    await patient.save();

    // Broadcast module update
    const io = req.app.get('socketio');
    if (io) {
      io.emit('module:updated', { patientId: id, moduleKey, data: (patient.moduleData as any)[moduleKey] });
    }

    res.status(200).json({
      success: true,
      message: `Assessment for module '${moduleKey}' saved to MongoDB`,
      data: patient,
    });
  } catch (error: any) {
    res.status(400).json({ success: false, error: error.message });
  }
});

export default router;
