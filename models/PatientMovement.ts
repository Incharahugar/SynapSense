import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IPatientMovement extends Document {
  id?: string;
  patientId: string;
  timestamp: string;
  timeFormatted: string;
  hour: number;
  intensity: number;
  bodyPart: string;
  triggerType: 'Optical Flow' | 'Pose Velocity' | 'Simulated Motion' | 'Camera AI';
  snapNumber?: string;
  snapshotUrl?: string;
  recoverySignificance: 'High' | 'Moderate' | 'Subtle' | 'N/A (Assisted)' | 'N/A (Staff Visit)';
  crsImpact?: string;
  aiInsight?: string;
  notifiedRoles: Array<'Doctor' | 'Nurse' | 'Family' | 'Patient' | 'Admin'>;
  notes?: string;
  poseClassification?: 'Horizontal (Patient)' | 'Vertical (Staff)' | 'Unclassified';
  zoneLocation?: 'Inside Bed Zone' | 'Outside Bed Zone (Ignored)';
  movementNature?: 'Spontaneous Patient Movement' | 'Assisted / Provider-Induced' | 'Provider Visit' | 'Suppressed (Outside Zone)';
  proximityDistanceMeters?: number;
  inInteractionMode?: boolean;
  snapshotSuppressed?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PatientMovementSchema = new Schema<IPatientMovement>(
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
    hour: {
      type: Number,
      default: () => new Date().getHours(),
    },
    intensity: {
      type: Number,
      default: 50,
      min: 0,
      max: 100,
    },
    bodyPart: {
      type: String,
      required: [true, 'Body part is required'],
      default: 'Right Hand / Digits',
    },
    triggerType: {
      type: String,
      enum: ['Optical Flow', 'Pose Velocity', 'Simulated Motion', 'Camera AI'],
      default: 'Camera AI',
    },
    snapNumber: {
      type: String,
      default: () => `SNAP #${Math.floor(400 + Math.random() * 100)}`,
    },
    snapshotUrl: {
      type: String,
      default: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?w=500&auto=format&fit=crop&q=80',
    },
    recoverySignificance: {
      type: String,
      enum: ['High', 'Moderate', 'Subtle', 'N/A (Assisted)', 'N/A (Staff Visit)'],
      default: 'Moderate',
    },
    crsImpact: {
      type: String,
    },
    aiInsight: {
      type: String,
    },
    notifiedRoles: {
      type: [String],
      default: ['Doctor', 'Nurse', 'Family'],
    },
    notes: {
      type: String,
    },
    poseClassification: {
      type: String,
      enum: ['Horizontal (Patient)', 'Vertical (Staff)', 'Unclassified'],
      default: 'Horizontal (Patient)',
    },
    zoneLocation: {
      type: String,
      enum: ['Inside Bed Zone', 'Outside Bed Zone (Ignored)'],
      default: 'Inside Bed Zone',
    },
    movementNature: {
      type: String,
      enum: ['Spontaneous Patient Movement', 'Assisted / Provider-Induced', 'Provider Visit', 'Suppressed (Outside Zone)'],
      default: 'Spontaneous Patient Movement',
    },
    proximityDistanceMeters: {
      type: Number,
      default: 2.2,
    },
    inInteractionMode: {
      type: Boolean,
      default: false,
    },
    snapshotSuppressed: {
      type: Boolean,
      default: false,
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

export const PatientMovement: Model<IPatientMovement> =
  mongoose.models.PatientMovement || mongoose.model<IPatientMovement>('PatientMovement', PatientMovementSchema);
