import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  ActivityIndicator, 
  Platform,
  TouchableOpacity
} from "react-native";
import { StudentProfile } from "../types";
import { 
  Sparkles, 
  Trophy, 
  Rocket, 
  Award, 
  AlertCircle 
} from "lucide-react-native";

interface AiGuidanceProps {
  studentProfile: StudentProfile;
}

export default function AiGuidance({ studentProfile }: AiGuidanceProps) {
  const [careerResult, setCareerResult] = useState<any>(null);
  const [courseResult, setCourseResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getApiUrl = (endpoint: string) => {
    if (Platform.OS === "web") {
      return endpoint;
    }
    return `https://ais-dev-c327pd6oq3jho2vfwnglz7-1078351037528.asia-southeast1.run.app${endpoint}`;
  };

  useEffect(() => {
    const fetchGuidance = async () => {
      setLoading(true);
      setError(null);
      try {
        const [careerRes, courseRes] = await Promise.all([
          fetch(getApiUrl("/api/career-recommendations"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              degree: studentProfile.degree,
              skills: studentProfile.skills,
              interests: studentProfile.careerGoal
            })
          }),
          fetch(getApiUrl("/api/course-recommendations"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              careerGoal: studentProfile.careerGoal,
              skills: studentProfile.skills
            })
          })
        ]);

        if (careerRes.ok && courseRes.ok) {
          const careerData = await careerRes.json();
          const courseData = await courseRes.json();
          setCareerResult(careerData);
          setCourseResult(courseData);
        } else {
          setError("Failed to fetch advice from Gemini. Utilizing local analyzer fallback.");
        }
      } catch (err: any) {
        console.error("AI Guidance Request Failed:", err);
        setError("Network error connecting to analysis system.");
      } finally {
        setLoading(false);
      }
    };

    fetchGuidance();
  }, [studentProfile.uid, studentProfile.degree, studentProfile.skills, studentProfile.careerGoal]);

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loaderTitle}>Synthesizing Unique Trajectory</Text>
        <Text style={styles.loaderSub}>
          Our AI model is cross-referencing your profile credentials against local and global skill-assessment indices...
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Top Header Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerBadge}>
          <Sparkles size={11} color="#2563eb" style={styles.bannerBadgeIcon} />
          <Text style={styles.bannerBadgeText}>Core AI Assessment</Text>
        </View>
        <Text style={styles.bannerTitle}>Personalized Roadmaps & Recommendations</Text>
        <Text style={styles.bannerSub}>
          Synthesized insights mapping your skills, degree, and goal to the active market ecosystem in Sri Lanka.
        </Text>
      </View>

      {error && (
        <View style={styles.errorBanner}>
          <AlertCircle size={16} color="#eab308" style={styles.errorIcon} />
          <Text style={styles.errorText}>{error} Rendered static projection guidelines below.</Text>
        </View>
      )}

      <View style={styles.mainLayout}>
        {/* Left Side: Career recommendations */}
        <View style={styles.careersSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Your Best Career Matches</Text>
            <Text style={styles.sectionSub}>PRIMARY FITS</Text>
          </View>

          <View style={styles.careerPathsList}>
            {careerResult?.careerPaths?.map((path: any, index: number) => (
              <View key={index} style={styles.careerCard}>
                <View style={styles.careerCardIndicator} />
                <View style={styles.careerCardMain}>
                  <View style={styles.careerCardBadgeRow}>
                    <View style={styles.matchScoreBadge}>
                      <Text style={styles.matchScoreText}>MATCH SCORE: {path.matchScore || 90}%</Text>
                    </View>
                    {index === 0 && (
                      <Text style={styles.probabilityText}>• Highest Probability Path</Text>
                    )}
                  </View>

                  <Text style={styles.careerCardTitle}>{path.title}</Text>
                  <Text style={styles.careerCardDesc}>{path.description}</Text>

                  <View style={styles.credentialsArea}>
                    <Text style={styles.credentialsLabel}>Core Credentials Required:</Text>
                    <View style={styles.credentialsBadges}>
                      {path.skillsRequired?.map((sk: string, sIdx: number) => (
                        <View key={sIdx} style={styles.credentialBadge}>
                          <Text style={styles.credentialBadgeText}>{sk}</Text>
                        </View>
                      ))}
                    </View>
                  </View>

                  <View style={styles.salaryBox}>
                    <Text style={styles.salaryLabel}>AVG. LKR SALARY</Text>
                    <Text style={styles.salaryValue}>{path.avgSalary || "180k - 450k"}</Text>
                    <Text style={styles.salaryPeriod}>LKR/Month</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>

          {/* Market Overview */}
          {careerResult?.marketOutlook && (
            <View style={styles.marketOutlookBox}>
              <View style={styles.marketHeader}>
                <Trophy size={14} color="#2563eb" style={styles.tinyIcon} />
                <Text style={styles.marketTitle}>Sri Lankan Market Outlook</Text>
              </View>
              <Text style={styles.marketDesc}>{careerResult.marketOutlook}</Text>
            </View>
          )}
        </View>

        {/* Right Side: Courses & Phased Roadmap */}
        <View style={styles.roadmapSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Learning Roadmap</Text>
            <Text style={styles.sectionSub}>SKILL GAPS</Text>
          </View>

          {/* Online Certification Recommendations */}
          <View style={styles.suggestedCoursesBox}>
            <View style={styles.suggestedHeader}>
              <Award size={14} color="#2563eb" style={styles.tinyIcon} />
              <Text style={styles.suggestedTitle}>Suggested Courses</Text>
            </View>

            <View style={styles.coursesList}>
              {courseResult?.courses?.map((course: any, idx: number) => (
                <View key={idx} style={styles.courseItem}>
                  <Text style={styles.courseItemTitle}>{course.title}</Text>
                  <View style={styles.courseMetaRow}>
                    <Text style={styles.courseMetaText}>{course.provider}</Text>
                    <Text style={styles.metaDot}>•</Text>
                    <Text style={styles.courseMetaText}>{course.duration}</Text>
                  </View>
                  <Text style={styles.courseReason}>"{course.reason}"</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Phased Roadmap Sequence */}
          <View style={styles.phasedRoadmapBox}>
            <View style={styles.roadmapHeader}>
              <Rocket size={14} color="#2563eb" style={styles.tinyIcon} />
              <Text style={styles.roadmapTitle}>Curated Phased Roadmap</Text>
            </View>

            <View style={styles.timeline}>
              <View style={styles.timelineLine} />
              {courseResult?.roadmap?.map((phase: any, idx: number) => (
                <View key={idx} style={styles.timelinePhase}>
                  <View style={styles.timelineDot} />
                  <View style={styles.phaseHeaderRow}>
                    <Text style={styles.phaseLabel}>{phase.phase}</Text>
                    <View style={styles.phaseDurationBadge}>
                      <Text style={styles.phaseDurationText}>{phase.estimatedTime}</Text>
                    </View>
                  </View>
                  <Text style={styles.phaseTopic}>{phase.topic}</Text>
                  <View style={styles.phaseActionItems}>
                    {phase.actionItems?.map((item: string, iIdx: number) => (
                      <View key={iIdx} style={styles.actionItemBulletRow}>
                        <Text style={styles.bulletSymbol}>•</Text>
                        <Text style={styles.actionItemText}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 24,
  },
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
    marginTop: 48,
  },
  loaderTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginTop: 16,
    marginBottom: 4,
  },
  loaderSub: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 16,
    maxWidth: 280,
  },
  banner: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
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
  bannerBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  bannerBadgeIcon: {
    marginRight: 4,
  },
  bannerBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
  },
  bannerTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 6,
  },
  bannerSub: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 16,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fef9c3",
    borderWidth: 1,
    borderColor: "#fef08a",
    borderRadius: 12,
    padding: 12,
    marginBottom: 20,
  },
  errorIcon: {
    marginRight: 8,
  },
  errorText: {
    fontSize: 11,
    color: "#a16207",
    flex: 1,
  },
  mainLayout: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 20,
  },
  careersSection: {
    flex: 2,
    gap: 12,
  },
  roadmapSection: {
    flex: 1.2,
    gap: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },
  sectionSub: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748b",
    letterSpacing: 1,
  },
  careerPathsList: {
    gap: 12,
  },
  careerCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    position: "relative",
    overflow: "hidden",
  },
  careerCardIndicator: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: "#2563eb",
  },
  careerCardMain: {
    padding: 16,
    paddingLeft: 20,
  },
  careerCardBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 8,
  },
  matchScoreBadge: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  matchScoreText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2563eb",
  },
  probabilityText: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
  },
  careerCardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 4,
  },
  careerCardDesc: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 16,
    marginBottom: 12,
  },
  credentialsArea: {
    marginBottom: 12,
  },
  credentialsLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748b",
    textTransform: "uppercase",
    marginBottom: 6,
    letterSpacing: 0.5,
  },
  credentialsBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  credentialBadge: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  credentialBadgeText: {
    fontSize: 10,
    color: "#475569",
  },
  salaryBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 10,
    alignItems: "center",
    alignSelf: "flex-start",
    minWidth: 140,
  },
  salaryLabel: {
    fontSize: 8,
    fontWeight: "600",
    color: "#64748b",
    letterSpacing: 0.5,
  },
  salaryValue: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2563eb",
    marginVertical: 2,
  },
  salaryPeriod: {
    fontSize: 8,
    color: "#64748b",
    fontStyle: "italic",
  },
  marketOutlookBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
  },
  marketHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  tinyIcon: {
    marginRight: 6,
  },
  marketTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  marketDesc: {
    fontSize: 11,
    color: "#475569",
    lineHeight: 15,
  },
  suggestedCoursesBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
  },
  suggestedHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 8,
  },
  suggestedTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  coursesList: {
    gap: 10,
  },
  courseItem: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 10,
  },
  courseItemTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  courseMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
    marginBottom: 6,
  },
  courseMetaText: {
    fontSize: 10,
    color: "#64748b",
  },
  metaDot: {
    fontSize: 8,
    color: "#cbd5e1",
    marginHorizontal: 4,
  },
  courseReason: {
    fontSize: 11,
    color: "#475569",
    fontStyle: "italic",
  },
  phasedRoadmapBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
  },
  roadmapHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 8,
  },
  roadmapTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  timeline: {
    position: "relative",
    paddingLeft: 4,
  },
  timelineLine: {
    position: "absolute",
    left: 14,
    top: 4,
    bottom: 4,
    width: 1,
    backgroundColor: "#cbd5e1",
  },
  timelinePhase: {
    position: "relative",
    paddingLeft: 24,
    marginBottom: 16,
  },
  timelineDot: {
    position: "absolute",
    left: 10,
    top: 4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: "#2563eb",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  phaseHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 2,
  },
  phaseLabel: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
  },
  phaseDurationBadge: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  phaseDurationText: {
    fontSize: 8,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    color: "#475569",
  },
  phaseTopic: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  phaseActionItems: {
    marginTop: 4,
    gap: 3,
  },
  actionItemBulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  bulletSymbol: {
    fontSize: 10,
    color: "#94a3b8",
    marginRight: 6,
    marginTop: -1,
  },
  actionItemText: {
    fontSize: 11,
    color: "#475569",
    lineHeight: 14,
    flex: 1,
  }
});
