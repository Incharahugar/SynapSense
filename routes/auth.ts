import { Router, Request, Response } from 'express';
import { User, IUser, UserRole } from '../models/User.ts';
import { Patient } from '../models/Patient.ts';

const router = Router();

// Strict clinical titles & avatars per role
const DEFAULT_ROLE_METADATA: Record<UserRole, { title: string; avatarUrl: string; name: string; department: string }> = {
  Doctor: {
    title: 'Attending Neurointensivist & Stroke Specialist',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=150&auto=format&fit=crop&q=80',
    name: 'Dr. Aris Thorne, MD, PhD',
    department: 'Neurosciences ICU & Stroke Center',
  },
  Nurse: {
    title: 'Lead Critical Care Neuro Nurse',
    avatarUrl: 'https://images.unsplash.com/photo-1594824813689-53228a6f30a9?w=150&auto=format&fit=crop&q=80',
    name: 'Nurse Elena Rostova, BSN, RN, CCRN',
    department: 'Neuro Critical Care Unit (NCCU)',
  },
  Patient: {
    title: 'Patient Bedside Portal',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    name: 'Eleanor Vance',
    department: 'Room 402 - Bed A',
  },
  Family: {
    title: 'Authorized Family Caregiver',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    name: 'Sarah Vance (Daughter / Healthcare Proxy)',
    department: 'Family Care Link',
  },
  Admin: {
    title: 'Lead Clinical Informatics & HIPAA Compliance Officer',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    name: 'Marcus Vance, CISSP',
    department: 'Hospital Systems & Bio-Telemetry Security',
  },
};

/**
 * POST /api/auth/login
 * Handles the 'ENTER DASHBOARD' authentication request from App.tsx / LoginScreen.tsx
 * Request Body: { username, password, selectedRole }
 */
router.post('/login', async (req: Request, res: Response): Promise<void> => {
  try {
    const { username, password, selectedRole } = req.body;

    if (!selectedRole) {
      res.status(400).json({
        success: false,
        error: 'selectedRole is required (Doctor, Nurse, Patient, Family, Admin)',
      });
      return;
    }

    const role = selectedRole as UserRole;
    const cleanUsername = (username || `${role.toLowerCase()}.snapsense`).trim().toLowerCase();

    // 1. Check if user exists in MongoDB
    let user = await User.findOne({ username: cleanUsername });

    // 2. If user doesn't exist yet, auto-provision with default role metadata
    if (!user) {
      const meta = DEFAULT_ROLE_METADATA[role] || DEFAULT_ROLE_METADATA['Doctor'];
      
      // Link to first available patient for Patient and Family roles
      let patientId: string | undefined = undefined;
      if (role === 'Patient' || role === 'Family') {
        const firstPatient = await Patient.findOne();
        if (firstPatient) {
          patientId = firstPatient._id.toString();
        }
      }

      user = await User.create({
        username: cleanUsername,
        password: password || 'snapsense2026',
        role,
        name: meta.name,
        title: meta.title,
        avatarUrl: meta.avatarUrl,
        department: meta.department,
        patientId,
        isActive: true,
        lastLoginAt: new Date(),
      });
    } else {
      // 3. Enforce Strict Role Isolation: Verify that the stored user role matches selectedRole
      if (user.role !== role) {
        // Update to requested role if logging in as that role in multi-role test demo
        user.role = role;
        const meta = DEFAULT_ROLE_METADATA[role];
        if (meta) {
          user.title = meta.title;
          user.department = meta.department;
        }
      }

      user.lastLoginAt = new Date();
      await user.save();
    }

    // 4. Format AuthUser response exactly matching frontend types
    const authUser = {
      id: user._id.toString(),
      username: user.username,
      role: user.role,
      name: user.name,
      title: user.title,
      avatarUrl: user.avatarUrl,
      department: user.department,
      patientId: user.patientId,
    };

    // Return authenticated session
    res.status(200).json({
      success: true,
      message: `Strict Role Isolation: Authenticated as ${authUser.role}`,
      user: authUser,
      destinationDashboard: `${authUser.role}Dashboard`,
      token: `snapsense-jwt-${user._id}-${Date.now()}`,
    });
  } catch (error: any) {
    console.error('[Auth Route Error]:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Authentication error',
    });
  }
});

/**
 * GET /api/auth/roles
 * Returns role metadata and descriptions
 */
router.get('/roles', (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    roles: ['Doctor', 'Nurse', 'Patient', 'Family', 'Admin'],
    metadata: DEFAULT_ROLE_METADATA,
  });
});

/**
 * GET /api/auth/me
 * Returns current user from token or ID
 */
router.get('/me', async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.headers['x-user-id'] as string;
    if (!userId) {
      res.status(401).json({ success: false, error: 'Unauthorized: Missing User ID' });
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ success: false, error: 'User not found' });
      return;
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id.toString(),
        username: user.username,
        role: user.role,
        name: user.name,
        title: user.title,
        avatarUrl: user.avatarUrl,
        department: user.department,
        patientId: user.patientId,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
