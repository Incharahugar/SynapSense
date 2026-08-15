import mongoose, { Document, Schema, Model } from 'mongoose';

export type NeuroModuleKey =
  | 'doc_coma'
  | 'stroke'
  | 'speech'
  | 'cognitive'
  | 'dementia'
  | 'epilepsy'
  | 'tbi'
  | 'parkinsons'
  | 'ms';

export interface IPatientVitals {
  bp: string;
  hr: number;
  spo2: number;
  temp: number;
  rr: number;
  gcs: number;
  lastUpdated: string;
}

export interface IPatient extends Document {
  id?: string;
  name: string;
  dob: string;
  age: number;
  mrn: string;
  status: 'Stable' | 'Critical' | 'Guarded' | 'Under Observation';
  room: string;
  bed: string;
  avatarUrl: string;
  diagnosis: string;
  attendingPhysician: string;
  primaryNurse: string;
  admissionDate: string;
  allergies: string[];
  codeStatus: 'Full Code' | 'DNR / DNI' | 'Modified';
  vitals: IPatientVitals;
  assignedModules: NeuroModuleKey[];
  familyAccessCode?: string;
  notesSummary?: string;

  // 9 Dynamic Medical Modules Data Store
  moduleData?: {
    // 1. Disorders of Consciousness / Coma Care (CRS-R & GCS)
    doc_coma?: {
      crsTotalScore?: number;
      auditorySubscale?: number;
      visualSubscale?: number;
      motorSubscale?: number;
      oromotorSubscale?: number;
      communicationSubscale?: number;
      arousalSubscale?: number;
      diagnosisState?: 'Coma' | 'Vegetative State / UWS' | 'Minimally Conscious State (MCS-)' | 'Minimally Conscious State (MCS+)' | 'Emergence from MCS';
      lastAssessmentDate?: string;
      examinerName?: string;
      notes?: string;
    };
    // 2. Stroke & Hemiparesis (NIHSS)
    stroke?: {
      nihssTotal?: number;
      loc?: number;
      gaze?: number;
      visualFields?: number;
      facialPalsy?: number;
      motorArmLeft?: number;
      motorArmRight?: number;
      motorLegLeft?: number;
      motorLegRight?: number;
      ataxia?: number;
      sensory?: number;
      language?: number;
      dysarthria?: number;
      extinction?: number;
      thrombolysisEligible?: boolean;
      lastScoreTime?: string;
    };
    // 3. Speech & Aphasia (WAB / BNT)
    speech?: {
      fluencyScore?: number;
      comprehensionScore?: number;
      repetitionScore?: number;
      namingScore?: number;
      aphasiaQuotient?: number;
      aphasiaType?: 'Broca' | 'Wernicke' | 'Global' | 'Anomic' | 'Conduction' | 'None';
      notes?: string;
    };
    // 4. Cognitive & Delirium (CAM-ICU / MoCA)
    cognitive?: {
      camIcuPositive?: boolean;
      feature1AcuteOnset?: boolean;
      feature2Inattention?: boolean;
      feature3AlteredLOC?: boolean;
      feature4DisorganizedThinking?: boolean;
      rassScore?: number; // -5 to +4
      mocaScore?: number;
      deliriumSubtype?: 'Hyperactive' | 'Hypoactive' | 'Mixed' | 'None';
    };
    // 5. Dementia & Memory (CDR / MMSE)
    dementia?: {
      cdrScore?: number; // 0, 0.5, 1, 2, 3
      mmseScore?: number; // 0 - 30
      memoryDomain?: number;
      orientationDomain?: number;
      judgmentDomain?: number;
      communityDomain?: number;
      homeHobbiesDomain?: number;
      personalCareDomain?: number;
    };
    // 6. Epilepsy & Seizure Telemetry
    epilepsy?: {
      eegBackgroundFreq?: string;
      spikeFrequencyPerMin?: number;
      lastSeizureTimestamp?: string;
      seizureType?: 'Focal' | 'Generalized Tonic-Clonic' | 'Subclinical Status' | 'None';
      antiSeizureMeds?: string[];
      ictalDurationSec?: number;
    };
    // 7. Traumatic Brain Injury (FOUR & Marshall CT)
    tbi?: {
      fourScoreEye?: number; // 0 - 4
      fourScoreMotor?: number; // 0 - 4
      fourScoreBrainstem?: number; // 0 - 4
      fourScoreRespiration?: number; // 0 - 4
      fourTotalScore?: number; // 0 - 16
      icpMmHg?: number;
      cppMmHg?: number;
      marshallGrade?: number;
    };
    // 8. Parkinson's & Movement (UPDRS)
    parkinsons?: {
      updrsPart3Total?: number;
      restingTremorSeverity?: number;
      rigidityScore?: number;
      bradykinesiaScore?: number;
      posturalInstability?: number;
      onOffState?: 'ON' | 'OFF' | 'Dyskinesia';
    };
    // 9. Multiple Sclerosis (EDSS)
    ms?: {
      edssScore?: number; // 0.0 - 10.0
      pyramidalFS?: number;
      cerebellarFS?: number;
      brainstemFS?: number;
      sensoryFS?: number;
      visualFS?: number;
      ambulationStatus?: string;
    };
  };

