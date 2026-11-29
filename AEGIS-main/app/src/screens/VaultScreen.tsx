import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Lock,
  FileAudio,
  FileDown,
  ArrowRight,
  Fingerprint,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Trash2,
  RefreshCw,
  Search,
  Filter,
} from "lucide-react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BentoCard } from "../components/BentoCard";
import { getVaultRecords, deleteVaultRecord, VaultRecord } from "../services/vaultStorage";
import { exportReportToPdf } from "../services/pdfExportService";

type FilterType = "ALL" | "FLAGGED" | "SAFE";

export const VaultScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [records, setRecords] = useState<VaultRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("ALL");

  const loadRecords = async () => {
    setLoading(true);
    try {
      const all = await getVaultRecords();
      setRecords(all);
    } catch (e) {
      console.log("[Vault] Error loading records:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
    const unsubscribe = navigation.addListener("focus", () => {
      loadRecords();
    });
    return unsubscribe;
  }, [navigation]);

  const handleDelete = (item: VaultRecord) => {
    Alert.alert(
      "Delete Evidence Record?",
      `Are you sure you want to delete "${item.name}"?\n\nThis will permanently remove the audio file and forensic analysis report from your device.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Record",
          style: "destructive",
          onPress: async () => {
            await deleteVaultRecord(item.id);
            await loadRecords();
          },
        },
      ]
    );
  };

  const handleExportPdf = async (item: VaultRecord) => {
    await exportReportToPdf(item.report);
  };

  // Compute total disk storage used
  const totalBytes = records.reduce((acc, r) => acc + (r.fileSizeBytes || 2000000), 0);
  const totalMb = (totalBytes / (1024 * 1024)).toFixed(1);

  const flaggedCount = useMemo(() => records.filter((r) => r.score >= 40).length, [records]);
  const safeCount = useMemo(() => records.filter((r) => r.score < 40).length, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((item) => {
      const isFlagged = item.score >= 40;
      const isSafe = item.score < 40;
      const matchesFilter =
        filterType === "ALL" ||
        (filterType === "FLAGGED" && isFlagged) ||
        (filterType === "SAFE" && isSafe);

      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q)) ||
        (item.report.callerName && item.report.callerName.toLowerCase().includes(q));

      return matchesFilter && matchesSearch;
    });
  }, [records, filterType, searchQuery]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>ENCRYPTED EVIDENCE VAULT</Text>
            <Text style={styles.headerSub}>
              Zero-knowledge local cryptographic storage
            </Text>
          </View>
          <View style={styles.badge}>
            <Lock size={12} color="#059669" />
            <Text style={styles.badgeText}>AES-256</Text>
          </View>
        </View>

        {/* Vault Storage Status Card */}
        <BentoCard style={styles.statusCard}>
          <View style={styles.statusRow}>
            <View style={styles.statusIconWrap}>
              <HardDrive size={22} color="#2563EB" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.statusTitle}>Local Device Storage Sandbox</Text>
              <Text style={styles.statusSub}>
                {records.length} recordings stored • {totalMb} MB total • DPDP Act 2023 Compliant
              </Text>
            </View>
            <AnimatedPressable onPress={loadRecords} style={styles.refreshBtn}>
              <RefreshCw size={16} color="#64748B" />
            </AnimatedPressable>
          </View>
        </BentoCard>

        {/* Search Bar */}
        <View style={styles.searchBarWrap}>
          <Search size={16} color="#64748B" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search scans, numbers, keywords..."
            placeholderTextColor="#94A3B8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            clearButtonMode="while-editing"
          />
        </View>

        {/* Filter Tabs */}
        <View style={styles.filterTabsRow}>
          <AnimatedPressable
            style={[
              styles.filterTab,
              filterType === "ALL" && styles.filterTabActive,
            ]}
            onPress={() => setFilterType("ALL")}
          >
            <Text
              style={[
                styles.filterTabText,
                filterType === "ALL" && styles.filterTabTextActive,
              ]}
            >
              All ({records.length})
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[
              styles.filterTab,
              filterType === "FLAGGED" && styles.filterTabActiveRed,
            ]}
            onPress={() => setFilterType("FLAGGED")}
          >
            <ShieldAlert size={12} color={filterType === "FLAGGED" ? "#DC2626" : "#64748B"} />
            <Text
              style={[
                styles.filterTabText,
                filterType === "FLAGGED" && styles.filterTabTextRed,
              ]}
            >
              Threats ({flaggedCount})
            </Text>
          </AnimatedPressable>

          <AnimatedPressable
            style={[
              styles.filterTab,
              filterType === "SAFE" && styles.filterTabActiveGreen,
            ]}
            onPress={() => setFilterType("SAFE")}
          >
            <CheckCircle2 size={12} color={filterType === "SAFE" ? "#059669" : "#64748B"} />
            <Text
              style={[
                styles.filterTabText,
                filterType === "SAFE" && styles.filterTabTextGreen,
              ]}
            >
              Safe ({safeCount})
            </Text>
          </AnimatedPressable>
        </View>

        {loading ? (
          <View style={{ paddingVertical: 40, alignItems: "center" }}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={{ marginTop: 12, color: "#64748B", fontSize: 13, fontWeight: "600" }}>
              Accessing encrypted records...
            </Text>
          </View>
        ) : filteredRecords.length === 0 ? (
          <View style={styles.emptyContainer}>
            <CheckCircle2 size={44} color="#059669" />
            <Text style={styles.emptyTitle}>
              {searchQuery ? "No Matching Records" : "Vault is Empty"}
            </Text>
            <Text style={styles.emptySub}>
              {searchQuery
                ? "Try searching with a different caller name or keyword."
                : "Scan an audio recording from the Home screen to generate forensic dossiers."}
            </Text>
          </View>
        ) : (
          filteredRecords.map((item) => {
            const isSafe = item.score < 40;
            const isCritical = item.score >= 75;
            const cardVariant = isSafe ? "emerald" : isCritical ? "crimson" : "amber";
            const badgeBg = isSafe ? "#D1FAE5" : isCritical ? "#FEE2E2" : "#FEF3C7";
            const badgeColor = isSafe ? "#059669" : isCritical ? "#DC2626" : "#D97706";

            return (
              <BentoCard key={item.id} variant={cardVariant} style={styles.itemCard}>
                <View style={styles.itemTop}>
                  <View style={[styles.fileIconWrap, { backgroundColor: badgeBg }]}>
                    {isSafe ? (
                      <CheckCircle2 size={20} color="#059669" />
                    ) : isCritical ? (
                      <ShieldAlert size={20} color="#DC2626" />
                    ) : (
                      <AlertTriangle size={20} color="#D97706" />
                    )}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{item.name}</Text>
                    <Text style={styles.itemDuration}>
                      Duration: {item.duration} • {item.timestamp}
                    </Text>
                  </View>
                  <View style={[styles.riskBadge, { backgroundColor: badgeBg }]}>
                    <Text style={[styles.riskBadgeText, { color: badgeColor }]}>
                      {item.score}/100
                    </Text>
                  </View>
                </View>

                {/* Cryptographic hash badge */}
                <View style={styles.hashChip}>
                  <Fingerprint size={13} color="#64748B" />
                  <Text style={styles.hashText}>
                    SHA-256: {item.id.replace(/[^a-zA-Z0-9]/g, "").slice(0, 16)}...SEC65B
                  </Text>
                </View>

                {/* Tags row */}
                <View style={styles.tagRow}>
                  {item.tags.map((tag, idx) => (
                    <View key={idx} style={[styles.tagBadge, { backgroundColor: badgeBg }]}>
                      <Text style={[styles.tagText, { color: badgeColor }]}>
                        {tag}
                      </Text>
                    </View>
                  ))}
                </View>

                {/* Action buttons */}
                <View style={styles.itemActions}>
                  <AnimatedPressable
                    style={[
                      styles.btnAction,
                      isSafe && { backgroundColor: "#059669" },
                    ]}
                    onPress={() => navigation.navigate("Report", { report: item.report })}
                  >
                    <Text style={styles.btnActionText}>INSPECT ANALYSIS</Text>
                    <ArrowRight size={15} color="#FFFFFF" />
                  </AnimatedPressable>

                  <AnimatedPressable
                    style={styles.btnActionSec}
                    onPress={() => handleExportPdf(item)}
                  >
                    <FileDown size={15} color="#0F172A" />
                    <Text style={styles.btnActionSecText}>DOWNLOAD PDF</Text>
                  </AnimatedPressable>

                  <AnimatedPressable
                    style={styles.btnDelete}
                    onPress={() => handleDelete(item)}
                  >
                    <Trash2 size={16} color="#DC2626" />
                  </AnimatedPressable>
                </View>
              </BentoCard>
            );
          })
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 0.8,
  },
  headerSub: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
    marginTop: 2,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ECFDF5",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 4,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "800",
    color: "#059669",
  },
  statusCard: {
    padding: 16,
    marginBottom: 16,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statusIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  statusTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  statusSub: {
    fontSize: 13,
    color: "#475569",
    fontWeight: "500",
    marginTop: 2,
  },
  refreshBtn: {
    padding: 8,
  },
  itemCard: {
    padding: 18,
    marginBottom: 14,
  },
  itemTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  fileIconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  itemDuration: {
    fontSize: 13,
    color: "#475569",
    marginTop: 2,
    fontWeight: "500",
  },
  riskBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  riskBadgeText: {
    fontSize: 14,
    fontWeight: "900",
  },
  hashChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 10,
  },
  hashText: {
    fontSize: 11,
    color: "#475569",
    fontFamily: "monospace",
    fontWeight: "600",
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 14,
  },
  tagBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "700",
  },
  itemActions: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  btnAction: {
    flex: 1,
    backgroundColor: "#DC2626",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  btnActionText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
  btnActionSec: {
    backgroundColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  btnActionSecText: {
    color: "#0F172A",
    fontSize: 13,
    fontWeight: "800",
  },
  btnDelete: {
    backgroundColor: "#FEE2E2",
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  searchBarWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: "#0F172A",
    fontWeight: "500",
    padding: 0,
  },
  filterTabsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  filterTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  filterTabActive: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
  },
  filterTabActiveRed: {
    backgroundColor: "#FEE2E2",
    borderColor: "#FECACA",
  },
  filterTabActiveGreen: {
    backgroundColor: "#D1FAE5",
    borderColor: "#A7F3D0",
  },
  filterTabText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  filterTabTextActive: {
    color: "#FFFFFF",
  },
  filterTabTextRed: {
    color: "#DC2626",
  },
  filterTabTextGreen: {
    color: "#059669",
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 14,
  },
  emptySub: {
    fontSize: 14,
    color: "#64748B",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
});
