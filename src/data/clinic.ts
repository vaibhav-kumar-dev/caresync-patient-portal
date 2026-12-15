import type { Doctor, Specialty } from './types'

export const CLINIC = {
  name: 'Maplewood Family Health',
  address: '24 Juniper Lane, Suite 3 (fictional)',
}

export const PATIENT = {
  firstName: 'Alex',
  lastName: 'Morgan',
  id: 'CS-204817',
}

export const SPECIALTIES: Specialty[] = [
  { id: 'general', name: 'General Practice', blurb: 'Check-ups, colds, referrals' },
  { id: 'cardiology', name: 'Cardiology', blurb: 'Heart & blood pressure' },
  { id: 'dermatology', name: 'Dermatology', blurb: 'Skin, hair & nails' },
  { id: 'pediatrics', name: 'Pediatrics', blurb: 'Care for kids & teens' },
  { id: 'orthopedics', name: 'Orthopedics', blurb: 'Bones, joints & muscles' },
  { id: 'neurology', name: 'Neurology', blurb: 'Headaches, nerves, sleep' },
  { id: 'ophthalmology', name: 'Eye Care', blurb: 'Vision & eye health' },
  { id: 'ent', name: 'Ear, Nose & Throat', blurb: 'Sinus, hearing, voice' },
]

const p = (skin: string, hair: string, coat: string, bg: string) => ({ skin, hair, coat, bg })

export const DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Lucas Brennan', specialty: 'general', title: 'Family Physician', rating: 4.9, reviews: 412, experience: 14, languages: ['English', 'Spanish'], workDays: [1, 2, 3, 4, 5], video: true, palette: p('#f1c7a5', '#5b3a29', '#e0f7fa', '#cff7fb'), hairStyle: 'short' },
  { id: 'd2', name: 'Dr. Ayesha Karim', specialty: 'general', title: 'Family Physician', rating: 4.8, reviews: 287, experience: 9, languages: ['English', 'Urdu', 'Hindi'], workDays: [1, 3, 5, 6], video: true, palette: p('#c98f6b', '#1f1a17', '#fff4f2', '#ffe5e1'), hairStyle: 'long' },
  { id: 'd3', name: 'Dr. Amara Okafor', specialty: 'cardiology', title: 'Cardiologist', rating: 4.9, reviews: 356, experience: 18, languages: ['English', 'French', 'Igbo'], workDays: [1, 2, 4], video: true, palette: p('#8a5a3c', '#1b1412', '#ecfeff', '#a2eef6'), hairStyle: 'curly' },
  { id: 'd4', name: 'Dr. Henrik Lindqvist', specialty: 'cardiology', title: 'Cardiologist', rating: 4.7, reviews: 198, experience: 22, languages: ['English', 'Swedish'], workDays: [2, 3, 5], video: false, palette: p('#f3d1b8', '#c9b8a4', '#e0f2fe', '#dbeafe'), hairStyle: 'bald' },
  { id: 'd5', name: 'Dr. Priya Raman', specialty: 'dermatology', title: 'Dermatologist', rating: 4.8, reviews: 341, experience: 11, languages: ['English', 'Tamil', 'Hindi'], workDays: [1, 2, 3, 4], video: true, palette: p('#b9805c', '#2a1d17', '#fdf2f8', '#fce7f3'), hairStyle: 'bun' },
  { id: 'd6', name: 'Dr. Mateo Silva', specialty: 'pediatrics', title: 'Pediatrician', rating: 5.0, reviews: 268, experience: 12, languages: ['English', 'Portuguese', 'Spanish'], workDays: [1, 2, 4, 5, 6], video: true, palette: p('#d9a27e', '#3b2a20', '#fefce8', '#fef9c3'), hairStyle: 'curly' },
  { id: 'd7', name: 'Dr. Elena Petrova', specialty: 'orthopedics', title: 'Orthopedic Surgeon', rating: 4.7, reviews: 176, experience: 16, languages: ['English', 'Russian'], workDays: [1, 3, 4], video: false, palette: p('#f5d5bf', '#a8642f', '#f0fdf4', '#dcfce7'), hairStyle: 'long' },
  { id: 'd8', name: 'Dr. Kenji Watanabe', specialty: 'neurology', title: 'Neurologist', rating: 4.8, reviews: 203, experience: 20, languages: ['English', 'Japanese'], workDays: [2, 4, 5], video: true, palette: p('#eac39f', '#141414', '#eef2ff', '#e0e7ff'), hairStyle: 'short' },
  { id: 'd9', name: 'Dr. Noor Haddad', specialty: 'ophthalmology', title: 'Ophthalmologist', rating: 4.9, reviews: 229, experience: 13, languages: ['English', 'Arabic'], workDays: [1, 2, 3, 5], video: false, palette: p('#d6a17c', '#2b211c', '#f5f3ff', '#ede9fe'), hairStyle: 'bun' },
  { id: 'd10', name: 'Dr. Samuel Reyes', specialty: 'ent', title: 'ENT Specialist', rating: 4.6, reviews: 154, experience: 10, languages: ['English', 'Spanish', 'Tagalog'], workDays: [1, 3, 4, 5], video: true, palette: p('#c48a63', '#3a2618', '#fff7ed', '#ffedd5'), hairStyle: 'short' },
]

export function doctorById(id: string): Doctor | undefined {
  return DOCTORS.find((d) => d.id === id)
}

export const CARE_DOCTOR_ID = 'd1'
