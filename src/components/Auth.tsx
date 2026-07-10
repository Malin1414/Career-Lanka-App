import React, { useState } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ActivityIndicator,
  Platform,
  ScrollView
} from "react-native";
import { AuthManager } from "../firebase";
import { UserSession } from "../types";
import { 
  Briefcase, 
  Mail, 
  Lock, 
  User, 
  Sparkles 
} from "lucide-react-native";

interface AuthProps {
  onAuthSuccess: (session: UserSession) => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [role, setRole] = useState<"student" | "recruiter">("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);

    try {
      let session: UserSession;
      if (isRegistering) {
        session = await AuthManager.register(email, name, role, password);
      } else {
        session = await AuthManager.login(email, password);
      }
      onAuthSuccess(session);
    } catch (err: any) {
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMode = () => {
    setIsRegistering(!isRegistering);
    setError(null);
    if (!isRegistering) {
      setName("");
      setEmail("");
      setPassword("");
    } else {
      setRole("student");
      setName("Saman Perera");
      setEmail("saman.p@careerlanka.ai");
      setPassword("password123");
    }
  };

  const loadRecruiterDefault = () => {
    setIsRegistering(false);
    setRole("recruiter");
    setEmail("recruiter@lankatech.lk");
    setPassword("password123");
  };

  const loadStudentDefault = () => {
    setIsRegistering(false);
    setRole("student");
    setEmail("saman.p@careerlanka.ai");
    setPassword("password123");
  };

  const loadStudent2 = () => {
    setIsRegistering(false);
    setRole("student");
    setEmail("anura.d@careerlanka.ai");
    setPassword("password123");
  };

  const loadRecruiter2 = () => {
    setIsRegistering(false);
    setRole("recruiter");
    setEmail("hr@dialog.lk");
    setPassword("password123");
  };

  return (
    <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
      <View style={styles.container}>
        {/* Top Branding Section */}
        <View style={styles.branding}>
          <View style={styles.brandBadge}>
            <Sparkles size={12} color="#2563eb" style={styles.badgeIcon} />
            <Text style={styles.badgeText}>AI-Driven Career Hub</Text>
          </View>
          <Text style={styles.brandTitle}>CareerLanka AI</Text>
          <Text style={styles.brandSubtitle}>
            Bridging talent with frontiers across Sri Lanka's high-tech industry.
          </Text>
        </View>

        {/* Main Authentication Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>
              {isRegistering ? "Register Account" : "Welcome Back"}
            </Text>
            <Text style={styles.cardSubtitle}>
              {isRegistering ? "CREATE SESSION" : "ENTER CREDENTIALS"}
            </Text>
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <View style={styles.form}>
            {isRegistering && (
              <View style={styles.field}>
                <Text style={styles.label}>Full Name / Company Name</Text>
                <View style={styles.inputContainer}>
                  <User size={16} color="#64748b" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="Saman Perera / LankaTech"
                    placeholderTextColor="#94a3b8"
                    autoCapitalize="words"
                  />
                </View>
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.inputContainer}>
                <Mail size={16} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@company.lk"
                  placeholderTextColor="#94a3b8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputContainer}>
                <Lock size={16} color="#64748b" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor="#94a3b8"
                  secureTextEntry={true}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>
            </View>

            {isRegistering && (
              <View style={styles.field}>
                <Text style={styles.label}>Select System Role</Text>
                <View style={styles.roleGrid}>
                  <TouchableOpacity
                    style={[
                      styles.roleButton,
                      role === "student" && styles.roleButtonActive,
                    ]}
                    onPress={() => setRole("student")}
                  >
                    <Text
                      style={[
                        styles.roleButtonText,
                        role === "student" && styles.roleButtonTextActive,
                      ]}
                    >
                      Student / Candidate
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[
                      styles.roleButton,
                      role === "recruiter" && styles.roleButtonActive,
                    ]}
                    onPress={() => setRole("recruiter")}
                  >
                    <Text
                      style={[
                        styles.roleButtonText,
                        role === "recruiter" && styles.roleButtonTextActive,
                      ]}
                    >
                      Recruiter / Employer
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.submitBtnText}>Authenticate Session</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Quick Demo Accounts */}
          {!isRegistering && (
            <View style={styles.demoSection}>
              <Text style={styles.demoTitle}>Instant Demo Access</Text>
              <View style={styles.demoGrid}>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={loadStudentDefault}
                >
                  <Text style={styles.demoBtnText}>Saman (Student)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={loadStudent2}
                >
                  <Text style={styles.demoBtnText}>Anura (Student)</Text>
                </TouchableOpacity>
              </View>
              <View style={[styles.demoGrid, { marginTop: 10 }]}>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={loadRecruiterDefault}
                >
                  <Text style={styles.demoBtnText}>LankaTech (Recruiter)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.demoBtn}
                  onPress={loadRecruiter2}
                >
                  <Text style={styles.demoBtnText}>Dialog (Recruiter)</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <TouchableOpacity style={styles.toggleBtn} onPress={handleToggleMode}>
            <Text style={styles.toggleBtnText}>
              {isRegistering
                ? "Already have an account? Sign in"
                : "New to the network? Create an account"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          © 2026 CareerLanka AI • Colombo, Sri Lanka
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  container: {
    padding: 24,
    alignItems: "center",
  },
  branding: {
    alignItems: "center",
    marginBottom: 24,
    maxWidth: 400,
  },
  brandBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#dbeafe",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginBottom: 12,
  },
  badgeIcon: {
    marginRight: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: "#2563eb",
    textTransform: "uppercase",
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#0f172a",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  brandSubtitle: {
    fontSize: 13,
    color: "#64748b",
    textAlign: "center",
    lineHeight: 18,
  },
  card: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 16,
    padding: 24,
    width: "100%",
    maxWidth: 440,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
      },
      android: {
        elevation: 3,
      },
      web: {
        shadowColor: "rgba(0, 0, 0, 0.04)",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 1,
        shadowRadius: 16,
      },
    }),
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
    paddingBottom: 16,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0f172a",
  },
  cardSubtitle: {
    fontSize: 9,
    fontFamily: Platform.OS === "ios" ? "CourierNewPSMT" : "monospace",
    color: "#64748b",
    letterSpacing: 1,
    fontWeight: "700",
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
  form: {
    gap: 16,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "500",
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 44,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 14,
    color: "#0f172a",
  },
  roleGrid: {
    flexDirection: "row",
    gap: 12,
    marginTop: 4,
  },
  roleButton: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  roleButtonActive: {
    backgroundColor: "#eff6ff",
    borderColor: "#3b82f6",
  },
  roleButtonText: {
    fontSize: 11,
    color: "#64748b",
    fontWeight: "600",
  },
  roleButtonTextActive: {
    color: "#2563eb",
  },
  submitBtn: {
    backgroundColor: "#2563eb",
    height: 44,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    ...Platform.select({
      web: {
        cursor: "pointer",
      },
    }),
  },
  submitBtnDisabled: {
    opacity: 0.6,
  },
  submitBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#ffffff",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  demoSection: {
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  demoTitle: {
    fontSize: 10,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1.2,
    textAlign: "center",
    marginBottom: 10,
  },
  demoGrid: {
    flexDirection: "row",
    gap: 10,
  },
  demoBtn: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: "center",
  },
  demoBtnText: {
    fontSize: 11,
    color: "#334155",
    fontWeight: "600",
  },
  toggleBtn: {
    marginTop: 20,
    alignItems: "center",
  },
  toggleBtnText: {
    fontSize: 12,
    color: "#2563eb",
    fontWeight: "600",
  },
  footer: {
    fontSize: 11,
    color: "#94a3b8",
    marginTop: 24,
    textAlign: "center",
  },
});
