import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  ActivityIndicator, 
  Platform,
  SafeAreaView
} from "react-native";
import { AuthManager, db } from "./src/firebase";
import { UserSession, StudentProfile, RecruiterProfile } from "./src/types";
import { doc, getDoc } from "firebase/firestore";
import Auth from "./src/components/Auth";
import ProfileEdit from "./src/components/ProfileEdit";
import JobListings from "./src/components/JobListings";
import AiGuidance from "./src/components/AiGuidance";
import AiCvGenerator from "./src/components/AiCvGenerator";
import RecruiterDashboard from "./src/components/RecruiterDashboard";
import { 
  Briefcase, 
  User, 
  Sparkles, 
  FileText, 
  LogOut, 
  GraduationCap, 
  Award, 
  TrendingUp, 
  Layers, 
  School,
  Flame,
  ArrowRight,
  BookOpen
} from "lucide-react-native";

export default function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [recruiterProfile, setRecruiterProfile] = useState<RecruiterProfile | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper to determine if we are on a mobile device (Android or iOS)
  const isMobile = Platform.OS === 'android' || Platform.OS === 'ios';
  const isWeb = Platform.OS === 'web';

  // Active student tab: "dashboard" | "jobs" | "guidance" | "cv" | "edit-profile"
  const [activeStudentTab, setActiveStudentTab] = useState<"dashboard" | "jobs" | "guidance" | "cv" | "edit-profile">("dashboard");

  // Load session and profiles
  useEffect(() => {
    const initializeApplet = async () => {
      // Seed default mock database data if empty (guarantees perfect out-of-the-box demo!)
      // Call without await to prevent blocking the entire app if Firestore is unreachable
      AuthManager.seedInitialDataIfEmpty().catch(err => console.error("Background seeding failed:", err));

      const current = AuthManager.getCurrentSession();
      if (current) {
        setSession(current);
        await loadProfileForSession(current);
      } else {
        setLoading(false);
      }
    };
    initializeApplet();
  }, []);

  const loadProfileForSession = async (userSession: UserSession) => {
    setLoading(true);
    try {
      if (userSession.role === "student") {
        const studentDoc = await getDoc(doc(db, "students", userSession.uid));
        if (studentDoc.exists()) {
          setStudentProfile(studentDoc.data() as StudentProfile);
        } else {
          throw new Error("Student profile missing");
        }
      } else {
        const recruiterDoc = await getDoc(doc(db, "recruiters", userSession.uid));
        if (recruiterDoc.exists()) {
          setRecruiterProfile(recruiterDoc.data() as RecruiterProfile);
        } else {
          throw new Error("Recruiter profile missing");
        }
      }
    } catch (err) {
      console.warn("Database error while loading profile, using local defaults:", err);

      // Offline fallback: provide a basic profile so the app doesn't crash
      if (userSession.role === "student") {
        setStudentProfile({
          uid: userSession.uid,
          name: userSession.name,
          university: "University of Colombo (Local Cache)",
          degree: "BSc in Computer Science",
          year: "Finalist",
          skills: ["React", "TypeScript", "Offline Mode Active"],
          projects: [],
          certifications: [],
          careerGoal: "Software Engineer"
        });
      } else {
        setRecruiterProfile({
          uid: userSession.uid,
          companyName: userSession.name,
          industry: "Technology (Local Cache)",
          description: "Database is currently offline. Viewing cached profile."
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSuccess = async (newSession: UserSession) => {
    setSession(newSession);
    await loadProfileForSession(newSession);
  };

  const handleLogout = async () => {
    await AuthManager.logout();
    setSession(null);
    setStudentProfile(null);
    setRecruiterProfile(null);
    setActiveStudentTab("dashboard");
  };

  const handleProfileSave = (updated: StudentProfile) => {
    setStudentProfile(updated);
    setActiveStudentTab("dashboard");
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loaderText}>INITIALIZING INTELLIGENCE</Text>
      </View>
    );
  }

  // Render Authentication screen if no session active
  if (!session) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  // Render Recruiter portal
  if (session.role === "recruiter" && recruiterProfile) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        {/* Header bar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logoDot} />
            <Text style={styles.headerTitle}>
              CareerLanka AI {!isMobile && <Text style={styles.recruiterBadge}>Employer</Text>}
            </Text>
          </View>

          <View style={styles.headerRight}>
            {isWeb && (
              <Text style={styles.userLabel}>
                Authed: <Text style={styles.boldText}>{recruiterProfile.companyName }</Text>
              </Text>
            )}
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <LogOut size={13} color="#ef4444" style={styles.logoutIcon} />
              <Text style={styles.logoutBtnText}>Logout</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.mainContainer}>
          <RecruiterDashboard recruiterProfile={recruiterProfile} />
        </View>
      </SafeAreaView>
    );
  }

  // Render Student portal
  if (session.role === "student" && studentProfile) {
    return (
      <SafeAreaView style={styles.safeContainer}>
        {/* Header bar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.logoDot} />
            <Text style={styles.headerTitle}>CareerLanka AI</Text>
          </View>

          {/* Desktop Web Navigation bar in Header */}
          {isWeb && (
            <View style={styles.webNavBar}>
              <TouchableOpacity 
                style={[styles.navItem, activeStudentTab === "dashboard" && styles.navItemActive]}
                onPress={() => setActiveStudentTab("dashboard")}
              >
                <Text style={[styles.navItemText, activeStudentTab === "dashboard" && styles.navItemTextActive]}>
                  Dashboard
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.navItem, activeStudentTab === "jobs" && styles.navItemActive]}
                onPress={() => setActiveStudentTab("jobs")}
              >
                <Text style={[styles.navItemText, activeStudentTab === "jobs" && styles.navItemTextActive]}>
                  Browse Jobs
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.navItem, activeStudentTab === "guidance" && styles.navItemActive]}
                onPress={() => setActiveStudentTab("guidance")}
              >
                <Text style={[styles.navItemText, activeStudentTab === "guidance" && styles.navItemTextActive]}>
                  AI Guidance
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.navItem, activeStudentTab === "cv" && styles.navItemActive]}
                onPress={() => setActiveStudentTab("cv")}
              >
                <Text style={[styles.navItemText, activeStudentTab === "cv" && styles.navItemTextActive]}>
                  AI CV Builder
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.headerRight}>
            {isWeb && (
              <TouchableOpacity 
                style={styles.editProfileWebBtn}
                onPress={() => setActiveStudentTab("edit-profile")}
              >
                <User size={12} color="#2563eb" style={styles.btnIcon} />
                <Text style={styles.editProfileWebBtnText}>Edit Profile</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.logoutCircleBtn} onPress={handleLogout}>
              <LogOut size={14} color="#64748b" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Main Content scroll window */}
        <ScrollView style={styles.scrollMain} contentContainerStyle={styles.scrollMainContent}>
          {activeStudentTab === "dashboard" && (
            <View style={styles.dashboardContainer}>
              {/* Top Summary Header Banner */}
              <View style={[styles.dashboardBanner, isMobile && { flexDirection: 'column', alignItems: 'flex-start' }]}>
                <View style={styles.bannerInfo}>
                  <Text style={styles.welcomeText}>Ayubowan, {studentProfile.name}</Text>
                  <Text style={styles.welcomeSub}>
                    Your customized career guidance system is ready. Access live roadmaps, matched roles, or compile your CV with AI.
                  </Text>
                </View>

                <View style={[styles.bannerActions, isMobile && { alignSelf: 'stretch', marginTop: 12 }]}>
                  <TouchableOpacity 
                    style={styles.recommendationsBtn}
                    onPress={() => setActiveStudentTab("guidance")}
                  >
                    <Text style={styles.recommendationsBtnText}>AI Recommendations</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={styles.cvBuilderBtn}
                    onPress={() => setActiveStudentTab("cv")}
                  >
                    <Sparkles size={13} color="#ffffff" style={styles.btnIcon} />
                    <Text style={styles.cvBuilderBtnText}>AI CV Builder</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Bento Stats Grid */}
              <View style={[styles.bentoGrid, isMobile && { flexDirection: 'column' }]}>
                {/* Readiness Circular / bar gauge */}
                <View style={styles.gaugeCard}>
                  <Text style={styles.cardLabel}>Profile Readiness</Text>
                  <View style={styles.gaugeHolder}>
                    <View style={styles.gaugeCircleInner}>
                      <Text style={styles.gaugePercentageText}>75%</Text>
                      <Text style={styles.gaugeStatusText}>Ready</Text>
                    </View>
                  </View>
                  <View style={styles.trendingContainer}>
                    <Flame size={12} color="#2563eb" style={styles.btnIcon} />
                    <Text style={styles.trendingText}>Profile is trending this week</Text>
                  </View>
                </View>

                {/* Info blocks */}
                <View style={styles.statsBlocksContainer}>
                  <TouchableOpacity 
                    style={styles.statsCard}
                    onPress={() => setActiveStudentTab("jobs")}
                  >
                    <View style={styles.cardIconBox}>
                      <Briefcase size={16} color="#2563eb" />
                    </View>
                    <Text style={styles.cardBigNumber}>124</Text>
                    <Text style={styles.cardStatLabel}>New Jobs Listed</Text>
                    <View style={styles.cardExploreRow}>
                      <Text style={styles.exploreText}>Explore matches</Text>
                      <ArrowRight size={10} color="#2563eb" />
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.statsCard}
                    onPress={() => setActiveStudentTab("edit-profile")}
                  >
                    <View style={styles.cardIconBox}>
                      <Award size={16} color="#2563eb" />
                    </View>
                    <Text style={styles.cardBigNumber}>{studentProfile.skills?.length || 0}</Text>
                    <Text style={styles.cardStatLabel}>Skills Tagged</Text>
                    <Text style={styles.cardStatSubText}>Configure technical portfolio</Text>
                  </TouchableOpacity>

                  <View style={styles.statsCard}>
                    <View style={styles.cardIconBox}>
                      <School size={16} color="#2563eb" />
                    </View>
                    <Text style={styles.cardUniName} numberOfLines={1}>
                      {studentProfile.university}
                    </Text>
                    <Text style={styles.cardStatLabel}>Degree Foundation</Text>
                    <Text style={styles.cardStatSubText} numberOfLines={1}>
                      {studentProfile.degree}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Secondary Details: Credentials Checklist & Skill snapshot */}
              <View style={[styles.secondaryGrid, isMobile && { flexDirection: 'column' }]}>
                {/* Education & Projects details */}
                <View style={styles.academicJourneyBox}>
                  <Text style={styles.secondaryTitle}>Academic Journey & Focus</Text>
                  <View style={styles.academicDetailsCard}>
                    <View style={styles.educationHeaderRow}>
                      <View style={styles.educationIconBox}>
                        <School size={20} color="#2563eb" />
                      </View>
                      <View style={styles.educationInfoCol}>
                        <Text style={styles.educationTitle}>Education Details</Text>
                        <Text style={styles.educationMeta}>
                          {studentProfile.degree} • Year: {studentProfile.year}
                        </Text>
                        <Text style={styles.educationUniName}>
                          {studentProfile.university}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.projectsDivider} />

                    <View style={styles.projectsSection}>
                      <Text style={styles.projectsSectionLabel}>My Projects & Accomplishments</Text>
                      <View style={styles.projectsStack}>
                        {studentProfile.projects?.map((p, idx) => (
                          <View key={idx} style={styles.projectItemCard}>
                            <View style={styles.projectItemHeader}>
                              <Text style={styles.projectItemTitle}>{p.title}</Text>
                              <View style={styles.projectItemBadge}>
                                <Text style={styles.projectItemBadgeText}>{p.tech}</Text>
                              </View>
                            </View>
                            <Text style={styles.projectItemDesc}>{p.description}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>

                {/* Skill Snapshot Widget */}
                <View style={styles.skillsSnapshotCard}>
                  <Text style={styles.cardLabel}>Skill Portfolio Overview</Text>

                  <View style={styles.progressStack}>
                    <View style={styles.progressRow}>
                      <View style={styles.progressHeader}>
                        <Text style={styles.progressName}>Technical / Core Programming</Text>
                        <Text style={styles.progressPercent}>88%</Text>
                      </View>
                      <View style={styles.progressBarTrack}>
                        <View style={[styles.progressBarFill, { width: "88%" }]} />
                      </View>
                    </View>

                    <View style={styles.progressRow}>
                      <View style={styles.progressHeader}>
                        <Text style={styles.progressName}>Cloud Infrastructure / AWS</Text>
                        <Text style={styles.progressPercent}>62%</Text>
                      </View>
                      <View style={styles.progressBarTrack}>
                        <View style={[styles.progressBarFill, { width: "62%" }]} />
                      </View>
                    </View>

                    <View style={styles.progressRow}>
                      <View style={styles.progressHeader}>
                        <Text style={styles.progressName}>System Engineering / Databases</Text>
                        <Text style={styles.progressPercent}>75%</Text>
                      </View>
                      <View style={styles.progressBarTrack}>
                        <View style={[styles.progressBarFill, { width: "75%" }]} />
                      </View>
                    </View>
                  </View>

                  <View style={styles.skillsSnapshotFooter}>
                    <Text style={styles.advisorQuote}>
                      "Completing AWS certified components or system design sandboxes can boost matching metrics to senior tiers."
                    </Text>

                    <TouchableOpacity 
                      style={styles.updateSkillsBtn}
                      onPress={() => setActiveStudentTab("edit-profile")}
                    >
                      <Text style={styles.updateSkillsBtnText}>Update My Skills Tags</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </View>
          )}

          {activeStudentTab === "jobs" && (
            <JobListings studentProfile={studentProfile} />
          )}

          {activeStudentTab === "guidance" && (
            <AiGuidance studentProfile={studentProfile} />
          )}

          {activeStudentTab === "cv" && (
            <AiCvGenerator studentProfile={studentProfile} />
          )}

          {activeStudentTab === "edit-profile" && (
            <ProfileEdit 
              profile={studentProfile} 
              onSave={handleProfileSave} 
              onCancel={() => setActiveStudentTab("dashboard")} 
            />
          )}
        </ScrollView>

        {/* Mobile Navigation bar at Bottom */}
        {isMobile && (
          <View style={styles.mobileNavBar}>
            <TouchableOpacity 
              style={[styles.mobileNavItem, activeStudentTab === "dashboard" && styles.mobileNavItemActive]}
              onPress={() => setActiveStudentTab("dashboard")}
            >
              <Text style={[styles.mobileNavItemText, activeStudentTab === "dashboard" && styles.mobileNavItemTextActive]}>
                Home
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.mobileNavItem, activeStudentTab === "jobs" && styles.mobileNavItemActive]}
              onPress={() => setActiveStudentTab("jobs")}
            >
              <Text style={[styles.mobileNavItemText, activeStudentTab === "jobs" && styles.mobileNavItemTextActive]}>
                Careers
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.mobileNavItem, activeStudentTab === "guidance" && styles.mobileNavItemActive]}
              onPress={() => setActiveStudentTab("guidance")}
            >
              <Text style={[styles.mobileNavItemText, activeStudentTab === "guidance" && styles.mobileNavItemTextActive]}>
                AI Advice
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.mobileNavItem, activeStudentTab === "cv" && styles.mobileNavItemActive]}
              onPress={() => setActiveStudentTab("cv")}
            >
              <Text style={[styles.mobileNavItemText, activeStudentTab === "cv" && styles.mobileNavItemTextActive]}>
                CV Maker
              </Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.mobileNavItem, activeStudentTab === "edit-profile" && styles.mobileNavItemActive]}
              onPress={() => setActiveStudentTab("edit-profile")}
            >
              <Text style={[styles.mobileNavItemText, activeStudentTab === "edit-profile" && styles.mobileNavItemTextActive]}>
                Profile
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </SafeAreaView>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  loaderText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: 1.5,
    marginTop: 16,
  },
  header: {
    height: 64,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 100,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#2563eb",
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.5,
  },
  recruiterBadge: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2563eb",
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 6,
    textTransform: "uppercase",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  userLabel: {
    fontSize: 12,
    color: "#64748b",
  },
  boldText: {
    fontWeight: "700",
    color: "#0f172a",
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fca5a5",
    backgroundColor: "#fef2f2",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  logoutIcon: {
    marginRight: 4,
  },
  logoutBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ef4444",
  },
  logoutCircleBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
  },
  webNavBar: {
    flexDirection: "row",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  navItem: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  navItemActive: {
    backgroundColor: "#2563eb",
  },
  navItemText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
  },
  navItemTextActive: {
    color: "#ffffff",
  },
  editProfileWebBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  editProfileWebBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#475569",
  },
  btnIcon: {
    marginRight: 6,
  },
  mainContainer: {
    flex: 1,
    padding: 16,
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
  },
  scrollMain: {
    flex: 1,
  },
  scrollMainContent: {
    padding: 16,
    maxWidth: 1200,
    alignSelf: "center",
    width: "100%",
    paddingBottom: 96, // buffer for mobile tab bar
  },
  dashboardContainer: {
    gap: 20,
  },
  dashboardBanner: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    flexDirection: Platform.OS === "web" ? "row" : "column",
    justifyContent: "space-between",
    alignItems: Platform.OS === "web" ? "center" : "flex-start",
    gap: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
      },
      android: {
        elevation: 1,
      },
      web: {
        shadowColor: "rgba(0, 0, 0, 0.03)",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 1,
        shadowRadius: 10,
      }
    })
  },
  bannerInfo: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
  },
  welcomeSub: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 16,
    marginTop: 4,
  },
  bannerActions: {
    flexDirection: "row",
    gap: 8,
    alignSelf: Platform.OS === "web" ? "auto" : "stretch",
  },
  recommendationsBtn: {
    borderWidth: 1,
    borderColor: "#2563eb",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flex: 1,
    alignItems: "center",
  },
  recommendationsBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
  },
  cvBuilderBtn: {
    flexDirection: "row",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cvBuilderBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ffffff",
    textTransform: "uppercase",
  },
  bentoGrid: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 20,
  },
  gaugeCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  cardLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 16,
  },
  gaugeHolder: {
    width: 130,
    height: 130,
    borderRadius: 65,
    borderWidth: 8,
    borderColor: "#eff6ff",
    borderLeftColor: "#2563eb",
    borderTopColor: "#2563eb",
    borderRightColor: "#2563eb",
    alignItems: "center",
    justifyContent: "center",
  },
  gaugeCircleInner: {
    alignItems: "center",
  },
  gaugePercentageText: {
    fontSize: 24,
    fontWeight: "800",
    color: "#2563eb",
  },
  gaugeStatusText: {
    fontSize: 9,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    color: "#64748b",
    textTransform: "uppercase",
    marginTop: 2,
  },
  trendingContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
  },
  trendingText: {
    fontSize: 11,
    color: "#2563eb",
    fontWeight: "600",
  },
  statsBlocksContainer: {
    flex: 2,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  statsCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    flex: 1,
    minWidth: Platform.OS === "web" ? 180 : "46%",
  },
  cardIconBox: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  cardBigNumber: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 2,
  },
  cardUniName: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 2,
  },
  cardStatLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cardExploreRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 4,
  },
  exploreText: {
    fontSize: 11,
    color: "#2563eb",
    fontWeight: "600",
  },
  cardStatSubText: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 12,
  },
  secondaryGrid: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 20,
    marginTop: 8,
  },
  academicJourneyBox: {
    flex: 2,
    gap: 12,
  },
  secondaryTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },
  academicDetailsCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
  },
  educationHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  educationIconBox: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  educationInfoCol: {
    flex: 1,
  },
  educationTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0f172a",
  },
  educationMeta: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  educationUniName: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563eb",
    marginTop: 1,
  },
  projectsDivider: {
    height: 1,
    backgroundColor: "#f1f5f9",
     
     
  },
  projectsSection: {
    gap: 10,
  },
  projectsSectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },
  projectsStack: {
    gap: 8,
  },
  projectItemCard: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
  },
  projectItemHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  projectItemTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  projectItemBadge: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  projectItemBadgeText: {
    fontSize: 8,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    color: "#2563eb",
    fontWeight: "700",
  },
  projectItemDesc: {
    fontSize: 11,
    color: "#64748b",
    lineHeight: 14,
  },
  skillsSnapshotCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    flex: 1.2,
  },
  progressStack: {
    gap: 12,
    marginTop: 12,
  },
  progressRow: {
    gap: 4,
  },
  progressHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  progressName: {
    fontSize: 11,
    color: "#64748b",
  },
  progressPercent: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563eb",
  },
  progressBarTrack: {
    height: 8,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "#2563eb",
    borderRadius: 4,
  },
  skillsSnapshotFooter: {
    marginTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 12,
    gap: 12,
  },
  advisorQuote: {
    fontSize: 11,
    color: "#64748b",
    fontStyle: "italic",
    lineHeight: 14,
  },
  updateSkillsBtn: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
  },
  updateSkillsBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563eb",
  },
  mobileNavBar: {
    height: 56,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
  },
  mobileNavItem: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    height: "100%",
  },
  mobileNavItemActive: {
    borderTopWidth: 2,
    borderTopColor: "#2563eb",
  },
  mobileNavItemText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748b",
  },
  mobileNavItemTextActive: {
    color: "#2563eb",
    fontWeight: "800",
  }
});
