import mongoose, { Document, Schema, Model } from 'mongoose';

export type UserRole = 'Doctor' | 'Nurse' | 'Family' | 'Patient' | 'Admin';

export interface IUser extends Document {
  username: string;
  password?: string;
  role: UserRole;
  name: string;
  title: string;
  avatarUrl: string;
  department?: string;
  patientId?: string; // Links Family & Patient roles to their specific patient MRN/ID
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
    },
    password: {
      type: String,
      required: false, // In demo/sim environments or token auth, default to role hash
      default: 'snapsense2026',
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      enum: {
        values: ['Doctor', 'Nurse', 'Patient', 'Family', 'Admin'],
        message: '{VALUE} is not an authorized hospital clinical role',
      },
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Clinical title/designation is required'],
    },
    avatarUrl: {
      type: String,
      default: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
    },
    department: {
      type: String,
      default: 'Neurosciences & Critical Care',
    },
    patientId: {
      type: String,
      ref: 'Patient',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret: any) => {
        delete ret.password;
        ret.id = ret._id ? ret._id.toString() : undefined;
        return ret;
      },
    },
  }
);

// Mongoose Model with cache guard
export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
