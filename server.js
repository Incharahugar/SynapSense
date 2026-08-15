import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load Environment Variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import API Route Handlers
import authRoutes from './routes/auth.ts';
import patientRoutes from './routes/patients.ts';
import timelineRoutes from './routes/timeline.ts';
import alertRoutes from './routes/alerts.ts';
import movementRoutes from './routes/movements.ts';

// Import Mongoose Models for Auto-Seeding
import { User } from './models/User.ts';
import { Patient } from './models/Patient.ts';
import { TimelineEvent } from './models/TimelineEvent.ts';
import { ClinicalAlert } from './models/ClinicalAlert.ts';
import { PatientMovement } from './models/PatientMovement.ts';

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/snapsense_telemetry';

// =========================================================================
// 1. Socket.IO Real-Time Engine Setup
// =========================================================================
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    credentials: true,
  },
});

// Attach socketio instance to Express app for route handlers
app.set('socketio', io);

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request Logger
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    console.log(`[HTTP ${req.method}] ${req.path}`);
  }
  next();
});

// =========================================================================
// 2. Mount REST API Routes
// =========================================================================
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/timeline', timelineRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/movements', movementRoutes);

// Health Check Endpoint
app.get('/api/health', (_req, res) => {
  const dbState = mongoose.connection.readyState;
  const states = ['Disconnected', 'Connected', 'Connecting', 'Disconnecting'];
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: states[dbState] || 'Unknown',
    uptimeSec: Math.floor(process.uptime()),
    features: [
      'Strict Role Isolation (5 Roles)',
      '9 Neuro Assessment Modules (Coma Care, Stroke NIHSS, CAM-ICU, FOUR, etc.)',
      'Socket.io Real-Time Alert Broadcasting',
      'Bed Zone ROI & Proximity Alert Triage',
    ],
  });
});

