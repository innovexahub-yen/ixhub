import React, { useState } from "react";
import {
  Alert,
  Image,
  Linking,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { submitSspOnboarding } from "../lib/api";
import {
  SSP_BLOOD_GROUPS,
  SSP_GENDERS,
  SSP_PAYMENT_MODES,
  SSP_PROGRAMS,
  type SspRecord,
} from "../lib/types";
import { colors, radius, spacing } from "../theme/tokens";
import {
  Card,
  EmptyState,
  Field,
  FilterChip,
  formatShortDate,
  PrimaryButton,
  SecondaryButton,
  StatusBadge,
} from "../components/UiPrimitives";
import { NativePhotoPicker } from "../components/NativePhotoPicker";
import { NativeSignaturePad } from "../components/NativeSignaturePad";

const STEP_LABELS = [
  "1. Personal & ID",
  "2. Academic",
  "3. Guardian",
  "4. Fee & Batch",
  "5. Photo & Sign",
] as const;

export function SspScreen({
  sspRecords,
  currentUserName,
  refreshing,
  onRefresh,
  onCreated,
}: {
  sspRecords: SspRecord[];
  currentUserName: string;
  refreshing: boolean;
  onRefresh: () => void;
  onCreated: (record: SspRecord) => void;
}) {
  const [mode, setMode] = useState<"form" | "list">("form");
  const [step, setStep] = useState(0);
  const [scrollEnabled, setScrollEnabled] = useState(true);

  // 1. Personal & ID
  const [fullName, setFullName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<(typeof SSP_GENDERS)[number]>("Female");
  const [bloodGroup, setBloodGroup] =
    useState<(typeof SSP_BLOOD_GROUPS)[number]>("Unknown");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [currentCity, setCurrentCity] = useState("Hosur");
  const [permanentAddress, setPermanentAddress] = useState("");
  const [pinCode, setPinCode] = useState("");
  const [aadhaarOrRegNo, setAadhaarOrRegNo] = useState("");

  // 2. Academic
  const [collegeOrSchool, setCollegeOrSchool] = useState("");
  const [department, setDepartment] = useState("");
  const [yearOrBatch, setYearOrBatch] = useState("");
  const [qualification, setQualification] = useState("");
  const [sspTrack, setSspTrack] = useState<string>(SSP_PROGRAMS[0]);
  const [careerGoal, setCareerGoal] = useState("");

  // 3. Guardian
  const [ageGroup, setAgeGroup] = useState<"adult_18_plus" | "under_18">(
    "adult_18_plus"
  );
  const [guardianName, setGuardianName] = useState("");
  const [guardianRelation, setGuardianRelation] = useState("Parent");
  const [guardianPhone, setGuardianPhone] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");

  // 4. Fee & Batch
  const [programFee, setProgramFee] = useState("0");
  const [discountOrScholarship, setDiscountOrScholarship] = useState("None");
  const [amountPaid, setAmountPaid] = useState("0");
  const [paymentMode, setPaymentMode] =
    useState<(typeof SSP_PAYMENT_MODES)[number]>("UPI");
  const [transactionRef, setTransactionRef] = useState("");
  const [counselorName, setCounselorName] = useState(currentUserName);
  const [batchStartDate, setBatchStartDate] = useState("");

  // 5. Media & Consents
  const [photoDataUrl, setPhotoDataUrl] = useState("");
  const [studentSignatureDataUrl, setStudentSignatureDataUrl] = useState("");
  const [guardianSignatureDataUrl, setGuardianSignatureDataUrl] = useState("");
  const [documentDataUrl, setDocumentDataUrl] = useState("");
  const [documentName, setDocumentName] = useState("");
  const [declarationConsent, setDeclarationConsent] = useState(false);
  const [termsRefundConsent, setTermsRefundConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [createdRef, setCreatedRef] = useState("");

  async function pickDocument() {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });
      if (res.canceled || !res.assets[0]) return;
      const asset = res.assets[0];
      if (asset.size && asset.size > 3 * 1024 * 1024) {
        Alert.alert("File too large", "Please select a file under 3 MB.");
        return;
      }
      const file = new File(asset.uri);
      const base64 = await file.base64();
      const mime = asset.mimeType || "application/pdf";
      setDocumentDataUrl(`data:${mime};base64,${base64}`);
      setDocumentName(asset.name);
    } catch {
      Alert.alert("Document Error", "Could not read selected document.");
    }
  }

  function resetForm() {
    setStep(0);
    setFullName("");
    setDob("");
    setPhone("");
    setWhatsapp("");
    setEmail("");
    setPermanentAddress("");
    setPinCode("");
    setAadhaarOrRegNo("");
    setCollegeOrSchool("");
    setDepartment("");
    setYearOrBatch("");
    setQualification("");
    setCareerGoal("");
    setAgeGroup("adult_18_plus");
    setGuardianName("");
    setGuardianPhone("");
    setEmergencyContact("");
    setProgramFee("0");
    setDiscountOrScholarship("None");
    setAmountPaid("0");
    setTransactionRef("");
    setBatchStartDate("");
    setPhotoDataUrl("");
    setStudentSignatureDataUrl("");
    setGuardianSignatureDataUrl("");
    setDocumentDataUrl("");
    setDocumentName("");
    setDeclarationConsent(false);
    setTermsRefundConsent(false);
    setErrorMsg("");
  }

  async function handleSubmit() {
    setErrorMsg("");
    setCreatedRef("");
    setSubmitting(true);
    try {
      const res = await submitSspOnboarding({
        fullName,
        dob,
        gender,
        bloodGroup,
        phone,
        whatsapp,
        email,
        currentCity,
        permanentAddress,
        pinCode,
        aadhaarOrRegNo,
        collegeOrSchool,
        department,
        yearOrBatch,
        qualification,
        sspTrack,
        careerGoal,
        ageGroup,
        guardianName,
        guardianRelation,
        guardianPhone,
        emergencyContact,
        programFee,
        discountOrScholarship,
        amountPaid,
        paymentMode,
        transactionRef,
        counselorName,
        batchStartDate,
        photoDataUrl,
        studentSignatureDataUrl,
        guardianSignatureDataUrl,
        documentDataUrl,
        documentName,
        declarationConsent,
        termsRefundConsent,
      });
      onCreated(res.record);
      setCreatedRef(res.referenceId);
      resetForm();
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Check all required fields across Steps 1–5."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      scrollEnabled={scrollEnabled}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        mode === "list" ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.cobalt}
          />
        ) : undefined
      }
    >
      <View style={styles.segmentWrap}>
        <Pressable
          onPress={() => setMode("form")}
          style={[
            styles.segmentBtn,
            mode === "form" && styles.segmentBtnActive,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              mode === "form" && styles.segmentTextActive,
            ]}
          >
            SSP Onboard Form
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setMode("list")}
          style={[
            styles.segmentBtn,
            mode === "list" && styles.segmentBtnActive,
          ]}
        >
          <Text
            style={[
              styles.segmentText,
              mode === "list" && styles.segmentTextActive,
            ]}
          >
            Onboarded ({sspRecords.length})
          </Text>
        </Pressable>
      </View>

      {createdRef ? (
        <View style={styles.successBanner}>
          <Feather name="check-circle" size={18} color={colors.successText} />
          <View style={{ flex: 1 }}>
            <Text style={styles.successTitle}>
              SSP Onboarding Saved ({createdRef})
            </Text>
            <Text style={styles.successSub}>
              Student photo, signature, and details synced to Google Sheets &
              Drive.
            </Text>
          </View>
        </View>
      ) : null}

      {mode === "form" ? (
        <>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.stepStrip}
          >
            {STEP_LABELS.map((label, idx) => (
              <FilterChip
                key={label}
                label={label}
                active={step === idx}
                onPress={() => setStep(idx)}
              />
            ))}
          </ScrollView>

          <Card>
            {step === 0 ? (
              <>
                <Text style={styles.stepHeading}>
                  Personal, Identity & Address
                </Text>
                <Field
                  label="Student Full Name"
                  required
                  value={fullName}
                  onChangeText={setFullName}
                />
                <Field
                  label="Date of Birth (YYYY-MM-DD)"
                  required
                  value={dob}
                  onChangeText={setDob}
                  placeholder="2004-05-12"
                />

                <Text style={styles.subLabel}>GENDER</Text>
                <View style={styles.wrapChips}>
                  {SSP_GENDERS.map((g) => (
                    <FilterChip
                      key={g}
                      label={g}
                      active={gender === g}
                      onPress={() => setGender(g)}
                    />
                  ))}
                </View>

                <Text style={styles.subLabel}>BLOOD GROUP</Text>
                <View style={styles.wrapChips}>
                  {SSP_BLOOD_GROUPS.map((b) => (
                    <FilterChip
                      key={b}
                      label={b}
                      active={bloodGroup === b}
                      onPress={() => setBloodGroup(b)}
                    />
                  ))}
                </View>

                <Field
                  label="Aadhaar Last-4 / Reg No"
                  required
                  value={aadhaarOrRegNo}
                  onChangeText={setAadhaarOrRegNo}
                  placeholder="4821 or REG-104"
                />
                <Field
                  label="Phone"
                  required
                  keyboardType="phone-pad"
                  value={phone}
                  onChangeText={setPhone}
                />
                <Field
                  label="WhatsApp"
                  keyboardType="phone-pad"
                  value={whatsapp}
                  onChangeText={setWhatsapp}
                  placeholder="Optional if same as phone"
                />
                <Field
                  label="Email"
                  required
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={email}
                  onChangeText={setEmail}
                />
                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Field
                      label="Current City"
                      required
                      value={currentCity}
                      onChangeText={setCurrentCity}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Field
                      label="PIN Code"
                      required
                      keyboardType="numeric"
                      value={pinCode}
                      onChangeText={setPinCode}
                    />
                  </View>
                </View>
                <Field
                  label="Permanent Address"
                  required
                  multiline
                  value={permanentAddress}
                  onChangeText={setPermanentAddress}
                />
              </>
            ) : null}

            {step === 1 ? (
              <>
                <Text style={styles.stepHeading}>Academic & Pathway</Text>
                <Field
                  label="College / School"
                  required
                  value={collegeOrSchool}
                  onChangeText={setCollegeOrSchool}
                />
                <Field
                  label="Department / Stream"
                  required
                  value={department}
                  onChangeText={setDepartment}
                  placeholder="CSE, IT, BCA..."
                />
                <Field
                  label="Year / Batch"
                  required
                  value={yearOrBatch}
                  onChangeText={setYearOrBatch}
                  placeholder="Final Year 2026"
                />
                <Field
                  label="Qualification"
                  required
                  value={qualification}
                  onChangeText={setQualification}
                  placeholder="B.E / B.Sc / Higher Secondary"
                />
                <Text style={styles.subLabel}>SSP PATHWAY TRACK *</Text>
                <View style={styles.wrapChips}>
                  {SSP_PROGRAMS.map((p) => (
                    <FilterChip
                      key={p}
                      label={p}
                      active={sspTrack === p}
                      onPress={() => setSspTrack(p)}
                    />
                  ))}
                </View>
                <Field
                  label="Career Goal"
                  multiline
                  value={careerGoal}
                  onChangeText={setCareerGoal}
                />
              </>
            ) : null}

            {step === 2 ? (
              <>
                <Text style={styles.stepHeading}>
                  Guardian & Emergency Contact
                </Text>
                <Text style={styles.subLabel}>AGE GROUP *</Text>
                <View style={styles.wrapChips}>
                  <FilterChip
                    label="18+ Adult"
                    active={ageGroup === "adult_18_plus"}
                    onPress={() => setAgeGroup("adult_18_plus")}
                  />
                  <FilterChip
                    label="Under 18 (Minor)"
                    active={ageGroup === "under_18"}
                    onPress={() => setAgeGroup("under_18")}
                  />
                </View>
                <Field
                  label="Parent / Guardian Name"
                  required={ageGroup === "under_18"}
                  value={guardianName}
                  onChangeText={setGuardianName}
                />
                <Field
                  label="Guardian Relation"
                  value={guardianRelation}
                  onChangeText={setGuardianRelation}
                />
                <Field
                  label="Guardian Phone"
                  required={ageGroup === "under_18"}
                  keyboardType="phone-pad"
                  value={guardianPhone}
                  onChangeText={setGuardianPhone}
                />
                <Field
                  label="Emergency Contact (Name & Phone)"
                  required
                  value={emergencyContact}
                  onChangeText={setEmergencyContact}
                  placeholder="Suresh (Father) - 9876500000"
                />
              </>
            ) : null}

            {step === 3 ? (
              <>
                <Text style={styles.stepHeading}>
                  Enrollment, Fee & Batch Details
                </Text>
                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Field
                      label="Program Fee (INR)"
                      keyboardType="numeric"
                      value={programFee}
                      onChangeText={setProgramFee}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Field
                      label="Amount Paid (INR)"
                      keyboardType="numeric"
                      value={amountPaid}
                      onChangeText={setAmountPaid}
                    />
                  </View>
                </View>
                <Field
                  label="Discount / Scholarship"
                  value={discountOrScholarship}
                  onChangeText={setDiscountOrScholarship}
                />
                <Text style={styles.subLabel}>PAYMENT MODE</Text>
                <View style={styles.wrapChips}>
                  {SSP_PAYMENT_MODES.map((m) => (
                    <FilterChip
                      key={m}
                      label={m}
                      active={paymentMode === m}
                      onPress={() => setPaymentMode(m)}
                    />
                  ))}
                </View>
                <Field
                  label="Transaction / UTR Ref"
                  value={transactionRef}
                  onChangeText={setTransactionRef}
                />
                <Field
                  label="Counselor / Referral Name"
                  required
                  value={counselorName}
                  onChangeText={setCounselorName}
                />
                <Field
                  label="Batch Start Date (YYYY-MM-DD)"
                  value={batchStartDate}
                  onChangeText={setBatchStartDate}
                  placeholder="2026-12-15"
                />
              </>
            ) : null}

            {step === 4 ? (
              <>
                <Text style={styles.stepHeading}>
                  Photo, Digital Signature & Approvals
                </Text>
                <NativePhotoPicker
                  value={photoDataUrl}
                  onChange={setPhotoDataUrl}
                />

                <NativeSignaturePad
                  label="Student Digital Signature"
                  required
                  value={studentSignatureDataUrl}
                  onChange={setStudentSignatureDataUrl}
                  onDrawingStateChange={(drawing) =>
                    setScrollEnabled(!drawing)
                  }
                />

                {ageGroup === "under_18" ? (
                  <NativeSignaturePad
                    label="Guardian Digital Signature (Under-18)"
                    required
                    value={guardianSignatureDataUrl}
                    onChange={setGuardianSignatureDataUrl}
                    onDrawingStateChange={(drawing) =>
                      setScrollEnabled(!drawing)
                    }
                  />
                ) : null}

                <View style={{ marginBottom: 16 }}>
                  <Text style={styles.subLabel}>
                    ID CARD / RESUME (OPTIONAL)
                  </Text>
                  <Pressable onPress={pickDocument} style={styles.docBtn}>
                    <Feather name="upload" size={16} color={colors.cobalt} />
                    <Text style={styles.docBtnText} numberOfLines={1}>
                      {documentName || "Select PDF or Image (max 3 MB)"}
                    </Text>
                  </Pressable>
                </View>

                <View style={styles.consentCard}>
                  <View style={styles.consentRow}>
                    <Switch
                      value={declarationConsent}
                      onValueChange={setDeclarationConsent}
                      trackColor={{
                        false: colors.borderStrong,
                        true: colors.cobalt,
                      }}
                    />
                    <Text style={styles.consentText}>
                      Student Declaration: I confirm all details, photo, and
                      signature are accurate.
                    </Text>
                  </View>

                  <View style={styles.consentRow}>
                    <Switch
                      value={termsRefundConsent}
                      onValueChange={setTermsRefundConsent}
                      trackColor={{
                        false: colors.borderStrong,
                        true: colors.cobalt,
                      }}
                    />
                    <Text style={styles.consentText}>
                      Terms & Refund Policy: I acknowledge SSP attendance,
                      conduct, and fee policy.
                    </Text>
                  </View>
                </View>
              </>
            ) : null}

            {errorMsg ? <Text style={styles.errMsg}>{errorMsg}</Text> : null}

            <View style={styles.stepFooter}>
              <SecondaryButton
                title="Back"
                icon="chevron-left"
                onPress={() => setStep((s) => Math.max(0, s - 1))}
                style={{ opacity: step === 0 ? 0.4 : 1 }}
              />
              {step < 4 ? (
                <PrimaryButton
                  title="Next Step"
                  icon="chevron-right"
                  onPress={() => setStep((s) => Math.min(4, s + 1))}
                  style={{ flex: 1 }}
                />
              ) : (
                <PrimaryButton
                  title="Complete Onboarding"
                  icon="check"
                  loading={submitting}
                  onPress={handleSubmit}
                  style={{ flex: 1 }}
                />
              )}
            </View>
          </Card>
        </>
      ) : sspRecords.length === 0 ? (
        <EmptyState
          icon="users"
          title="No SSP records yet"
          description="Submitted SSP onboardings appear here with Drive links to student photos and signatures."
        />
      ) : (
        <View style={styles.list}>
          {sspRecords.map((rec) => (
            <Card key={rec.referenceId}>
              <View style={styles.recTop}>
                <View style={styles.recAvatar}>
                  {rec.photoUrl && rec.photoUrl.startsWith("data:image") ? (
                    <Image
                      source={{ uri: rec.photoUrl }}
                      style={styles.recImg}
                    />
                  ) : (
                    <Feather name="user" size={22} color={colors.cobalt} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.recHeaderRow}>
                    <Text style={styles.refCode}>{rec.referenceId}</Text>
                    <Text style={styles.dateText}>
                      {formatShortDate(rec.timestamp)}
                    </Text>
                  </View>
                  <Text style={styles.recName}>{rec.fullName}</Text>
                  <Text style={styles.recSub}>
                    {rec.sspTrack} · {rec.collegeOrSchool}
                  </Text>
                </View>
              </View>

              <View style={styles.recBadges}>
                <StatusBadge
                  label={`Paid ₹${rec.amountPaid || "0"} · ${rec.paymentMode}`}
                  tone="success"
                />
                <StatusBadge
                  label={`Counselor: ${rec.counselorName}`}
                  tone="info"
                />
              </View>

              <View style={styles.driveLinks}>
                {rec.photoUrl && rec.photoUrl.startsWith("http") ? (
                  <Pressable
                    onPress={() => Linking.openURL(rec.photoUrl)}
                    style={styles.driveBtn}
                  >
                    <Feather name="external-link" size={13} color={colors.navy} />
                    <Text style={styles.driveBtnText}>Photo (Drive)</Text>
                  </Pressable>
                ) : null}
                {rec.studentSignatureUrl &&
                rec.studentSignatureUrl.startsWith("http") ? (
                  <Pressable
                    onPress={() => Linking.openURL(rec.studentSignatureUrl)}
                    style={styles.driveBtn}
                  >
                    <Feather name="edit-3" size={13} color={colors.navy} />
                    <Text style={styles.driveBtnText}>Student Sign</Text>
                  </Pressable>
                ) : null}
                {rec.documentUrl && rec.documentUrl.startsWith("http") ? (
                  <Pressable
                    onPress={() => Linking.openURL(rec.documentUrl)}
                    style={styles.driveBtn}
                  >
                    <Feather name="file-text" size={13} color={colors.navy} />
                    <Text style={styles.driveBtnText}>Document</Text>
                  </Pressable>
                ) : null}
              </View>
            </Card>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: 36, gap: 12 },
  segmentWrap: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
  },
  segmentBtnActive: { backgroundColor: colors.navy },
  segmentText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  segmentTextActive: { color: "#FFFFFF" },
  successBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: colors.successBg,
    borderWidth: 1,
    borderColor: colors.successBorder,
    borderRadius: radius.md,
    padding: 12,
  },
  successTitle: { fontSize: 13.5, fontWeight: "700", color: colors.successText },
  successSub: { marginTop: 2, fontSize: 12, color: colors.successText },
  stepStrip: { gap: 6 },
  stepHeading: {
    fontSize: 16.5,
    fontWeight: "700",
    color: colors.navy,
    marginBottom: 14,
  },
  subLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.5,
    color: colors.textSecondary,
    marginBottom: 6,
  },
  wrapChips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 14 },
  twoCol: { flexDirection: "row", gap: 10 },
  docBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  docBtnText: { flex: 1, fontSize: 13, fontWeight: "600", color: colors.navy },
  consentCard: {
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
    gap: 12,
    marginBottom: 14,
  },
  consentRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  consentText: {
    flex: 1,
    fontSize: 12.5,
    color: colors.textPrimary,
    lineHeight: 18,
  },
  errMsg: {
    color: colors.dangerText,
    fontSize: 12.5,
    fontWeight: "600",
    marginBottom: 10,
  },
  stepFooter: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  list: { gap: 10 },
  recTop: { flexDirection: "row", gap: 12 },
  recAvatar: {
    width: 54,
    height: 54,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceSubtle,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  recImg: { width: "100%", height: "100%" },
  recHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  refCode: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.cobalt,
    fontVariant: ["tabular-nums"],
  },
  dateText: { fontSize: 11, color: colors.textMuted },
  recName: { marginTop: 2, fontSize: 15.5, fontWeight: "700", color: colors.navy },
  recSub: { marginTop: 2, fontSize: 12.5, color: colors.textSecondary },
  recBadges: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 10 },
  driveLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  driveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.surfaceSubtle,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  driveBtnText: { fontSize: 12, fontWeight: "600", color: colors.navy },
});