  // eMAR Medications List
  medications?: Array<{
    id: string;
    name: string;
    dosage: string;
    route: string;
    frequency: string;
    nextDue: string;
    status: 'Scheduled' | 'Given' | 'Held' | 'Discontinued';
    lastAdministeredBy?: string;
    lastAdministeredAt?: string;
  }>;

  createdAt: Date;
  updatedAt: Date;
}

const PatientSchema = new Schema<IPatient>(
  {
    name: {
      type: String,
      required: [true, 'Patient name is required'],
      trim: true,
    },
    dob: {
      type: String,
      required: [true, 'Date of birth is required'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
    },
    mrn: {
      type: String,
      required: [true, 'Medical Record Number (MRN) is required'],
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['Stable', 'Critical', 'Guarded', 'Under Observation'],
      default: 'Under Observation',
    },
    room: {
      type: String,
      required: [true, 'Room number is required'],
    },
    bed: {
      type: String,
      default: 'Bed A',
    },
    avatarUrl: {
      type: String,
      default: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    },
    diagnosis: {
      type: String,
      required: [true, 'Primary diagnosis is required'],
    },
    attendingPhysician: {
      type: String,
      required: [true, 'Attending physician is required'],
    },
    primaryNurse: {
      type: String,
      required: [true, 'Primary nurse is required'],
    },
    admissionDate: {
      type: String,
      default: () => new Date().toISOString().split('T')[0],
    },
    allergies: {
      type: [String],
      default: ['NKDA'],
    },
    codeStatus: {
      type: String,
      enum: ['Full Code', 'DNR / DNI', 'Modified'],
      default: 'Full Code',
    },
    vitals: {
      bp: { type: String, default: '120/80' },
      hr: { type: Number, default: 75 },
      spo2: { type: Number, default: 98 },
      temp: { type: Number, default: 37.0 },
      rr: { type: Number, default: 16 },
      gcs: { type: Number, default: 15 },
      lastUpdated: { type: String, default: () => new Date().toLocaleTimeString() },
    },
    assignedModules: {
      type: [String],
      default: ['doc_coma', 'stroke'],
    },
    familyAccessCode: {
      type: String,
      default: 'SNAP-CARE-402',
    },
    notesSummary: {
      type: String,
      default: '',
    },
    moduleData: {
      type: Schema.Types.Mixed,
      default: {},
    },
    medications: {
      type: [
        {
          id: { type: String, default: () => `med-${Date.now()}-${Math.random().toString(36).substr(2, 4)}` },
          name: String,
          dosage: String,
          route: String,
          frequency: String,
          nextDue: String,
          status: { type: String, enum: ['Scheduled', 'Given', 'Held', 'Discontinued'], default: 'Scheduled' },
          lastAdministeredBy: String,
          lastAdministeredAt: String,
        },
      ],
      default: [],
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

export const Patient: Model<IPatient> =
  mongoose.models.Patient || mongoose.model<IPatient>('Patient', PatientSchema);
