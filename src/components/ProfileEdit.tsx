import React, { useState } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  StyleSheet, 
  ActivityIndicator,
  Platform
} from "react-native";
import { StudentProfile } from "../types";
import { doc, setDoc } from "firebase/firestore";
import { db } from "../firebase";
import { 
  Plus, 
  Trash, 
  Save, 
  GraduationCap, 
  Briefcase, 
  Award, 
  Sparkles 
} from "lucide-react-native";

interface ProfileEditProps {
  profile: StudentProfile;
  onSave: (updatedProfile: StudentProfile) => void;
  onCancel: () => void;
}

export default function ProfileEdit({ profile, onSave, onCancel }: ProfileEditProps) {
  const [name, setName] = useState(profile.name);
  const [university, setUniversity] = useState(profile.university);
  const [degree, setDegree] = useState(profile.degree);
  const [year, setYear] = useState(profile.year);
  const [careerGoal, setCareerGoal] = useState(profile.careerGoal);
  
  // Skills list state
  const [skills, setSkills] = useState<string[]>(profile.skills || []);
  const [newSkill, setNewSkill] = useState("");

  // Projects list state
  const [projects, setProjects] = useState(profile.projects || []);
  const [newProjTitle, setNewProjTitle] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");
  const [newProjTech, setNewProjTech] = useState("");

  // Certifications state
  const [certifications, setCertifications] = useState<string[]>(profile.certifications || []);
  const [newCert, setNewCert] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Skill Add/Remove handlers
  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  // Certification Add/Remove handlers
  const handleAddCert = () => {
    if (newCert.trim() && !certifications.includes(newCert.trim())) {
      setCertifications([...certifications, newCert.trim()]);
      setNewCert("");
    }
  };

  const handleRemoveCert = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  // Project Add/Remove handlers
  const handleAddProject = () => {
    if (newProjTitle.trim() && newProjDesc.trim()) {
      setProjects([
        ...projects,
        {
          title: newProjTitle.trim(),
          description: newProjDesc.trim(),
          tech: newProjTech.trim() || "Web Tech"
        }
      ]);
      setNewProjTitle("");
      setNewProjDesc("");
      setNewProjTech("");
    }
  };

  const handleRemoveProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  // Save profile to Firestore
  const handleSave = async () => {
    setSaving(true);
    setError(null);

    const updatedProfile: StudentProfile = {
      uid: profile.uid,
      name: name.trim() || profile.name,
      university: university.trim(),
      degree: degree.trim(),
      year: year.trim(),
      skills,
      projects,
      certifications,
      careerGoal: careerGoal.trim()
    };

    try {
      await setDoc(doc(db, "students", profile.uid), updatedProfile);
      onSave(updatedProfile);
    } catch (err: any) {
      console.error("Failed to save profile:", err);
      setError("Failed to save changes to Firestore. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <Sparkles style={styles.headerIcon} size={20} color="#2563eb" />
            <Text style={styles.headerTitle}>Edit Career Profile</Text>
          </View>
          <Text style={styles.headerSub}>
            Keep your skills and projects fresh to maximize AI matching accuracy.
          </Text>

          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.saveBtn, saving && styles.disabledBtn]} 
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <>
                  <Save size={14} color="#ffffff" style={styles.btnIcon} />
                  <Text style={styles.saveBtnText}>Save Profile</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {/* Academic Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <GraduationCap size={16} color="#2563eb" />
            <Text style={styles.sectionTitle}>ACADEMIC FOUNDATIONS</Text>
          </View>

          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput 
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Name"
                placeholderTextColor="#94a3b8"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>University</Text>
              <TextInput 
                style={styles.input}
                value={university}
                onChangeText={setUniversity}
                placeholder="University"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>

          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Degree Course</Text>
              <TextInput 
                style={styles.input}
                value={degree}
                onChangeText={setDegree}
                placeholder="Degree Course"
                placeholderTextColor="#94a3b8"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Academic Year</Text>
              <TextInput 
                style={styles.input}
                value={year}
                onChangeText={setYear}
                placeholder="e.g. 1st Year, Finalist"
                placeholderTextColor="#94a3b8"
              />
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Career Goal & Skills Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Briefcase size={16} color="#2563eb" />
            <Text style={styles.sectionTitle}>CAREER FOCUS & SKILLS</Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Professional Career Goal / Target Role</Text>
            <TextInput 
              style={styles.input}
              value={careerGoal}
              onChangeText={setCareerGoal}
              placeholder="e.g. Full-Stack Software Engineer"
              placeholderTextColor="#94a3b8"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Skills (Add key technical and soft skills)</Text>
            <View style={styles.inputGroup}>
              <TextInput 
                style={styles.groupedInput}
                value={newSkill}
                onChangeText={setNewSkill}
                placeholder="e.g. React Native, AWS, Python"
                placeholderTextColor="#94a3b8"
                onSubmitEditing={handleAddSkill}
              />
              <TouchableOpacity style={styles.inputGroupBtn} onPress={handleAddSkill}>
                <Plus size={14} color="#2563eb" style={styles.btnIcon} />
                <Text style={styles.inputGroupBtnText}>Add</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.badgesContainer}>
              {skills.map((skill, index) => (
                <View key={index} style={styles.badge}>
                  <Text style={styles.badgeText}>{skill}</Text>
                  <TouchableOpacity style={styles.badgeDelete} onPress={() => handleRemoveSkill(index)}>
                    <Trash size={10} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Certifications Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Award size={16} color="#2563eb" />
            <Text style={styles.sectionTitle}>CERTIFICATIONS</Text>
          </View>

          <View style={styles.field}>
            <View style={styles.inputGroup}>
              <TextInput 
                style={styles.groupedInput}
                value={newCert}
                onChangeText={setNewCert}
                placeholder="e.g. AWS Certified Developer Associate"
                placeholderTextColor="#94a3b8"
                onSubmitEditing={handleAddCert}
              />
              <TouchableOpacity style={styles.inputGroupBtn} onPress={handleAddCert}>
                <Plus size={14} color="#2563eb" style={styles.btnIcon} />
                <Text style={styles.inputGroupBtnText}>Add</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.listContainer}>
              {certifications.map((cert, index) => (
                <View key={index} style={styles.listItem}>
                  <View style={styles.listItemLeft}>
                    <Award size={14} color="#2563eb" style={styles.btnIcon} />
                    <Text style={styles.listItemText}>{cert}</Text>
                  </View>
                  <TouchableOpacity style={styles.listItemDelete} onPress={() => handleRemoveCert(index)}>
                    <Trash size={12} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Projects Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Briefcase size={16} color="#2563eb" />
            <Text style={styles.sectionTitle}>PROJECTS & RESEARCH</Text>
          </View>

          <View style={styles.addProjectBox}>
            <Text style={styles.addProjectTitle}>Add New Project</Text>
            
            <View style={styles.fieldRow}>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Project Title</Text>
                <TextInput 
                  style={styles.input}
                  value={newProjTitle}
                  onChangeText={setNewProjTitle}
                  placeholder="e.g. LankaTrade Analytics"
                  placeholderTextColor="#94a3b8"
                />
              </View>
              <View style={styles.fieldHalf}>
                <Text style={styles.label}>Technologies Used</Text>
                <TextInput 
                  style={styles.input}
                  value={newProjTech}
                  onChangeText={setNewProjTech}
                  placeholder="e.g. React Native, D3"
                  placeholderTextColor="#94a3b8"
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Brief Description</Text>
              <TextInput 
                style={[styles.input, styles.multilineInput]}
                value={newProjDesc}
                onChangeText={setNewProjDesc}
                placeholder="Project impact and scope..."
                placeholderTextColor="#94a3b8"
                multiline={true}
                numberOfLines={3}
              />
            </View>

            <TouchableOpacity style={styles.addProjBtn} onPress={handleAddProject}>
              <Plus size={12} color="#2563eb" style={styles.btnIcon} />
              <Text style={styles.addProjBtnText}>Include Project</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.listContainer}>
            {projects.map((proj, index) => (
              <View key={index} style={styles.projectCard}>
                <View style={styles.projectCardHeader}>
                  <View style={styles.projectCardTitleContainer}>
                    <Text style={styles.projectCardTitle}>{proj.title}</Text>
                    <Text style={styles.projectCardTech}>{proj.tech}</Text>
                  </View>
                  <TouchableOpacity style={styles.listItemDelete} onPress={() => handleRemoveProject(index)}>
                    <Trash size={14} color="#ef4444" />
                  </TouchableOpacity>
                </View>
                <Text style={styles.projectCardDesc}>{proj.description}</Text>
              </View>
            ))}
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
    paddingVertical: 12,
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
      },
      android: {
        elevation: 2,
      },
      web: {
        shadowColor: "rgba(0, 0, 0, 0.05)",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 1,
        shadowRadius: 12,
      }
    })
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingBottom: 16,
    marginBottom: 16,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  headerIcon: {
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  headerSub: {
    fontSize: 12,
    color: "#64748b",
    marginBottom: 16,
    lineHeight: 16,
  },
  actionButtons: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  cancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    backgroundColor: "#ffffff",
  },
  cancelBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1e293b",
  },
  saveBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#2563eb",
  },
  saveBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#ffffff",
  },
  disabledBtn: {
    opacity: 0.5,
  },
  btnIcon: {
    marginRight: 4,
  },
  errorContainer: {
    backgroundColor: "#fee2e2",
    borderWidth: 1,
    borderColor: "#fecaca",
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563eb",
    letterSpacing: 1,
  },
  fieldRow: {
    flexDirection: Platform.OS === "web" ? "row" : "column",
    gap: 12,
    marginBottom: 12,
  },
  fieldHalf: {
    flex: 1,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 11,
    color: "#64748b",
    marginBottom: 4,
    fontWeight: "500",
  },
  input: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: "#0f172a",
  },
  multilineInput: {
    height: 72,
    textAlignVertical: "top",
  },
  inputGroup: {
    flexDirection: "row",
    gap: 8,
  },
  groupedInput: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: "#0f172a",
  },
  inputGroupBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 16,
    backgroundColor: "#ffffff",
  },
  inputGroupBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563eb",
  },
  divider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 16,
  },
  badgesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  badgeText: {
    fontSize: 11,
    color: "#475569",
    fontWeight: "500",
  },
  badgeDelete: {
    marginLeft: 6,
    padding: 2,
  },
  listContainer: {
    marginTop: 8,
    gap: 8,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    padding: 12,
  },
  listItemLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  listItemText: {
    fontSize: 12,
    color: "#0f172a",
    fontWeight: "500",
  },
  listItemDelete: {
    padding: 4,
  },
  addProjectBox: {
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  addProjectTitle: {
    fontSize: 11,
    fontWeight: "600",
    color: "#0f172a",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  addProjBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingVertical: 8,
    backgroundColor: "#ffffff",
    marginTop: 4,
  },
  addProjBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563eb",
  },
  projectCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
  },
  projectCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  projectCardTitleContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  projectCardTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#0f172a",
  },
  projectCardTech: {
    fontSize: 9,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    color: "#2563eb",
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
    fontWeight: "600",
  },
  projectCardDesc: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 16,
    marginTop: 4,
  }
});
