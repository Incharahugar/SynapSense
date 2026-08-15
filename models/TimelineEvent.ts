import mongoose, { Document, Schema, Model } from 'mongoose';

export interface ITimelineEvent extends Document {
  id?: string;
  patientId: string;
  timestamp: string;
  timeFormatted: string;
  dateFormatted: string;
  category: 'CRITICAL' | 'ROUTINE' | 'OBSERVATION' | 'CLINICAL' | 'INTERVENTION' | 'FAMILY';
  title: string;
  description: string;
  authorName?: string;
  authorRole?: 'Doctor' | 'Nurse' | 'Family' | 'Patient' | 'Admin';
  severity?: 'critical' | 'routine' | 'observation' | 'info';
  vitals?: {
    bp?: string;
    hr?: number;
    spo2?: number;
    temp?: number;
    rr?: number;
  };
  snapDetails?: {
    snapNumber: string;
    imageUrl?: string;
    isMasked: boolean;
    movementDetected: boolean;
    posture: string;
    gazeDirection: string;
    confidence: number;
    cameraRoom: string;
  };
  medicationDetails?: {
    drugName: string;
    dosage: string;
    route: string;
    administeredBy: string;
    status: 'Given' | 'Pending' | 'Held';
  };
  clinicalNote?: {
    subjective?: string;
    objective?: string;
    assessment?: string;
    plan?: string;
    doctorSignature?: string;
  };
  moduleRef?: string;
  movementNature?: string;
  isProviderVisit?: boolean;
  interactionMode?: boolean;
  movementDetails?: {
    movementNature?: string;
    poseClassification?: string;
    proximityDistanceMeters?: number;
    intensity?: number;
    bodyPart?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const TimelineEventSchema = new Schema<ITimelineEvent>(
  {
    patientId: {
      type: String,
      required: [true, 'Patient ID is required'],
      index: true,
    },
    timestamp: {
      type: String,
      default: () => new Date().toISOString(),
    },
    timeFormatted: {
      type: String,
      default: () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    dateFormatted: {
      type: String,
      default: () => new Date().toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }),
    },
    category: {
      type: String,
      enum: ['CRITICAL', 'ROUTINE', 'OBSERVATION', 'CLINICAL', 'INTERVENTION', 'FAMILY'],
      default: 'OBSERVATION',
    },
    title: {
      type: String,
      required: [true, 'Event title is required'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
    },
    authorName: {
      type: String,
      default: 'SnapSense System AI',
    },
    authorRole: {
      type: String,
      enum: ['Doctor', 'Nurse', 'Family', 'Patient', 'Admin'],
      default: 'Nurse',
    },
    severity: {
      type: String,
      enum: ['critical', 'routine', 'observation', 'info'],
      default: 'routine',
    },
    vitals: {
      bp: String,
      hr: Number,
      spo2: Number,
      temp: Number,
      rr: Number,
    },
    snapDetails: {
      snapNumber: String,
      imageUrl: String,
      isMasked: { type: Boolean, default: false },
      movementDetected: { type: Boolean, default: false },
      posture: String,
      gazeDirection: String,
      confidence: Number,
      cameraRoom: String,
    },
    medicationDetails: {
      drugName: String,
      dosage: String,
      route: String,
      administeredBy: String,
      status: { type: String, enum: ['Given', 'Pending', 'Held'], default: 'Given' },
    },
    clinicalNote: {
      subjective: String,
      objective: String,
      assessment: String,
      plan: String,
      doctorSignature: String,
    },
    moduleRef: String,
    movementNature: String,
    isProviderVisit: Boolean,
    interactionMode: Boolean,
    movementDetails: {
      movementNature: String,
      poseClassification: String,
      proximityDistanceMeters: Number,
      intensity: Number,
      bodyPart: String,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        ret.id = ret._id ? ret._id.toString() : undefined;
        return ret;
      },
    },
  }
);

export const TimelineEvent: Model<ITimelineEvent> =
  mongoose.models.TimelineEvent || mongoose.model<ITimelineEvent>('TimelineEvent', TimelineEventSchema);
