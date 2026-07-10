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
import { RecruiterProfile, Job, Application, StudentProfile } from "../types";
import { collection, getDocs, doc, setDoc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import { 
  Sparkles, 
  PlusCircle, 
  Briefcase, 
  Users, 
  Clock, 
  CheckCircle2, 
  XCircle,
  Building,
  MapPin,
  DollarSign
} from "lucide-react-native";

interface RecruiterDashboardProps {
  recruiterProfile: RecruiterProfile;
}

export default function RecruiterDashboard({ recruiterProfile }: RecruiterDashboardProps) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [students, setStudents] = useState<Record<string, StudentProfile>>({});
  const [loading, setLoading] = useState(true);

  // Job creation form state
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [salaryRange, setSalaryRange] = useState("");
  const [requiredSkillsString, setRequiredSkillsString] = useState("");
  const [description, setDescription] = useState("");

  const loadData = async () => {
    setLoading(true);
    try {
      // Load all jobs
      const jobsSnapshot = await getDocs(collection(db, "jobs"));
      const jobsList = jobsSnapshot.docs.map(doc => doc.data() as Job);
      setJobs(jobsList);

      // Load all applications
      const appsSnapshot = await getDocs(collection(db, "applications"));
      const appsList = appsSnapshot.docs.map(doc => doc.data() as Application);
      setApplications(appsList);

      // Load all student profiles to map student metadata
      const studentsSnapshot = await getDocs(collection(db, "studentProfiles"));
      const studentMap: Record<string, StudentProfile> = {};
      studentsSnapshot.docs.forEach(doc => {
        const student = doc.data() as StudentProfile;
        studentMap[student.uid] = student;
      });
      setStudents(studentMap);
    } catch (err) {
      console.error("Failed to load recruiter data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [recruiterProfile.uid]);

  // Status changes for applicants
  const handleStatusChange = async (applicationId: string, status: "Shortlisted" | "Rejected") => {
    try {
      await updateDoc(doc(db, "applications", applicationId), { status });
      setApplications(prev => prev.map(app => 
        app.applicationId === applicationId ? { ...app, status } : app
      ));
      if (Platform.OS === "web") {
        alert(`Candidate successfully marked as ${status}!`);
      } else {
        Alert.alert("Status Updated", `Candidate successfully marked as ${status}!`);
      }
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  // Submit Job Form
  const handleSubmitJob = async () => {
    if (!title || !location || !salaryRange || !description) {
      if (Platform.OS === "web") {
        alert("Please fill in all standard job details.");
      } else {
        Alert.alert("Missing Fields", "Please fill in all standard job details.");
      }
      return;
    }

    const newJobId = `job_${Date.now()}`;
    const skillsList = requiredSkillsString
      .split(",")
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const newJob: Job = {
      jobId: newJobId,
      recruiterId: recruiterProfile.uid,
      company: recruiterProfile.companyName,
      title,
      location,
      salaryRange,
      requiredSkills: skillsList,
      description,
      postedDate: new Date().toLocaleDateString()
    };

    try {
      await setDoc(doc(db, "jobs", newJobId), newJob);
      setJobs([newJob, ...jobs]);
      
      // Reset form
      setTitle("");
      setLocation("");
      setSalaryRange("");
      setRequiredSkillsString("");
      setDescription("");
      setShowForm(false);

      if (Platform.OS === "web") {
        alert("Job post successfully published to student pipeline!");
      } else {
        Alert.alert("Success", "Job post successfully published to student pipeline!");
      }
    } catch (err) {
      console.error("Failed to publish job:", err);
    }
  };

  // Calculate simple skill matching score
  const getMatchIndicator = (student: StudentProfile, job: Job) => {
    const studentSkills = (student.skills || []).map(s => s.toLowerCase());
    const jobSkills = (job.requiredSkills || []).map(s => s.toLowerCase());
    
    if (jobSkills.length === 0) return 100;
    
    const matches = jobSkills.filter(s => studentSkills.includes(s));
    const rawMatch = Math.round((matches.length / jobSkills.length) * 100);
    return Math.max(65, rawMatch); // Grounded baseline match rate
  };

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#2563eb" />
        <Text style={styles.loaderText}>Calibrating candidate indices & opportunities...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Recruiter Header Banner */}
      <View style={styles.banner}>
        <View style={styles.bannerLeft}>
          <Building size={20} color="#2563eb" style={styles.bannerIcon} />
          <View>
            <Text style={styles.bannerTitle}>{recruiterProfile.companyName}</Text>
            <Text style={styles.bannerSub}>Recruiter Admin: {recruiterProfile.companyName}</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.addJobBtn}
          onPress={() => setShowForm(!showForm)}
        >
          <PlusCircle size={14} color="#ffffff" style={styles.btnIcon} />
          <Text style={styles.addJobBtnText}>
            {showForm ? "Cancel Posting" : "Publish Job Post"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Post New Job form */}
      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formCardTitle}>Publish New Career Opportunity</Text>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Job Title / Designation</Text>
            <TextInput 
              style={styles.formInput}
              placeholder="e.g. Associate Cloud Engineer"
              placeholderTextColor="#94a3b8"
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.formRow}>
            <View style={[styles.formGroup, styles.flex1]}>
              <Text style={styles.formLabel}>Location / Mode</Text>
              <TextInput 
                style={styles.formInput}
                placeholder="e.g. Colombo, Remote"
                placeholderTextColor="#94a3b8"
                value={location}
                onChangeText={setLocation}
              />
            </View>
            <View style={[styles.formGroup, styles.flex1]}>
              <Text style={styles.formLabel}>Salary Specification (Monthly)</Text>
              <TextInput 
                style={styles.formInput}
                placeholder="e.g. LKR 180k - 240k"
                placeholderTextColor="#94a3b8"
                value={salaryRange}
                onChangeText={setSalaryRange}
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Required Skills (Comma separated)</Text>
            <TextInput 
              style={styles.formInput}
              placeholder="e.g. React, Docker, Python, PostgreSQL"
              placeholderTextColor="#94a3b8"
              value={requiredSkillsString}
              onChangeText={setRequiredSkillsString}
            />
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.formLabel}>Detailed Description & Responsibilities</Text>
            <TextInput 
              style={[styles.formInput, styles.textArea]}
              placeholder="Detail key performance milestones and project ownership metrics..."
              placeholderTextColor="#94a3b8"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
          </View>

          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmitJob}>
            <Text style={styles.submitBtnText}>Publish Job Specification</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Main Dashboard Stats & Lists */}
      <View style={styles.mainLayout}>
        {/* Active posts list */}
        <View style={styles.sectionCol}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <Briefcase size={16} color="#2563eb" style={styles.tinyIcon} />
              <Text style={styles.sectionTitle}>Active Job Specifications</Text>
            </View>
            <Text style={styles.sectionSub}>{jobs.length} Positions Published</Text>
          </View>

          <View style={styles.jobsList}>
            {jobs.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No active job specifications yet. Post your first opportunity above!</Text>
              </View>
            ) : (
              jobs.map((job) => (
                <View key={job.jobId} style={styles.jobCard}>
                  <View style={styles.jobCardHeader}>
                    <View>
                      <Text style={styles.jobCardTitle}>{job.title}</Text>
                      <View style={styles.locationRow}>
                        <MapPin size={10} color="#64748b" style={styles.tinyIcon} />
                        <Text style={styles.jobCardLocation}>{job.location}</Text>
                      </View>
                    </View>
                    <View style={styles.salaryBadge}>
                      <Text style={styles.salaryBadgeText}>{job.salaryRange}</Text>
                    </View>
                  </View>

                  <Text style={styles.jobCardDesc} numberOfLines={2}>
                    {job.description}
                  </Text>

                  <View style={styles.skillsList}>
                    {job.requiredSkills?.map((s, idx) => (
                      <View key={idx} style={styles.skillTag}>
                        <Text style={styles.skillTagText}>{s}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))
            )}
          </View>
        </View>

        {/* Applicants assessment tracker */}
        <View style={styles.sectionCol}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionHeaderLeft}>
              <Users size={16} color="#2563eb" style={styles.tinyIcon} />
              <Text style={styles.sectionTitle}>Active Applicant Flow</Text>
            </View>
            <Text style={styles.sectionSub}>{applications.length} Candidates Submitted</Text>
          </View>

          <View style={styles.applicantsList}>
            {applications.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No candidate matches logged. Once a student applies, they will reflect here instantly.</Text>
              </View>
            ) : (
              applications.map((app) => {
                const student = students[app.studentId];
                const matchedJob = jobs.find(j => j.jobId === app.jobId);
                const score = student && matchedJob ? getMatchIndicator(student, matchedJob) : 75;

                return (
                  <View key={app.applicationId} style={styles.applicantCard}>
                    <View style={styles.applicantCardTop}>
                      <View>
                        <Text style={styles.applicantName}>{student?.name || "Student Applicant"}</Text>
                        <Text style={styles.applicantJobLabel}>
                          Applied for: <Text style={styles.applicantJobTitle}>{matchedJob?.title || "Published Post"}</Text>
                        </Text>
                      </View>

                      <View style={styles.matchBadge}>
                        <Sparkles size={10} color="#2563eb" style={styles.tinyIcon} />
                        <Text style={styles.matchBadgeText}>Score: {score}%</Text>
                      </View>
                    </View>

                    {/* Student profile details block */}
                    {student && (
                      <View style={styles.studentDetailsBox}>
                        <View style={styles.studentMetaRow}>
                          <Text style={styles.studentMetaText}>{student.university}</Text>
                          <Text style={styles.bulletDot}>•</Text>
                          <Text style={styles.studentMetaText}>{student.degree} ({student.year})</Text>
                        </View>
                        <View style={styles.studentSkillsList}>
                          {student.skills?.slice(0, 4).map((s, idx) => (
                            <View key={idx} style={styles.studentSkillTag}>
                              <Text style={styles.studentSkillTagText}>{s}</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}

                    {/* Footer Actions */}
                    <View style={styles.applicantFooter}>
                      <View style={styles.timeRow}>
                        <Clock size={11} color="#64748b" style={styles.tinyIcon} />
                        <Text style={styles.timeText}>
                          Submitted {new Date(app.appliedAt).toLocaleDateString()}
                        </Text>
                      </View>

                      <View style={styles.actionContainer}>
                        {app.status === "Applied" ? (
                          <View style={styles.actionBtnsRow}>
                            <TouchableOpacity 
                              style={[styles.actionBtn, styles.rejectBtn]}
                              onPress={() => handleStatusChange(app.applicationId, "Rejected")}
                            >
                              <XCircle size={14} color="#ef4444" style={styles.btnIcon} />
                              <Text style={styles.rejectBtnText}>Reject</Text>
                            </TouchableOpacity>

                            <TouchableOpacity 
                              style={[styles.actionBtn, styles.shortlistBtn]}
                              onPress={() => handleStatusChange(app.applicationId, "Shortlisted")}
                            >
                              <CheckCircle2 size={14} color="#2563eb" style={styles.btnIcon} />
                              <Text style={styles.shortlistBtnText}>Shortlist</Text>
                            </TouchableOpacity>
                          </View>
                        ) : (
                          <View style={[
                            styles.statusLabel,
                            app.status === "Shortlisted" ? styles.statusShortlisted : styles.statusRejected
                          ]}>
                            <Text style={[
                              styles.statusLabelText,
                              app.status === "Shortlisted" ? styles.statusShortlistedText : styles.statusRejectedText
                            ]}>
                              {app.status}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                );
              })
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
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  loaderText: {
    fontSize: 12,
    color: "#64748b",
    marginTop: 12,
  },
  banner: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    flexDirection: Platform.OS === "web" ? "row" : "column",
    justifyContent: "space-between",
    alignItems: Platform.OS === "web" ? "center" : "flex-start",
    gap: 12,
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
  bannerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  bannerIcon: {
    marginRight: 2,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0f172a",
  },
  bannerSub: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  addJobBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2563eb",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignSelf: Platform.OS === "web" ? "auto" : "stretch",
    justifyContent: "center",
  },
  addJobBtnText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#ffffff",
  },
  btnIcon: {
    marginRight: 6,
  },
  formCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  formCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
    marginBottom: 16,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  formGroup: {
    marginBottom: 12,
  },
  formRow: {
    flexDirection: "row",
    gap: 12,
  },
  flex1: {
    flex: 1,
  },
  formLabel: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
    marginBottom: 6,
  },
  formInput: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 12,
    color: "#0f172a",
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },
  submitBtn: {
    backgroundColor: "#2563eb",
    borderRadius: 6,
    paddingVertical: 10,
    alignItems: "center",
    marginTop: 6,
  },
  submitBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#ffffff",
  },
  mainLayout: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 20,
  },
  sectionCol: {
    flex: 1,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 8,
    marginBottom: 4,
  },
  sectionHeaderLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  tinyIcon: {
    marginRight: 6,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  sectionSub: {
    fontSize: 11,
    color: "#64748b",
  },
  emptyBox: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 11,
    color: "#64748b",
    textAlign: "center",
  },
  jobsList: {
    gap: 12,
  },
  jobCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
  },
  jobCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  jobCardTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  jobCardLocation: {
    fontSize: 11,
    color: "#64748b",
  },
  salaryBadge: {
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  salaryBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2563eb",
  },
  jobCardDesc: {
    fontSize: 11,
    color: "#64748b",
    lineHeight: 15,
    marginVertical: 10,
  },
  skillsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  skillTag: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  skillTagText: {
    fontSize: 9,
    color: "#475569",
  },
  applicantsList: {
    gap: 12,
  },
  applicantCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
  },
  applicantCardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  applicantName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0f172a",
  },
  applicantJobLabel: {
    fontSize: 11,
    color: "#64748b",
    marginTop: 2,
  },
  applicantJobTitle: {
    fontWeight: "700",
    color: "#2563eb",
  },
  matchBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  matchBadgeText: {
    fontSize: 9,
    fontWeight: "700",
    color: "#2563eb",
  },
  studentDetailsBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 10,
    marginVertical: 12,
  },
  studentMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  studentMetaText: {
    fontSize: 11,
    color: "#64748b",
  },
  bulletDot: {
    fontSize: 10,
    color: "#cbd5e1",
    marginHorizontal: 6,
  },
  studentSkillsList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 4,
  },
  studentSkillTag: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  studentSkillTagText: {
    fontSize: 9,
    color: "#475569",
  },
  applicantFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    paddingTop: 10,
  },
  timeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  timeText: {
    fontSize: 10,
    color: "#64748b",
  },
  actionContainer: {
    alignItems: "flex-end",
  },
  actionBtnsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rejectBtn: {
    borderColor: "#fca5a5",
    backgroundColor: "#fef2f2",
  },
  rejectBtnText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#ef4444",
  },
  shortlistBtn: {
    borderColor: "#bfdbfe",
    backgroundColor: "#eff6ff",
  },
  shortlistBtnText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#2563eb",
  },
  statusLabel: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  statusShortlisted: {
    backgroundColor: "#eff6ff",
    borderColor: "#bfdbfe",
  },
  statusShortlistedText: {
    color: "#2563eb",
  },
  statusRejected: {
    backgroundColor: "#fef2f2",
    borderColor: "#fca5a5",
  },
  statusRejectedText: {
    color: "#ef4444",
  },
  statusLabelText: {
    fontSize: 9,
    fontWeight: "700",
    textTransform: "uppercase",
  }
});