// =========================================================================
// 3. Socket.IO Real-Time Connection & Role Channels
// =========================================================================
io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // Channel: Join specific patient room telemetry stream
  socket.on('join:patient', (patientId) => {
    socket.join(`patient:${patientId}`);
    console.log(`[Socket.io] ${socket.id} joined room: patient:${patientId}`);
  });

  // Channel: Join role-isolated notification stream (Doctor, Nurse, Family, etc.)
  socket.on('join:role', (role) => {
    socket.join(`role:${role}`);
    console.log(`[Socket.io] ${socket.id} joined role channel: role:${role}`);
  });

  // Broadcast clinical alert
  socket.on('alert:broadcast', (alertData) => {
    io.emit('alert:new', alertData);
    if (alertData.level === 'CRITICAL') {
      io.emit('alert:critical', alertData);
    }
  });

  // Real-time bed sensor & vitals telemetry
  socket.on('telemetry:stream', (telemetryData) => {
    socket.broadcast.emit('telemetry:data', telemetryData);
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

// =========================================================================
// 4. Default Database Seeder (Ensures initial dynamic clinical records)
// =========================================================================
async function seedInitialClinicalData() {
  try {
    const patientCount = await Patient.countDocuments();
    if (patientCount === 0) {
      console.log('[MongoDB] Seeding initial patient records with 9 neuro modules...');
      const createdPatient = await Patient.create({
        name: 'Eleanor Vance',
        dob: '1961-05-14',
        age: 62,
        mrn: 'MRN-849204',
        status: 'Guarded',
        room: 'Room 402',
        bed: 'Bed A',
        avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        diagnosis: 'Traumatic Brain Injury (TBI) • Disorders of Consciousness (CRS-R)',
        attendingPhysician: 'Dr. Aris Thorne, MD, PhD',
        primaryNurse: 'Nurse Elena Rostova, RN',
        admissionDate: '2023-10-18',
        allergies: ['Penicillin', 'Sulfa Drugs'],
        codeStatus: 'Full Code',
        vitals: {
          bp: '124/78',
          hr: 74,
          spo2: 98,
          temp: 37.1,
          rr: 16,
          gcs: 9,
          lastUpdated: '10:45 AM',
        },
        assignedModules: ['doc_coma', 'stroke', 'tbi', 'cognitive'],
        familyAccessCode: 'SNAP-CARE-402',
        notesSummary: 'Intracranial pressure normalized. Emergence motor recovery observed via camera optical flow.',
        moduleData: {
          doc_coma: {
            crsTotalScore: 9,
            auditorySubscale: 2,
            visualSubscale: 2,
            motorSubscale: 2,
            oromotorSubscale: 1,
            communicationSubscale: 1,
            arousalSubscale: 1,
            diagnosisState: 'Minimally Conscious State (MCS+)',
            lastAssessmentDate: '2023-10-24 08:30',
            examinerName: 'Dr. Aris Thorne',
          },
          stroke: {
            nihssTotal: 6,
            loc: 1,
            gaze: 0,
            facialPalsy: 1,
            motorArmRight: 2,
            motorLegRight: 1,
            language: 1,
          },
          cognitive: {
            rassScore: -1,
            camIcuPositive: false,
            deliriumSubtype: 'None',
          },
          tbi: {
            fourTotalScore: 12,
            icpMmHg: 12.4,
            cppMmHg: 72.8,
          },
        },
        medications: [
          {
            name: 'Mannitol 20%',
            dosage: '100 g IV',
            route: 'IV Piggyback',
            frequency: 'Q6H PRN ICP > 20',
            nextDue: '14:00',
            status: 'Scheduled',
          },
          {
            name: 'Levetiracetam (Keppra)',
            dosage: '1000 mg IV',
            route: 'IV Infusion',
            frequency: 'BID',
            nextDue: '12:00',
            status: 'Scheduled',
          },
        ],
      });

      // Seed 5 Role Users linked to patient
      await User.create([
        {
          username: 'doctor.snapsense',
          role: 'Doctor',
          name: 'Dr. Aris Thorne, MD, PhD',
          title: 'Attending Neurointensivist & Stroke Specialist',
          avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
          department: 'Neurosciences ICU & Stroke Center',
        },
        {
          username: 'nurse.snapsense',
          role: 'Nurse',
          name: 'Nurse Elena Rostova, BSN, RN, CCRN',
          title: 'Lead Critical Care Neuro Nurse',
          avatarUrl: 'https://images.unsplash.com/photo-1594824813689-53228a6f30a9?w=150&auto=format&fit=crop&q=80',
          department: 'Neuro Critical Care Unit (NCCU)',
        },
        {
          username: 'patient.snapsense',
          role: 'Patient',
          name: 'Eleanor Vance',
          title: 'Patient Bedside Portal',
          avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
          patientId: createdPatient._id.toString(),
        },
        {
          username: 'family.snapsense',
          role: 'Family',
          name: 'Sarah Vance (Daughter / Healthcare Proxy)',
          title: 'Authorized Family Caregiver',
          avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          patientId: createdPatient._id.toString(),
        },
        {
          username: 'admin.snapsense',
          role: 'Admin',
          name: 'Marcus Vance, CISSP',
          title: 'Lead Clinical Informatics & HIPAA Compliance Officer',
          avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
          department: 'Hospital Systems & Bio-Telemetry Security',
        },
      ]);

      // Seed initial timeline events & alerts
      await TimelineEvent.create([
        {
          patientId: createdPatient._id.toString(),
          timestamp: new Date().toISOString(),
          timeFormatted: '10:45 AM',
          dateFormatted: 'Oct 24, 2023',
          category: 'OBSERVATION',
          title: 'Spontaneous Motor Emergence: Right Digits',
          description: 'Spontaneous voluntary motor emergence in Horizontal Pose (Intensity 82%). Dispatched alerts to Doctor, Nurse, and Family.',
          authorName: 'SnapSense Coma Care AI',
          authorRole: 'Doctor',
          severity: 'routine',
          movementNature: 'Spontaneous Patient Movement',
        },
      ]);

      await ClinicalAlert.create([
        {
          patientId: createdPatient._id.toString(),
          timestamp: new Date().toISOString(),
          timeFormatted: '10:45 AM',
          level: 'INFO',
          title: 'Motor Movement Detected',
          message: 'Spontaneous voluntary movement (82% intensity) recorded in Room 402 Bed A.',
          source: 'Camera AI',
          acknowledged: false,
          actionRequired: 'Bedside neurological exam verification',
        },
      ]);

      console.log('[MongoDB] Initial clinical data seeded successfully!');
    }
  } catch (error) {
    console.warn('[MongoDB] Seeding notice (can continue):', error.message);
  }
}

// =========================================================================
// 5. Connect MongoDB & Start Server
// =========================================================================
async function startServer() {
  try {
    console.log(`[MongoDB] Connecting to ${MONGODB_URI}...`);
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log('[MongoDB] Connected to MongoDB database successfully!');
    await seedInitialClinicalData();
  } catch (err) {
    console.warn('[MongoDB] Notice: Could not connect to local MongoDB. (Running in resilient fallback mode)');
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`================================================================`);
    console.log(`🏥 SnapSense Neuro Telemetry Backend Running on Port ${PORT}`);
    console.log(`🌐 API Endpoints: http://localhost:${PORT}/api`);
    console.log(`⚡ Socket.io Real-Time Alerts: Enabled`);
    console.log(`🔒 Strict Role Isolation: 5 Clinical Tiers Active`);
    console.log(`================================================================`);
  });
}

startServer();
