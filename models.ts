export interface User {
  id: number;
  username: string;
  email: string;
  role: 'student' | 'faculty' | 'hod' | 'coordinator' | 'principal' | 'admin';
  is_active: boolean;
  created_at: string;
}

export interface StudentProfile {
  id: number;
  user_id: number;
  register_number: string;
  name: string;
  department: string;
  year: number;
  section: string;
}

export interface StaffProfile {
  id: number;
  user_id: number;
  name: string;
  department: string;
  designation: string;
}

export interface Grievance {
  id: number;
  student_id: number;
  student_name: string;
  student_dept: string;
  student_register: string;
  title: string;
  description: string;
  category: string;
  priority: 'High' | 'Normal';
  status: 'Submitted' | 'Assigned' | 'In Progress' | 'Resolved' | 'Rejected';
  assigned_to: number;
  assigned_staff_name: string;
  ai_urgency_score: number;
  ai_summary: string;
  is_duplicate: boolean;
  duplicate_of: number;
  faculty_remarks: string;
  hod_remarks: string;
  resolved_at: string;
  created_at: string;
  updated_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  message: string;
  grievance_id: number;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

export const DEPARTMENTS = [
  'CSE', 'ECE', 'EEE', 'Civil', 'Mechanical',
  'Biomedical Engineering', 'AI & DS', 'MBA'
];

export const CATEGORIES = [
  'Academic', 'Infrastructure', 'Faculty', 'Hostel',
  'Library', 'Transport', 'Administration', 'Others'
];

export const YEARS = [1, 2, 3, 4];
export const SECTIONS = ['A', 'B', 'C', 'D'];
