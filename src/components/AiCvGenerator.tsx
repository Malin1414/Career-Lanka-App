import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  ActivityIndicator, 
  Platform,
  TouchableOpacity,
  Alert
} from "react-native";
import { StudentProfile } from "../types";
import { 
  Sparkles, 
  Download, 
  CheckCircle, 
  FileText, 
  Printer, 
  RotateCcw, 
  AlertCircle 
} from "lucide-react-native";

interface AiCvGeneratorProps {
  studentProfile: StudentProfile;
}

export default function AiCvGenerator({ studentProfile }: AiCvGeneratorProps) {
  const [cvSummary, setCvSummary] = useState("");
  const [cvBullets, setCvBullets] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTemplate, setActiveTemplate] = useState<"obsidian" | "classic" | "creative">("obsidian");

  const getApiUrl = (endpoint: string) => {
    if (Platform.OS === "web") {
      return endpoint;
    }
    return `https://ais-dev-c327pd6oq3jho2vfwnglz7-1078351037528.asia-southeast1.run.app${endpoint}`;
  };

  // Load generated elements from Gemini
  const fetchGeneratedCvData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(getApiUrl("/api/cv-generate"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentProfile })
      });

      if (response.ok) {
        const result = await response.json();
        setCvSummary(result.summary || "");
        setCvBullets(result.suggestedBulletPoints || []);
      } else {
        setError("Error communicating with Gemini intelligence. Using local formulation.");
      }
    } catch (err: any) {
      console.error("AI CV Generation Error:", err);
      setError("Network issues connecting to CV Engine.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGeneratedCvData();
  }, [studentProfile.uid, studentProfile.name, studentProfile.degree, studentProfile.skills?.length]);

  // Handle document print
  const handlePrint = () => {
    if (Platform.OS === "web") {
      window.print();
    } else {
      Alert.alert("PDF Export", "To export this resume as a PDF, please use our Web version or save the resume summary.");
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Hero section */}
      <View style={styles.banner}>
        <View style={styles.bannerBadge}>
          <Sparkles size={11} color="#2563eb" style={styles.bannerBadgeIcon} />
          <Text style={styles.bannerBadgeText}>Premium AI CV Builder</Text>
        </View>
        <Text style={styles.bannerTitle}>AI CV Generator & Export Engine</Text>
        <Text style={styles.bannerSub}>
          Saves effort by analyzing your registered profile data and generating robust, executive summaries and action-oriented experience bullets.
        </Text>
      </View>

      <View style={styles.mainLayout}>
        {/* Sidebar Controls */}
        <View style={styles.sidebar}>
          {/* Sync Stats */}
          <View style={styles.sidebarCard}>
            <View style={styles.sidebarHeader}>
              <View style={styles.sidebarHeaderLeft}>
                <FileText size={14} color="#2563eb" style={styles.tinyIcon} />
                <Text style={styles.sidebarTitle}>Document Control</Text>
              </View>
              <View style={styles.syncBadge}>
                <Text style={styles.syncBadgeText}>Synchronized</Text>
              </View>
            </View>

            <View style={styles.statsList}>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Active Candidate:</Text>
                <Text style={styles.statValue}>{studentProfile.name}</Text>
              </View>
              <View style={styles.statRow}>
                <Text style={styles.statLabel}>Profile Credentials:</Text>
                <Text style={styles.statValue}>{studentProfile.skills?.length || 0} Skills Synced</Text>
              </View>
            </View>

            {loading ? (
              <View style={styles.inlineLoader}>
                <ActivityIndicator size="small" color="#2563eb" />
                <Text style={styles.inlineLoaderText}>Re-synthesizing CV...</Text>
              </View>
            ) : (
              <TouchableOpacity style={styles.regenerateBtn} onPress={fetchGeneratedCvData}>
                <RotateCcw size={12} color="#2563eb" style={styles.btnIcon} />
                <Text style={styles.regenerateBtnText}>Re-Generate with AI</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Template Selectors */}
          <View style={styles.selectorsSection}>
            <Text style={styles.sectionLabel}>Select Paper Design Template</Text>

            <View style={styles.templateOptions}>
              <TouchableOpacity 
                style={[styles.templateBtn, activeTemplate === "obsidian" && styles.templateBtnActive]}
                onPress={() => setActiveTemplate("obsidian")}
              >
                <View style={styles.templateBtnLeft}>
                  <Text style={[styles.templateBtnTitle, activeTemplate === "obsidian" && styles.templateTextActive]}>
                    Modern Obsidian
                  </Text>
                  <Text style={styles.templateBtnDesc}>Recommended for software engineering & cloud</Text>
                </View>
                <View style={[styles.radioDot, activeTemplate === "obsidian" && styles.radioDotActive]} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.templateBtn, activeTemplate === "classic" && styles.templateBtnActive]}
                onPress={() => setActiveTemplate("classic")}
              >
                <View style={styles.templateBtnLeft}>
                  <Text style={[styles.templateBtnTitle, activeTemplate === "classic" && styles.templateTextActive]}>
                    Professional Classic
                  </Text>
                  <Text style={styles.templateBtnDesc}>High-impact for corporate consulting & finance</Text>
                </View>
                <View style={[styles.radioDot, activeTemplate === "classic" && styles.radioDotActive]} />
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.templateBtn, activeTemplate === "creative" && styles.templateBtnActive]}
                onPress={() => setActiveTemplate("creative")}
              >
                <View style={styles.templateBtnLeft}>
                  <Text style={[styles.templateBtnTitle, activeTemplate === "creative" && styles.templateTextActive]}>
                    Creative Pulse
                  </Text>
                  <Text style={styles.templateBtnDesc}>High impact style optimized for design and analytics</Text>
                </View>
                <View style={[styles.radioDot, activeTemplate === "creative" && styles.radioDotActive]} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Paper Canvas Display */}
        <View style={styles.canvasContainer}>
          {/* Toolbar */}
          <View style={styles.toolbar}>
            <View style={styles.toolbarLeft}>
              <FileText size={14} color="#2563eb" style={styles.tinyIcon} />
              <Text style={styles.toolbarTitle}>
                Preview: {activeTemplate === "obsidian" ? "Modern Obsidian" : activeTemplate === "classic" ? "Professional Classic" : "Creative Pulse"}
              </Text>
            </View>
            <TouchableOpacity style={styles.exportBtn} onPress={handlePrint}>
              <Printer size={12} color="#ffffff" style={styles.btnIcon} />
              <Text style={styles.exportBtnText}>Export / Save PDF</Text>
            </TouchableOpacity>
          </View>

          {/* Interactive Document Layout */}
          <View style={styles.paperStage}>
            {loading ? (
              <View style={styles.canvasLoader}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={styles.canvasLoaderText}>Invoking Gemini Intelligence to formulate summaries...</Text>
              </View>
            ) : (
              <View style={[
                styles.cvPaper, 
                activeTemplate === "creative" && styles.cvPaperCreative
              ]}>
                {/* Header */}
                <View style={styles.cvHeader}>
                  <View style={styles.cvHeaderLeft}>
                    <Text style={styles.cvHeaderName}>{studentProfile.name}</Text>
                    <Text style={styles.cvHeaderGoal}>
                      {studentProfile.careerGoal || "Full-Stack Software Engineer"}
                    </Text>
                  </View>
                  <View style={styles.cvHeaderRight}>
                    <Text style={styles.cvContactText}>{studentProfile.email || "saman.p@careerlanka.ai"}</Text>
                    <Text style={styles.cvContactText}>+94 77 123 4567 • Colombo, SL</Text>
                    <Text style={styles.cvContactText}>linkedin.com/in/samanperera</Text>
                  </View>
                </View>

                {/* Summary */}
                <View style={styles.cvSection}>
                  <Text style={[
                    styles.cvSectionTitle,
                    activeTemplate === "classic" && styles.cvSectionTitleClassic
                  ]}>
                    Professional Summary
                  </Text>
                  <Text style={styles.cvSummaryText}>
                    {cvSummary || `Dynamic undergraduate at the ${studentProfile.university} pursuing a ${studentProfile.degree}. Highly analytical and skilled in React/Next.js, Node.js, and logical PostgreSQL schema architecture.`}
                  </Text>
                </View>

                {/* Grid Content */}
                <View style={styles.cvGrid}>
                  {/* Left Column */}
                  <View style={styles.cvGridLeft}>
                    {/* Skills */}
                    <View style={styles.cvSubSection}>
                      <Text style={styles.cvGridTitle}>Skills</Text>
                      <View style={styles.cvSkillsList}>
                        {studentProfile.skills?.map((s, idx) => (
                          <View key={idx} style={styles.cvSkillBulletRow}>
                            <View style={styles.cvSkillBulletPoint} />
                            <Text style={styles.cvSkillText}>{s}</Text>
                          </View>
                        ))}
                      </View>
                    </View>

                    {/* Certifications */}
                    <View style={styles.cvSubSection}>
                      <Text style={styles.cvGridTitle}>Certifications</Text>
                      <View style={styles.cvCertsList}>
                        {studentProfile.certifications?.map((c, idx) => (
                          <View key={idx} style={styles.cvCertItem}>
                            <Text style={styles.cvCertName}>{c}</Text>
                            <Text style={styles.cvCertSubtitle}>Verified Certificate</Text>
                          </View>
                        ))}
                      </View>
                    </View>

                    {/* Education */}
                    <View style={styles.cvSubSection}>
                      <Text style={styles.cvGridTitle}>Education</Text>
                      <View style={styles.cvEdBox}>
                        <Text style={styles.cvEdDegree}>{studentProfile.degree}</Text>
                        <Text style={styles.cvEdUni}>{studentProfile.university}</Text>
                        <Text style={styles.cvEdYear}>{studentProfile.year} • 2026</Text>
                      </View>
                    </View>
                  </View>

                  {/* Right Column */}
                  <View style={styles.cvGridRight}>
                    {/* Experience */}
                    <View style={styles.cvSubSection}>
                      <Text style={styles.cvGridTitle}>Experience & Accomplishments</Text>
                      
                      <View style={styles.cvExpItem}>
                        <View style={styles.cvExpHeading}>
                          <Text style={styles.cvExpRole}>Full-Stack Development Trainee</Text>
                          <Text style={styles.cvExpDate}>2023 — Present</Text>
                        </View>
                        <Text style={styles.cvExpCompany}>TechFlow Solutions, Colombo</Text>
                        <View style={styles.cvExpBullets}>
                          {cvBullets.map((bullet, idx) => (
                            <View key={idx} style={styles.cvExpBulletRow}>
                              <Text style={styles.cvExpBulletSymbol}>•</Text>
                              <Text style={styles.cvExpBulletText}>{bullet}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    </View>

                    {/* Projects */}
                    <View style={styles.cvSubSection}>
                      <Text style={styles.cvGridTitle}>Projects & Sandbox Systems</Text>
                      <View style={styles.cvProjectsList}>
                        {studentProfile.projects?.map((proj, idx) => (
                          <View key={idx} style={styles.cvProjectBox}>
                            <View style={styles.cvProjHeader}>
                              <Text style={styles.cvProjTitle}>{proj.title}</Text>
                              <View style={styles.cvProjTechBadge}>
                                <Text style={styles.cvProjTechText}>{proj.tech}</Text>
                              </View>
                            </View>
                            <Text style={styles.cvProjDesc}>{proj.description}</Text>
                          </View>
                        ))}
                      </View>
                    </View>
                  </View>
                </View>
              </View>
            )}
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
  mainLayout: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 20,
  },
  sidebar: {
    flex: 1,
    gap: 16,
  },
  sidebarCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
  },
  sidebarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 10,
    marginBottom: 12,
  },
  sidebarHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  tinyIcon: {
    marginRight: 6,
  },
  sidebarTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0f172a",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  syncBadge: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  syncBadgeText: {
    fontSize: 8,
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
  },
  statsList: {
    gap: 8,
    marginBottom: 12,
  },
  statRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statLabel: {
    fontSize: 12,
    color: "#64748b",
  },
  statValue: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  inlineLoader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
  },
  inlineLoaderText: {
    fontSize: 11,
    color: "#64748b",
    fontStyle: "italic",
  },
  regenerateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingVertical: 8,
  },
  btnIcon: {
    marginRight: 6,
  },
  regenerateBtnText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2563eb",
  },
  selectorsSection: {
    gap: 10,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingLeft: 4,
  },
  templateOptions: {
    gap: 10,
  },
  templateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
  },
  templateBtnActive: {
    backgroundColor: "#eff6ff",
    borderColor: "#bfdbfe",
  },
  templateBtnLeft: {
    flex: 1,
    marginRight: 12,
  },
  templateBtnTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1e293b",
  },
  templateTextActive: {
    color: "#2563eb",
  },
  templateBtnDesc: {
    fontSize: 10,
    color: "#64748b",
    marginTop: 2,
  },
  radioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#cbd5e1",
    alignItems: "center",
    justifyContent: "center",
  },
  radioDotActive: {
    borderColor: "#2563eb",
    backgroundColor: "#2563eb",
  },
  canvasContainer: {
    flex: 2,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    overflow: "hidden",
  },
  toolbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  toolbarLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  toolbarTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0f172a",
  },
  exportBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  exportBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ffffff",
  },
  paperStage: {
    backgroundColor: "#050505",
    padding: Platform.OS === "web" ? 32 : 12,
    alignItems: "center",
    justifyContent: "center",
  },
  canvasLoader: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  canvasLoaderText: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 12,
    textAlign: "center",
    maxWidth: 240,
  },
  cvPaper: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    padding: 24,
    width: "100%",
    maxWidth: 600,
  },
  cvPaperCreative: {
    borderLeftWidth: 6,
    borderLeftColor: "#2563eb",
  },
  cvHeader: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    justifyContent: "space-between",
    alignItems: "flex-start",
    borderBottomWidth: 1,
    borderBottomColor: "#cbd5e1",
    paddingBottom: 16,
    marginBottom: 16,
    gap: 8,
  },
  cvHeaderLeft: {
    flex: 1,
  },
  cvHeaderName: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    textTransform: "uppercase",
  },
  cvHeaderGoal: {
    fontSize: 10,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    color: "#2563eb",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginTop: 2,
  },
  cvHeaderRight: {
    alignItems: Platform.OS === "web" ? "flex-end" : "flex-start",
  },
  cvContactText: {
    fontSize: 10,
    color: "#475569",
    lineHeight: 14,
  },
  cvSection: {
    marginBottom: 16,
  },
  cvSectionTitle: {
    fontSize: 10,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 6,
  },
  cvSectionTitleClassic: {
    backgroundColor: "#f1f5f9",
    color: "#0f172a",
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  cvSummaryText: {
    fontSize: 11,
    color: "#334155",
    lineHeight: 15,
    textAlign: "justify",
  },
  cvGrid: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 16,
  },
  cvGridLeft: {
    flex: 1,
    gap: 16,
  },
  cvGridRight: {
    flex: 2,
    gap: 16,
  },
  cvSubSection: {
    gap: 6,
  },
  cvGridTitle: {
    fontSize: 10,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
    letterSpacing: 1,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingBottom: 4,
    marginBottom: 4,
  },
  cvSkillsList: {
    gap: 4,
  },
  cvSkillBulletRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  cvSkillBulletPoint: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#2563eb",
    marginRight: 6,
  },
  cvSkillText: {
    fontSize: 11,
    color: "#475569",
  },
  cvCertsList: {
    gap: 6,
  },
  cvCertItem: {
    gap: 1,
  },
  cvCertName: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0f172a",
  },
  cvCertSubtitle: {
    fontSize: 9,
    color: "#64748b",
  },
  cvEdBox: {
    gap: 2,
  },
  cvEdDegree: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0f172a",
  },
  cvEdUni: {
    fontSize: 10,
    color: "#475569",
    fontStyle: "italic",
  },
  cvEdYear: {
    fontSize: 9,
    color: "#64748b",
  },
  cvExpItem: {
    gap: 2,
  },
  cvExpHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cvExpRole: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0f172a",
  },
  cvExpDate: {
    fontSize: 9,
    color: "#64748b",
  },
  cvExpCompany: {
    fontSize: 10,
    color: "#475569",
    fontStyle: "italic",
  },
  cvExpBullets: {
    marginTop: 6,
    gap: 4,
  },
  cvExpBulletRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  cvExpBulletSymbol: {
    fontSize: 11,
    color: "#2563eb",
    marginRight: 6,
    marginTop: -2,
  },
  cvExpBulletText: {
    fontSize: 10,
    color: "#475569",
    lineHeight: 14,
    flex: 1,
  },
  cvProjectsList: {
    gap: 8,
  },
  cvProjectBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    padding: 8,
  },
  cvProjHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  cvProjTitle: {
    fontSize: 10,
    fontWeight: "700",
    color: "#0f172a",
  },
  cvProjTechBadge: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 2,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  cvProjTechText: {
    fontSize: 8,
    color: "#2563eb",
    fontWeight: "600",
  },
  cvProjDesc: {
    fontSize: 9,
    color: "#475569",
    lineHeight: 12,
  }
});
