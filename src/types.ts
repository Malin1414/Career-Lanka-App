export interface StudentProfile {
  uid: string;
  name: string;
  university: string;
  degree: string;
  year: string;
  skills: string[];
  projects: {
    title: string;
    description: string;
    tech: string;
    link?: string;
  }[];
  certifications: string[];
  careerGoal: string;
  email?: string;
}

export interface RecruiterProfile {
  uid: string;
  companyName: string;
  industry: string;
  description: string;
}

export interface Job {
  jobId: string;
  title: string;
  company: string;
  description: string;
  requiredSkills: string[];
  postedDate: string;
  salaryRange: string;
  location: string;
  recruiterId: string;
}

export interface Application {
  applicationId: string;
  studentId: string;
  jobId: string;
  status: 'Applied' | 'Shortlisted' | 'Rejected';
  appliedAt: string;
}

export interface UserSession {
  uid: string;
  email: string;
  role: 'student' | 'recruiter';
  name: string;
}
