import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  ActivityIndicator,
  Platform,
  Alert
} from "react-native";
import { StudentProfile, Job, Application } from "../types";
import { collection, getDocs, doc, setDoc, query, where } from "firebase/firestore";
import { db } from "../firebase";
import { 
  Search, 
  MapPin, 
  Briefcase, 
  Calendar, 
  DollarSign, 
  Sparkles, 
  Filter, 
  CheckCircle 
} from "lucide-react-native";

interface JobListingsProps {
  studentProfile: StudentProfile;
}

export default function JobListings({ studentProfile }: JobListingsProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search and filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [filterRemote, setFilterRemote] = useState(false);
  const [filterIntern, setFilterIntern] = useState(false);

  // AI Matching state
  const [aiMatches, setAiMatches] = useState<Record<string, { matchScore: number; matchingReasons: string[]; missingSkills: string[] }>>({});
  const [aiMatchingLoading, setAiMatchingLoading] = useState(false);

  const getApiUrl = (endpoint: string) => {
    if (Platform.OS === "web") {
      return endpoint;
    }
    // Absolute fallback for native client running locally/on device to hit our container backend!
    return `https://ais-dev-c327pd6oq3jho2vfwnglz7-1078351037528.asia-southeast1.run.app${endpoint}`;
  };

  // Load jobs and current student's applications
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch jobs
        const jobsSnapshot = await getDocs(collection(db, "jobs"));
        const jobsList = jobsSnapshot.docs.map(doc => doc.data() as Job);
        setJobs(jobsList);

        // Fetch student applications
        const appsQuery = query(
          collection(db, "applications"),
          where("studentId", "==", studentProfile.uid)
        );
        const appsSnapshot = await getDocs(appsQuery);
        const appliedIds = appsSnapshot.docs.map(doc => (doc.data() as Application).jobId);
        setAppliedJobIds(appliedIds);

        // Run AI Matching
        if (jobsList.length > 0) {
          triggerAiMatching(jobsList);
        }
      } catch (err) {
        console.error("Failed to load jobs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [studentProfile.uid]);

  // Request AI Match percentages from backend
  const triggerAiMatching = async (jobsList: Job[]) => {
    setAiMatchingLoading(true);
    try {
      const response = await fetch(getApiUrl("/api/job-recommendations"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentProfile,
          jobs: jobsList
        })
      });

      if (response.ok) {
        const result = await response.json();
        const matchMap: Record<string, any> = {};
        if (result.matches) {
          result.matches.forEach((m: any) => {
            matchMap[m.jobId] = {
              matchScore: m.matchScore,
              matchingReasons: m.matchingReasons || [],
              missingSkills: m.missingSkills || []
            };
          });
          setAiMatches(matchMap);
        }
      }
    } catch (err) {
      console.error("AI matching request failed:", err);
    } finally {
      setAiMatchingLoading(false);
    }
  };

  // Student apply handler
  const handleApply = async (jobId: string) => {
    const applicationId = `app_${studentProfile.uid}_${jobId}`;
    const newApp: Application = {
      applicationId,
      studentId: studentProfile.uid,
      jobId,
      status: "Applied",
      appliedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, "applications", applicationId), newApp);
      setAppliedJobIds([...appliedJobIds, jobId]);
      if (Platform.OS === "web") {
        alert("Application submitted successfully!");
      } else {
        Alert.alert("Success", "Application submitted successfully!");
      }
    } catch (err) {
      console.error("Failed to apply for job:", err);
      if (Platform.OS === "web") {
        alert("Application failed. Please try again.");
      } else {
        Alert.alert("Error", "Application failed. Please try again.");
      }
    }
  };

  // Filter jobs client-side
  const filteredJobs = jobs.filter(job => {
    const matchSearch = 
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (job.requiredSkills || []).some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchLocation = 
      job.location.toLowerCase().includes(locationQuery.toLowerCase());

    const isRemote = job.location.toLowerCase().includes("remote");
    const matchRemote = !filterRemote || isRemote;

    const isIntern = job.title.toLowerCase().includes("intern") || job.title.toLowerCase().includes("associate");
    const matchIntern = !filterIntern || isIntern;

    return matchSearch && matchLocation && matchRemote && matchIntern;
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Search Header Banner */}
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          Find your next <Text style={styles.bannerAccent}>frontier</Text>
        </Text>
        <Text style={styles.bannerSub}>
          AI-driven career mapping matching your unique university and skills credentials.
        </Text>

        {/* Search Cluster */}
        <View style={styles.searchCluster}>
          <View style={styles.searchInputWrapper}>
            <Search size={14} color="#2563eb" style={styles.inputIcon} />
            <TextInput 
              style={styles.textInput}
              placeholder="Job title or keywords..."
              placeholderTextColor="#94a3b8"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
          <View style={[styles.searchInputWrapper, styles.borderLeft]}>
            <MapPin size={14} color="#2563eb" style={styles.inputIcon} />
            <TextInput 
              style={styles.textInput}
              placeholder="Location (e.g. Colombo, Remote)..."
              placeholderTextColor="#94a3b8"
              value={locationQuery}
              onChangeText={setLocationQuery}
            />
          </View>
        </View>

        {/* Filters Row */}
        <View style={styles.filtersRow}>
          <TouchableOpacity 
            style={[styles.filterChip, filterRemote && styles.filterChipActive]}
            onPress={() => setFilterRemote(!filterRemote)}
          >
            <Filter size={12} color={filterRemote ? "#2563eb" : "#64748b"} style={styles.chipIcon} />
            <Text style={[styles.filterChipText, filterRemote && styles.filterChipTextActive]}>Remote Roles</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.filterChip, filterIntern && styles.filterChipActive]}
            onPress={() => setFilterIntern(!filterIntern)}
          >
            <Briefcase size={12} color={filterIntern ? "#2563eb" : "#64748b"} style={styles.chipIcon} />
            <Text style={[styles.filterChipText, filterIntern && styles.filterChipTextActive]}>Intern / Associate Focus</Text>
          </TouchableOpacity>
          {(searchQuery || locationQuery || filterRemote || filterIntern) && (
            <TouchableOpacity 
              onPress={() => {
                setSearchQuery("");
                setLocationQuery("");
                setFilterRemote(false);
                setFilterIntern(false);
              }}
            >
              <Text style={styles.clearBtnText}>Clear filters</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Main Content Layout (columns on mobile, bento grid feel) */}
      <View style={styles.mainLayout}>
        <View style={styles.jobsListContainer}>
          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>Recommended for your Profile</Text>
            <Text style={styles.listSub}>Showing {filteredJobs.length} matches</Text>
          </View>

          {loading ? (
            <View style={styles.centeredLoader}>
              <ActivityIndicator size="large" color="#2563eb" />
              <Text style={styles.loaderText}>Synthesizing available opportunities...</Text>
            </View>
          ) : filteredJobs.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No jobs found matching your current filters.</Text>
            </View>
          ) : (
            filteredJobs.map((job) => {
              const applied = appliedJobIds.includes(job.jobId);
              const aiMatch = aiMatches[job.jobId];

              return (
                <View key={job.jobId} style={styles.jobCard}>
                  <View style={styles.jobCardTop}>
                    <View style={styles.jobCardAvatar}>
                      <Briefcase size={20} color="#2563eb" />
                    </View>
                    <View style={styles.jobCardHeaderMain}>
                      <Text style={styles.jobCardTitle}>{job.title}</Text>
                      <View style={styles.jobCardMetaRow}>
                        <Text style={styles.jobCardCompany}>{job.company}</Text>
                        <Text style={styles.bulletDot}>•</Text>
                        <View style={styles.metaIconText}>
                          <MapPin size={10} color="#64748b" style={styles.tinyIcon} />
                          <Text style={styles.jobCardLocation}>{job.location}</Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  <View style={styles.jobCardDetails}>
                    <View style={styles.salaryCol}>
                      <DollarSign size={12} color="#2563eb" />
                      <Text style={styles.salaryText}>{job.salaryRange || "LKR 150k - 250k"}</Text>
                    </View>
                    <View style={styles.postedCol}>
                      <Calendar size={10} color="#64748b" style={styles.tinyIcon} />
                      <Text style={styles.postedText}>Posted {job.postedDate}</Text>
                    </View>
                  </View>

                  <Text style={styles.jobCardDesc} numberOfLines={3}>
                    {job.description}
                  </Text>

                  {/* Skills tags */}
                  <View style={styles.skillsContainer}>
                    {job.requiredSkills?.map((skill, sIdx) => (
                      <View key={sIdx} style={styles.skillTag}>
                        <Text style={styles.skillTagText}>{skill}</Text>
                      </View>
                    ))}
                  </View>

                  {/* Footer with AI Match & Apply button */}
                  <View style={styles.jobCardFooter}>
                    <View style={styles.matchScoreContainer}>
                      {aiMatchingLoading ? (
                        <ActivityIndicator size="small" color="#2563eb" />
                      ) : aiMatch ? (
                        <View style={styles.aiMatchBadge}>
                          <Text style={styles.aiMatchText}>AI Match: {aiMatch.matchScore}%</Text>
                        </View>
                      ) : (
                        <View style={styles.aiMatchBadgePlaceholder}>
                          <Sparkles size={11} color="#2563eb" style={styles.tinyIcon} />
                          <Text style={styles.aiMatchPlaceholderText}>Analyzing Match</Text>
                        </View>
                      )}
                    </View>

                    {applied ? (
                      <View style={styles.appliedBadge}>
                        <CheckCircle size={14} color="#10b981" style={styles.tinyIcon} />
                        <Text style={styles.appliedBadgeText}>Applied</Text>
                      </View>
                    ) : (
                      <TouchableOpacity 
                        style={styles.applyBtn}
                        onPress={() => handleApply(job.jobId)}
                      >
                        <Text style={styles.applyBtnText}>Apply Instantly</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>

        {/* Sidebar details */}
        {Platform.OS === "web" && (
          <View style={styles.sidebar}>
            <View style={styles.sidebarCard}>
              <Text style={styles.sidebarTitle}>Active Talent Profile</Text>
              <View style={styles.profileSummaryBox}>
                <Text style={styles.profileName}>{studentProfile.name}</Text>
                <Text style={styles.profileDegree}>{studentProfile.degree}</Text>
                <Text style={styles.profileUni}>{studentProfile.university}</Text>
              </View>

              <View style={styles.sidebarSection}>
                <Text style={styles.sidebarSectionLabel}>Registered Skills</Text>
                <View style={styles.sidebarBadges}>
                  {studentProfile.skills?.slice(0, 5).map((s, idx) => (
                    <View key={idx} style={styles.sidebarBadge}>
                      <Text style={styles.sidebarBadgeText}>{s}</Text>
                    </View>
                  ))}
                  {studentProfile.skills?.length > 5 && (
                    <Text style={styles.moreSkillsText}>+{studentProfile.skills.length - 5} more</Text>
                  )}
                </View>
              </View>
            </View>

            <View style={[styles.sidebarCard, styles.insightsCard]}>
              <View style={styles.insightsHeader}>
                <Sparkles size={14} color="#2563eb" style={styles.tinyIcon} />
                <Text style={styles.insightsTitle}>AI Recruitment Insights</Text>
              </View>
              <Text style={styles.insightsDesc}>
                Employers are actively filtering candidates with verified micro-credentials. Increase your matching by completing the recommended learning pathways.
              </Text>
            </View>
          </View>
        )}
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
  bannerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 6,
  },
  bannerAccent: {
    color: "#2563eb",
  },
  bannerSub: {
    fontSize: 12,
    color: "#64748b",
    lineHeight: 16,
    marginBottom: 16,
  },
  searchCluster: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 8,
    flexDirection: Platform.OS === "web" ? "row" : "column",
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    height: 40,
  },
  borderLeft: {
    borderLeftWidth: Platform.OS === "web" ? 1 : 0,
    borderLeftColor: "#e2e8f0",
    borderTopWidth: Platform.OS === "web" ? 0 : 1,
    borderTopColor: Platform.OS === "web" ? "transparent" : "#e2e8f0",
    paddingLeft: Platform.OS === "web" ? 12 : 0,
    marginTop: Platform.OS === "web" ? 0 : 4,
  },
  inputIcon: {
    marginRight: 8,
  },
  textInput: {
    flex: 1,
    fontSize: 13,
    color: "#0f172a",
    height: "100%",
  },
  filtersRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 5,
  },
  filterChipActive: {
    backgroundColor: "#eff6ff",
    borderColor: "#bfdbfe",
  },
  chipIcon: {
    marginRight: 4,
  },
  filterChipText: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "600",
  },
  filterChipTextActive: {
    color: "#2563eb",
  },
  clearBtnText: {
    fontSize: 11,
    color: "#2563eb",
    fontWeight: "600",
    marginLeft: 4,
  },
  mainLayout: {
    flexDirection: "row",
    gap: 20,
  },
  jobsListContainer: {
    flex: 2,
    gap: 12,
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0f172a",
  },
  listSub: {
    fontSize: 12,
    color: "#64748b",
  },
  centeredLoader: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
  },
  loaderText: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 12,
  },
  emptyContainer: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 13,
    color: "#64748b",
  },
  jobCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
  },
  jobCardTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  jobCardAvatar: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },
  jobCardHeaderMain: {
    flex: 1,
  },
  jobCardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#0f172a",
  },
  jobCardMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginTop: 2,
  },
  jobCardCompany: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  bulletDot: {
    fontSize: 10,
    color: "#94a3b8",
    marginHorizontal: 6,
  },
  metaIconText: {
    flexDirection: "row",
    alignItems: "center",
  },
  tinyIcon: {
    marginRight: 4,
  },
  jobCardLocation: {
    fontSize: 12,
    color: "#64748b",
  },
  jobCardDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  salaryCol: {
    flexDirection: "row",
    alignItems: "center",
  },
  salaryText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563eb",
    marginLeft: 2,
  },
  postedCol: {
    flexDirection: "row",
    alignItems: "center",
  },
  postedText: {
    fontSize: 11,
    color: "#64748b",
  },
  jobCardDesc: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 16,
    marginTop: 10,
  },
  skillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 12,
  },
  skillTag: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  skillTagText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2563eb",
    textTransform: "uppercase",
  },
  jobCardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  matchScoreContainer: {
    flex: 1,
  },
  aiMatchBadge: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  aiMatchText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563eb",
  },
  aiMatchBadgePlaceholder: {
    flexDirection: "row",
    alignItems: "center",
  },
  aiMatchPlaceholderText: {
    fontSize: 11,
    color: "#64748b",
    fontStyle: "italic",
  },
  appliedBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ecfdf5",
    borderWidth: 1,
    borderColor: "#a7f3d0",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  appliedBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  applyBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 6,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  applyBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ffffff",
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
  sidebarTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
  },
  profileSummaryBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 12,
  },
  profileName: {
    fontSize: 13,
    fontWeight: "700",
    color: "#2563eb",
  },
  profileDegree: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  profileUni: {
    fontSize: 11,
    color: "#64748b",
  },
  sidebarSection: {
    marginTop: 12,
  },
  sidebarSectionLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "500",
    marginBottom: 6,
  },
  sidebarBadges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  sidebarBadge: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  sidebarBadgeText: {
    fontSize: 10,
    color: "#475569",
  },
  moreSkillsText: {
    fontSize: 10,
    color: "#2563eb",
    fontWeight: "600",
    alignSelf: "center",
    marginLeft: 4,
  },
  insightsCard: {
    backgroundColor: "#eff6ff",
    borderColor: "#bfdbfe",
  },
  insightsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  insightsTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563eb",
  },
  insightsDesc: {
    fontSize: 11,
    color: "#1e3a8a",
    lineHeight: 15,
  }
});
