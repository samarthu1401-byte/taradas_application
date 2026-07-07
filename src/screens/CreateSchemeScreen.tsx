import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { Check } from "lucide-react-native";
import CustomerSchemeService from "../services/customerSchemeService";
import React from "react";
interface GoldScheme {
  _id: string;
  scheme_name: string;
  scheme_type: string;
  description: string;
  key_features: string[];
  installment_amount: number;
  total_installments: number;
  duration_months: number;
}

export default function CreateSchemeScreen() {
  const router = useRouter();

  const { scheme } = useLocalSearchParams<{ scheme: string }>();

  const selectedScheme: GoldScheme = JSON.parse(scheme as string);

  const [amount, setAmount] = useState(
    selectedScheme.installment_amount.toString(),
  );
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const [goldType, setGoldType] = useState("22K");
  const investmentAmount = Number(amount) || 0;
  const tenure = selectedScheme.total_installments;

  const totalInvestment = investmentAmount * tenure;

  let estimatedBonus = Math.round(totalInvestment / 12);

  const maturityValue = totalInvestment + estimatedBonus;
  const handleEnroll = async () => {
    const investmentAmount = Number(amount);

    if (!amount || isNaN(investmentAmount) || investmentAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid installment amount.");
      return;
    }

    if (investmentAmount % 100 !== 0) {
      Alert.alert(
        "Invalid Amount",
        "Installment amount must be a multiple of ₹100.",
      );
      return;
    }

    try {
      setLoading(true);

      await CustomerSchemeService.enrollScheme(
        selectedScheme._id,
        goldType,
        investmentAmount,
      );
      setShowConfirm(false);

      Alert.alert("Success", "Scheme enrolled successfully!", [
        {
          text: "OK",
          onPress: () => router.replace("/(tabs)/wallet"),
        },
      ]);
    } catch (error) {
      console.error(error);

      Alert.alert(
        "Enrollment Failed",
        "Unable to enroll in the scheme. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={styles.container}>
      {/* 1. Integrated Header with Back Button */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={{ top: 20, bottom: 20, left: 20, right: 20 }}
        >
          <ArrowLeft color="#E5C185" size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Enroll Scheme</Text>
        <View style={{ width: 24 }} /> {/* Spacer for alignment */}
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* 2. Unified Scheme Card */}
        <View style={styles.infoCard}>
          <Text style={styles.label}>Scheme Name</Text>
          <Text style={styles.value}>{selectedScheme.scheme_name}</Text>

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Tenure</Text>
              <Text style={styles.value}>
                {selectedScheme.duration_months} Months
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Scheme Type</Text>

              <Text style={styles.value}>{selectedScheme.scheme_type}</Text>
            </View>
          </View>
        </View>
        <View style={styles.infoCard}>
          <Text style={styles.label}>Description</Text>

          <Text
            style={[
              styles.value,
              {
                marginBottom: 0,
                lineHeight: 24,
              },
            ]}
          >
            {selectedScheme.description}
          </Text>
        </View>

        {/* 3. Dark-Atmosphere Inputs */}
        <Text style={styles.sectionLabel}>Investment Amount (₹)</Text>
        <TextInput
          style={styles.input}
          placeholder="Min ₹1,000"
          placeholderTextColor="#4A4A4A"
          keyboardType="numeric"
          value={amount}
          onChangeText={setAmount}
        />

        <Text style={styles.sectionLabel}>Select Gold Type</Text>
        <View style={styles.goldTypeRow}>
          {["24K", "22K", "18K"].map((type) => (
            <TouchableOpacity
              key={type}
              style={[
                styles.goldBtn,
                goldType === type && styles.goldBtnActive,
              ]}
              onPress={() => setGoldType(type)}
            >
              <Text
                style={
                  goldType === type ? styles.goldTextActive : styles.goldText
                }
              >
                {type}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity
          style={[styles.ctaButton, loading && { opacity: 0.6 }]}
          disabled={loading}
          onPress={() => {
            if (!amount || isNaN(investmentAmount) || investmentAmount <= 0) {
              Alert.alert(
                "Invalid Amount",
                "Please enter a valid installment amount.",
              );
              return;
            }

            if (investmentAmount % 100 !== 0) {
              Alert.alert(
                "Invalid Amount",
                "Installment amount must be a multiple of ₹100.",
              );
              return;
            }

            setShowConfirm(true);
          }}
        >
          <Text style={styles.ctaText}>
            {loading ? "ENROLLING..." : "START SCHEME"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
      <Modal visible={showConfirm} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Confirm Enrollment</Text>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Scheme</Text>
              <Text style={styles.summaryValue}>
                {selectedScheme.scheme_name}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Gold Type</Text>
              <Text style={styles.summaryValue}>{goldType}</Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Monthly Installment</Text>

              <Text style={styles.summaryValue}>
                ₹{investmentAmount.toLocaleString("en-IN")}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tenure</Text>
              {selectedScheme.total_installments} Months
              <Text style={styles.summaryValue}>{"12 Months"}</Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Customer Pays</Text>
              <Text style={styles.summaryValue}>
                ₹{totalInvestment.toLocaleString("en-IN")}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Bonus Installment</Text>
              <Text style={styles.summaryValue}>
                ₹{estimatedBonus.toLocaleString("en-IN")}
              </Text>
            </View>

            <View style={styles.summaryRow}>
              <Text
                style={[
                  styles.summaryLabel,
                  { color: "#E5C185", fontWeight: "700" },
                ]}
              >
                Total Scheme Value
              </Text>

              <Text
                style={[
                  styles.summaryValue,
                  { color: "#E5C185", fontWeight: "700" },
                ]}
              >
                ₹{maturityValue.toLocaleString("en-IN")}
              </Text>
            </View>

            <Text
              style={{
                color: "#AAA",
                fontSize: 12,
                marginTop: 12,
                lineHeight: 18,
              }}
            >
              Gold quantity will be allocated based on the prevailing gold rate
              on the date each installment is successfully paid.
            </Text>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setAccepted(!accepted)}
            >
              <View
                style={[styles.checkbox, accepted && styles.checkboxChecked]}
              >
                {accepted && <Check size={14} color="#000" />}
              </View>

              <Text style={styles.checkboxText}>
                I agree to the Terms & Conditions and consent to enroll in this
                scheme.
              </Text>
            </TouchableOpacity>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowConfirm(false)}
              >
                <Text style={{ color: "#FFF" }}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={!accepted || loading}
                style={[
                  styles.confirmButton,
                  (!accepted || loading) && {
                    opacity: 0.4,
                  },
                ]}
                onPress={handleEnroll}
              >
                <Text
                  style={{
                    color: "#000",
                    fontWeight: "700",
                  }}
                >
                  Confirm
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F0F0F" }, // Deep dark background
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    paddingTop: 50,
    justifyContent: "space-between",
  },
  headerTitle: { color: "#E5C185", fontSize: 18, fontWeight: "600" },
  scrollContent: { padding: 20 },
  infoCard: {
    backgroundColor: "#1A1A1A",
    padding: 20,
    borderRadius: 16,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: "#333",
  },
  label: { color: "#888", fontSize: 12, marginBottom: 4 },
  value: { color: "#FFF", fontSize: 16, fontWeight: "500", marginBottom: 15 },
  row: { flexDirection: "row" },
  sectionLabel: {
    color: "#E5C185",
    fontSize: 14,
    marginBottom: 10,
    marginLeft: 5,
  },
  input: {
    backgroundColor: "#1A1A1A",
    padding: 20,
    borderRadius: 12,
    color: "#FFF",
    fontSize: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#333",
  },
  goldTypeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 40,
  },
  goldBtn: {
    flex: 1,
    padding: 15,
    marginHorizontal: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333",
    alignItems: "center",
  },
  goldBtnActive: { backgroundColor: "#E5C185", borderColor: "#E5C185" },
  goldText: { color: "#AAA" },
  goldTextActive: { color: "#000", fontWeight: "bold" },
  ctaButton: {
    backgroundColor: "#E5C185",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  ctaText: { color: "#000", fontWeight: "bold", fontSize: 16 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.7)",
    justifyContent: "center",
    padding: 24,
  },

  modalCard: {
    backgroundColor: "#1A1A1A",
    borderRadius: 18,
    padding: 24,
  },

  modalTitle: {
    color: "#E5C185",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 24,
  },

  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  summaryLabel: {
    color: "#AAA",
    fontSize: 14,
  },

  summaryValue: {
    color: "#FFF",
    fontWeight: "600",
  },

  divider: {
    height: 1,
    backgroundColor: "#333",
    marginVertical: 16,
  },

  checkboxRow: {
    flexDirection: "row",
    marginTop: 20,
    alignItems: "flex-start",
  },

  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#E5C185",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },

  checkboxChecked: {
    backgroundColor: "#E5C185",
  },

  checkboxText: {
    color: "#DDD",
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
  },

  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 30,
  },

  cancelButton: {
    flex: 1,
    backgroundColor: "#333",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginRight: 8,
  },

  confirmButton: {
    flex: 1,
    backgroundColor: "#E5C185",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginLeft: 8,
  },
});
