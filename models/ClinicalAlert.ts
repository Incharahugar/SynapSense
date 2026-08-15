import mongoose, { Document, Schema, Model } from 'mongoose';

export interface IClinicalAlert extends Document {
  id?: string;
  patientId: string;
  timestamp: string;
  timeFormatted: string;
  level: 'CRITICAL' | 'WARNING' | 'INFO';
  title: string;
  message: string;
  source: 'Bed Sensor' | 'Camera AI' | 'Telemetry ECG' | 'Nurse Call' | 'Ventilator' | 'ICP Monitor';
  acknowledged: boolean;
  acknowledgedBy?: string;
  actionRequired?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ClinicalAlertSchema = new Schema<IClinicalAlert>(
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
    level: {
      type: String,
      enum: ['CRITICAL', 'WARNING', 'INFO'],
      default: 'INFO',
    },
    title: {
      type: String,
      required: [true, 'Alert title is required'],
    },
    message: {
      type: String,
      required: [true, 'Alert message is required'],
    },
    source: {
      type: String,
      enum: ['Bed Sensor', 'Camera AI', 'Telemetry ECG', 'Nurse Call', 'Ventilator', 'ICP Monitor'],
      default: 'Camera AI',
    },
    acknowledged: {
      type: Boolean,
      default: false,
    },
    acknowledgedBy: {
      type: String,
    },
    actionRequired: {
      type: String,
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

export const ClinicalAlert: Model<IClinicalAlert> =
  mongoose.models.ClinicalAlert || mongoose.model<IClinicalAlert>('ClinicalAlert', ClinicalAlertSchema);
