import { Router, Request, Response } from 'express';
import { DemoDoctor } from '../types';

const router = Router();

const DOCTORS: DemoDoctor[] = [
  { id: 'd1', name: 'Dr. Rahul Sharma',    department: 'Cardiology',       specialization: 'Interventional Cardiology', available: ['09:00', '10:00', '11:00', '14:00', '15:00'] },
  { id: 'd2', name: 'Dr. Priya Mehta',     department: 'Neurology',        specialization: 'Cognitive Neurology',       available: ['10:00', '11:00', '14:00', '16:00'] },
  { id: 'd3', name: 'Dr. Anil Verma',      department: 'Orthopedics',      specialization: 'Joint Replacement',         available: ['09:00', '10:00', '15:00', '16:00'] },
  { id: 'd4', name: 'Dr. Sunita Reddy',    department: 'General Medicine', specialization: 'Internal Medicine',         available: ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00'] },
  { id: 'd5', name: 'Dr. Vikram Nair',     department: 'Dermatology',      specialization: 'Clinical Dermatology',      available: ['10:00', '11:00', '14:00', '15:00'] },
  { id: 'd6', name: 'Dr. Deepa Singh',     department: 'Gynecology',       specialization: 'Maternal Fetal Medicine',   available: ['09:00', '11:00', '14:00', '16:00'] },
  { id: 'd7', name: 'Dr. Suresh Patel',    department: 'Ophthalmology',    specialization: 'Retinal Surgery',           available: ['10:00', '12:00', '15:00'] },
  { id: 'd8', name: 'Dr. Ananya Joshi',    department: 'Pediatrics',       specialization: 'Neonatology',               available: ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'] },
];

const DEPARTMENTS = [
  'Cardiology', 'Neurology', 'Orthopedics', 'General Medicine',
  'Dermatology', 'Gynecology', 'Ophthalmology', 'Pediatrics',
  'ENT', 'Psychiatry', 'Oncology',
];

router.get('/doctors', (_req: Request, res: Response) => {
  res.json({ doctors: DOCTORS });
});

router.get('/departments', (_req: Request, res: Response) => {
  res.json({ departments: DEPARTMENTS });
});

router.get('/doctors/:id', (req: Request, res: Response) => {
  const doctor = DOCTORS.find(d => d.id === req.params.id);
  if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
  return res.json({ doctor });
});

export default router;
