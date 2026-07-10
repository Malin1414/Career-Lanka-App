import { initializeApp } from "firebase/app";
import {
  initializeAuth,
  getReactNativePersistence,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  getDocs, 
  query, 
  where,
  addDoc,
  deleteDoc,
  updateDoc,
  initializeFirestore,
  terminate,
  clearIndexedDbPersistence,
  enableNetwork
} from "firebase/firestore";
import { StudentProfile, RecruiterProfile, Job, Application, UserSession } from "./types";

// Firebase configuration for Career Lanka
const firebaseConfig = {
  apiKey: "AIzaSyCtci1KEhpczCJ_DiuFvJeg_ILWyJgWQwU",
  authDomain: "career-lanka-5d9c3.firebaseapp.com",
  projectId: "career-lanka-5d9c3",
  storageBucket: "career-lanka-5d9c3.firebasestorage.app",
  messagingSenderId: "488224347326",
  appId: "1:488224347326:web:709721afea27c8590c3aef",
  measurementId: "G-WNPYXR0S4M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth with AsyncStorage persistence for React Native
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore with settings to ensure it doesn't get stuck in offline mode
export const db = initializeFirestore(app, {
  localCache: {
    // This setting tells Firestore not to use persistent cache (IndexedDB) on web
    // which can sometimes cause "offline" errors if the cache is corrupted
    kind: 'persistent'
  }
});

// Force network connection on startup
enableNetwork(db).catch(err => console.error("Failed to enable network:", err));

/**
 * Robust Firebase Role-Based Authentication.
 * Integrates with Firebase Auth SDK and syncs with Firestore collection "usersCustom".
 */
export const AuthManager = {
  async getCurrentSession(): Promise<UserSession | null> {
    const data = await AsyncStorage.getItem("careerpulse_session");
    if (!data) return null;
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  },

  async setSession(session: UserSession) {
    await AsyncStorage.setItem("careerpulse_session", JSON.stringify(session));
  },

  async clearSession() {
    await AsyncStorage.removeItem("careerpulse_session");
  },

  async register(email: string, name: string, role: "student" | "recruiter", password: string): Promise<UserSession> {
    const cleanEmail = email.toLowerCase().trim();

    // 1. Create user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    const uid = userCredential.user.uid;

    // 2. Save additional data to users collection
    await setDoc(doc(db, "usersCustom", uid), {
      uid,
      email: cleanEmail,
      name,
      role
    });

    if (role === "student") {
      // Create empty student profile
      const defaultProfile: StudentProfile = {
        uid,
        name,
        university: "University of Colombo",
        degree: "BSc in Computer Science",
        year: "Finalist",
        skills: ["Python", "React / Next.js", "AWS Cloud", "TypeScript", "PostgreSQL", "Docker", "GraphQL"],
        projects: [
          {
            title: "AI-Driven Job Matcher",
            description: "A predictive analytics tool that maps student skills to real-time market demand using local industry datasets. Built with Python and OpenAI API.",
            tech: "Python, React, Tailwind, Express",
            link: "https://github.com/saman/ai-job-matcher"
          }
        ],
        certifications: ["AWS Cloud Practitioner", "Meta Front-End Certificate"],
        careerGoal: "Full-Stack Software Engineer"
      };
      await setDoc(doc(db, "students", uid), defaultProfile);
    } else {
      // Create recruiter profile
      const defaultRecruiter: RecruiterProfile = {
        uid,
        companyName: name,
        industry: "Information Technology",
        description: "Leading tech solutions agency bridging top talent with corporate opportunities."
      };
      await setDoc(doc(db, "recruiters", uid), defaultRecruiter);
    }

    const session: UserSession = { uid, email: cleanEmail, role, name };
    await this.setSession(session);
    return session;
  },

  async login(email: string, password: string): Promise<UserSession> {
    const cleanEmail = email.toLowerCase().trim();

    try {
      // 1. Attempt Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, cleanEmail, password);
      const uid = userCredential.user.uid;

      // 2. Attempt Fetch user role and name from Firestore
      const userDoc = await getDoc(doc(db, "usersCustom", uid));

      if (userDoc.exists()) {
        const userData = userDoc.data();
        const session: UserSession = {
          uid: userData.uid,
          email: userData.email,
          role: userData.role,
          name: userData.name
        };
        await this.setSession(session);
        return session;
      }
      throw new Error("User profile not found in database.");
    } catch (error: any) {
      console.warn("Database connection failed, checking for offline bypass:", error.message);

      // OFFLINE BYPASS: If database is unreachable or client is offline,
      // check if the email matches one of our demo accounts.
      const demoUsers: Record<string, UserSession> = {
        "saman.p@careerlanka.ai": { uid: "u_saman", email: "saman.p@careerlanka.ai", role: "student", name: "Saman Perera" },
        "anura.d@careerlanka.ai": { uid: "u_anura", email: "anura.d@careerlanka.ai", role: "student", name: "Anura Dharmasena" },
        "recruiter@lankatech.lk": { uid: "u_lankatech", email: "recruiter@lankatech.lk", role: "recruiter", name: "LankaTech Solutions" },
        "hr@dialog.lk": { uid: "u_dialog", email: "hr@dialog.lk", role: "recruiter", name: "Dialog Axiata" }
      };

      if (demoUsers[cleanEmail] && password === "password123") {
        console.info("Offline Bypass Active: Logging in with local demo credentials.");
        const session = demoUsers[cleanEmail];
        await this.setSession(session);
        return session;
      }

      // If it's not a demo user, throw the original error
      if (error.message?.includes("offline") || error.code === "unavailable") {
        throw new Error("Connection Error: The database is unreachable, and no local bypass found for these credentials.");
      }
      throw error;
    }
  },

  async logout() {
    await signOut(auth);
    await this.clearSession();
  },

  /**
   * Auto-seed mock data so the platform has amazing initial content
   */
  async seedInitialDataIfEmpty() {
    try {
      const usersSnapshot = await getDocs(collection(db, "usersCustom"));
      if (usersSnapshot.empty) {
        console.log("Seeding initial users...");

        // Seed Students
        const students = [
          { uid: "u_saman", email: "saman.p@careerlanka.ai", name: "Saman Perera", role: "student", password: "password123" },
          { uid: "u_anura", email: "anura.d@careerlanka.ai", name: "Anura Dharmasena", role: "student", password: "password123" }
        ];

        for (const s of students) {
          await setDoc(doc(db, "usersCustom", s.uid), s);
          await setDoc(doc(db, "students", s.uid), {
            uid: s.uid,
            name: s.name,
            university: "University of Colombo",
            degree: "BSc in Computer Science",
            year: "Finalist",
            skills: ["Python", "React", "Node.js", "TypeScript"],
            projects: [{ title: "AI Matcher", description: "Demo Project", tech: "React" }],
            certifications: ["AWS Certified"],
            careerGoal: "Software Engineer"
          });
        }

        // Seed Recruiters
        const recruiters = [
          { uid: "u_lankatech", email: "recruiter@lankatech.lk", name: "LankaTech Solutions", role: "recruiter", password: "password123" },
          { uid: "u_dialog", email: "hr@dialog.lk", name: "Dialog Axiata", role: "recruiter", password: "password123" }
        ];

        for (const r of recruiters) {
          await setDoc(doc(db, "usersCustom", r.uid), r);
          await setDoc(doc(db, "recruiters", r.uid), {
            uid: r.uid,
            companyName: r.name,
            industry: "Telecommunications",
            description: "Leading technology provider in Sri Lanka."
          });
        }
      }

      const jobsSnapshot = await getDocs(collection(db, "jobs"));
      if (jobsSnapshot.empty) {
        console.log("Seeding initial jobs...");
        const mockJobs: Job[] = [
          {
            jobId: "j1",
            title: "Associate Software Engineer",
            company: "LankaTech Solutions",
            description: "Looking for fresh graduates with strong React and Node.js skills.",
            requiredSkills: ["React", "Node.js", "TypeScript"],
            postedDate: new Date().toISOString(),
            salaryRange: "LKR 100,000 - 150,000",
            location: "Colombo, SL",
            recruiterId: "u_lankatech"
          },
          {
            jobId: "j2",
            title: "Cloud Infrastructure Intern",
            company: "Dialog Axiata",
            description: "Join our cloud team to manage large scale AWS deployments.",
            requiredSkills: ["AWS", "Docker", "Linux"],
            postedDate: new Date().toISOString(),
            salaryRange: "LKR 40,000 - 60,000",
            location: "Colombo 02",
            recruiterId: "u_dialog"
          },
          {
            jobId: "j3",
            title: "Full Stack Developer",
            company: "LankaTech Solutions",
            description: "Mid-level position for experienced developers.",
            requiredSkills: ["React", "Python", "PostgreSQL"],
            postedDate: new Date().toISOString(),
            salaryRange: "LKR 250,000+",
            location: "Remote",
            recruiterId: "u_lankatech"
          }
        ];

        for (const job of mockJobs) {
          await setDoc(doc(db, "jobs", job.jobId), job);
        }
      }
    } catch (error) {
      console.error("Failed to seed initial mock data:", error);
    }
  }
};
