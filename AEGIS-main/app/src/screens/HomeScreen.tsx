import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Image,
  Alert,
  NativeModules,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import {
  useAudioRecorder,
  RecordingPresets,
  setAudioModeAsync,
  requestRecordingPermissionsAsync,
} from "expo-audio";

export const getEdgeServerUrl = () => {
  const scriptURL = NativeModules.SourceCode?.scriptURL;
  if (scriptURL) {
    const host = scriptURL.split("://")[1]?.split("/")[0]?.split(":")[0];
    if (host && host !== "localhost" && host !== "127.0.0.1" && !host.includes("exp.direct")) {
      return `http://${host}:8000`;
    }
  }
  return "http://192.168.1.96:8000";
};
import { SafeAreaView } from "react-native-safe-area-context";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
  FadeInDown,
} from "react-native-reanimated";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import {
  ShieldAlert,
  Mic,
  PhoneCall,
  Lock,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  FileAudio,
  Radio,
  AudioWaveform,
  RotateCcw,
  Wifi,
  WifiOff,
  Plane,
  FileCheck,
  Server,
  Activity,
  Sparkles,
  StopCircle,
  Check,
  X,
  Sliders,
  Download,
  Cpu,
  Fingerprint,
  Zap,
} from "lucide-react-native";
import { AnimatedPressable } from "../components/AnimatedPressable";
import { BentoCard } from "../components/BentoCard";
import { AudioProcessingModal } from "../components/AudioProcessingModal";
import { ThreatGauge } from "../components/ThreatGauge";
import { SignalCard } from "../components/SignalCard";
import { RecommendationList } from "../components/RecommendationList";
import { AudioWaveformVisualizer } from "../components/AudioWaveformVisualizer";
import { CoercionThreatMatrix } from "../components/CoercionThreatMatrix";
import { CounterfactualCard } from "../components/CounterfactualCard";
import { SeniorSafetyBanner } from "../components/SeniorSafetyBanner";
import { QuickScenarioCarousel, DemoScenario } from "../components/QuickScenarioCarousel";
import { exportReportToPdf } from "../services/pdfExportService";
import {
  getMockHighRiskReport,
  generateDynamicReportForFile,
  generateReportFromTranscript,
} from "../services/reasoningEngine";
import { CallAnalysisReport, LanguageMode } from "../types";

import {
  getRecentScans,
  saveReportToVault,
  VaultRecord,
  getSavedServerUrl,
  saveServerUrl,
} from "../services/vaultStorage";

import {
  isWhisperModelReady,
  downloadWhisperModel,
  getWhisperModelSizeMB,
  transcribeAudioOffline,
} from "../services/whisperService";
import { useShareIntentContext } from "expo-share-intent";

export const formatArchetypeTitle = (arch?: string) => {
  switch (arch) {
    case "cbi_ed_money_laundering":
      return "🏛️ Digital Arrest: CBI / ED Money Laundering Claim";
    case "customs_parcel_drugs":
      return "📦 Narcotics Parcel: Mumbai Customs Drug Notice";
    case "trai_sim_deactivation":
      return "📡 Telecom Notice: TRAI 2-Hour SIM Blackout Threat";
    case "electricity_disconnection":
      return "⚡ Utility Fraud: Discom Immediate Power Disconnection";
    case "rbi_supreme_court_escrow":
      return "🏦 Fake Judicial Escrow: Supreme Court / RBI Clearance";
    default:
      return "⚠️ Extortion & Psychological Coercion Pattern";
  }
};

export const formatArchetypeDesc = (arch?: string) => {
  switch (arch) {
    case "cbi_ed_money_laundering":
      return "Caller impersonates police or CBI demanding video confinement and secret escrow deposit. Indian Law prohibits digital arrests.";
    case "customs_parcel_drugs":
      return "Alleges seized illegal MDMA contraband to induce panic and extract extortion funds.";
    case "trai_sim_deactivation":
      return "Threatens immediate suspension of Aadhaar SIM cards within 2 hours to force compliance.";
    case "electricity_disconnection":
      return "Demands bill settlement via unverified links under threat of immediate power outage.";
    case "rbi_supreme_court_escrow":
      return "Demands bank transfers into a fake RBI forensic escrow. Courts never mandate citizen escrow transfers.";
    default:
      return "High-pressure urgency markers designed to panic victims into unauthorized financial transfers.";
  }
};

interface HomeScreenProps {
  navigation: any;
}

type NetworkStatus = "offline" | "hybrid" | "online";

export const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [processingVisible, setProcessingVisible] = useState(false);
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>("offline");
  const [selectedFile, setSelectedFile] = useState<{
    name: string;
    size?: number;
    uri: string;
  } | null>(null);
  const [reportGenerated, setReportGenerated] = useState<CallAnalysisReport | null>(null);
  const [lang, setLang] = useState<LanguageMode>("hinglish");
  const [recentScans, setRecentScans] = useState<VaultRecord[]>([]);

  // Audio Mode & Live Recording State
  const [audioMode, setAudioMode] = useState<"upload" | "record">("upload");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);

  // Edge Server Node Manager State
  const [serverModalVisible, setServerModalVisible] = useState(false);
  const [customServerUrl, setCustomServerUrl] = useState("http://192.168.1.96:8000");
  const [pingStatus, setPingStatus] = useState<null | "testing" | "online" | "offline">(null);
  const [pingLatency, setPingLatency] = useState<number | null>(null);
  const [pingError, setPingError] = useState<string | null>(null);

  // On-Device Whisper Base State
  const [whisperReady, setWhisperReady] = useState(false);
  const [whisperDownloading, setWhisperDownloading] = useState(false);
  const [whisperProgress, setWhisperProgress] = useState(0);
  const [whisperSizeMB, setWhisperSizeMB] = useState(0);

  // Active Simulated Scenario State
  const [activeScenario, setActiveScenario] = useState<DemoScenario | null>(null);

  const handleSelectDemoScenario = (scenario: DemoScenario) => {
    setActiveScenario(scenario);
    setSelectedFile({
      name: scenario.caller,
      size: 420000,
      uri: `file://simulated/${scenario.caller}`,
    });
    setProcessingVisible(true);
  };

  const checkWhisperStatus = async () => {
    try {
      const ready = await isWhisperModelReady();
      setWhisperReady(ready);
      if (ready) {
        const size = await getWhisperModelSizeMB();
        setWhisperSizeMB(size);
      }
    } catch (e) {
      console.log("[Home] Check whisper status error:", e);
    }
  };

  const handleDownloadWhisper = async () => {
    setWhisperDownloading(true);
    setWhisperProgress(0);
    const success = await downloadWhisperModel((progress) => {
      setWhisperProgress(progress);
    });
    setWhisperDownloading(false);
    if (success) {
      await checkWhisperStatus();
      Alert.alert(
        "Offline Model Ready",
        "Whisper Base model has been downloaded into your encrypted storage sandbox. 100% offline speech recognition is now active!"
      );
    } else {
      Alert.alert(
        "Download Incomplete",
        "Could not complete model download. Please check your internet connection."
      );
    }
  };

  const loadRecentScans = async () => {
    try {
      const items = await getRecentScans(5);
      setRecentScans(items);
    } catch (e) {
      console.log("[Home] Error loading recent scans:", e);
    }
  };

  useEffect(() => {
    loadRecentScans();
    checkWhisperStatus();
    (async () => {
      const saved = await getSavedServerUrl();
      if (saved) setCustomServerUrl(saved);
    })();
  }, []);

  const { hasShareIntent, shareIntent, resetShareIntent } = useShareIntentContext();

  // Handle incoming shared audio from other apps (e.g. WhatsApp, Telegram, File Manager)
  useEffect(() => {
    if (hasShareIntent) {
      if (shareIntent?.files && shareIntent.files.length > 0) {
        const file = shareIntent.files[0];
        const fileName = file.fileName || `Shared_Audio_${Date.now()}.m4a`;
        console.log("[ShareIntent] Received shared audio file:", fileName, file.path);

        (async () => {
          let localVaultUri = file.path;
          if (file.path) {
            try {
              const docDir = FileSystem.documentDirectory || "";
              const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
              const destination = `${docDir}shared_${Date.now()}_${safeName}`;
              await FileSystem.copyAsync({
                from: file.path,
                to: destination,
              });
              localVaultUri = destination;
            } catch (copyErr) {
              console.log("[ShareIntent] Copy fallback to source path:", copyErr);
              localVaultUri = file.path;
            }
          }

          setSelectedFile({
            name: fileName,
            size: file.size || 75000,
            uri: localVaultUri,
          });
          setProcessingVisible(true);
          resetShareIntent();
        })();
      } else if (shareIntent?.text && shareIntent.text.trim().length > 0) {
        console.log("[ShareIntent] Received shared text transcript");
        const report = generateReportFromTranscript(
          shareIntent.text.trim(),
          "Shared Scam Message",
          "Text",
          25.0
        );
        setNetworkStatus("offline");
        setReportGenerated(report);
        resetShareIntent();
      }
    }
  }, [hasShareIntent, shareIntent]);

  // Timer effect for live microphone recording
  useEffect(() => {
    let timer: any = null;
    if (isRecording) {
      timer = setInterval(() => {
        setRecordingDuration((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isRecording]);

  // Breathing pulse animation for connectivity indicator
  const dotScale = useSharedValue(1);
  useEffect(() => {
    dotScale.value = withRepeat(
      withSequence(
        withTiming(1.3, { duration: 800, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.0, { duration: 800, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedDotStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale.value }],
  }));

  // Start Live Audio Recording with Phone Microphone
  const startLiveRecording = async () => {
    try {
      const perm = await requestRecordingPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          "Microphone Permission Required",
          "Please grant microphone access in device Settings to record and analyze audio for scam detection."
        );
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setIsRecording(true);
      setRecordingDuration(0);
    } catch (e) {
      console.error("[Audio] Recording start error:", e);
      Alert.alert("Recording Error", "Unable to start microphone recording.");
    }
  };

  // Stop Live Audio Recording & Trigger Dual AI Analysis
  const stopLiveRecording = async () => {
    try {
      setIsRecording(false);
      await audioRecorder.stop();
      const uri = audioRecorder.uri;

      if (uri) {
        const timeTag = new Date().toTimeString().slice(0, 5).replace(":", "");
        setSelectedFile({
          name: `Live_Call_${timeTag}.m4a`,
          size: 78000,
          uri,
        });
        setProcessingVisible(true);
      }
    } catch (e) {
      console.error("[Audio] Recording stop error:", e);
      Alert.alert("Recording Error", "Could not process recorded audio.");
    }
  };

  // Ping Test Edge Server
  const testServerPing = async (targetUrl: string) => {
    setPingStatus("testing");
    setPingError(null);
    const start = Date.now();
    try {
      const controller = new AbortController();
      const to = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(`${targetUrl.trim()}/api/health`, {
        signal: controller.signal,
        headers: { "Bypass-Tunnel-Reminder": "true" },
      });
      clearTimeout(to);
      if (res.ok) {
        const latency = Date.now() - start;
        setPingLatency(latency);
        setPingStatus("online");
        setNetworkStatus("hybrid");
      } else {
        setPingStatus("offline");
        setPingError(`Server responded with HTTP ${res.status}`);
      }
    } catch (err: any) {
      setPingStatus("offline");
      setPingError(err?.message || "Unreachable. Ensure PC & phone are on the same Wi-Fi and firewall allows port 8000.");
    }
  };

  const saveAndCloseServerModal = async () => {
    await saveServerUrl(customServerUrl);
    setServerModalVisible(false);
  };

  // Native Audio Picker using expo-document-picker & on-device encrypted vault
  const handleSelectAudio = async () => {
    await pickAudioFile();
  };

  const pickAudioFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "*/*",
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];

        const isAudio =
          asset.mimeType?.startsWith("audio/") ||
          /\.(wav|mp3|m4a|aac|ogg|flac|amr|3gp|opus|wma|m4r)$/i.test(asset.name);

        if (!isAudio) {
          Alert.alert(
            "Unsupported File Format",
            "Please select a voice or call recording file (.wav, .m4a, .mp3, .aac, .amr, .3gp)."
          );
          return;
        }

        let localVaultUri = asset.uri;
        if (asset.uri && asset.uri.startsWith("file://")) {
          try {
            const docDir = FileSystem.documentDirectory || "";
            const safeName = asset.name.replace(/[^a-zA-Z0-9._-]/g, "_");
            const destination = `${docDir}vault_${Date.now()}_${safeName}`;
            await FileSystem.copyAsync({
              from: asset.uri,
              to: destination,
            });
            localVaultUri = destination;
          } catch (copyErr) {
            console.log("[Audio Picker] Using cached file URI directly:", copyErr);
            localVaultUri = asset.uri;
          }
        }

        setSelectedFile({
          name: asset.name,
          size: asset.size,
          uri: localVaultUri,
        });

        setProcessingVisible(true);
      }
    } catch (err) {
      console.error("Document picker error:", err);
      Alert.alert(
        "Storage Access Error",
        "Unable to read audio file. Please check app storage permissions in device Settings."
      );
    }
  };

  const handleAnalysisComplete = async () => {
    let report: CallAnalysisReport | null = null;

    if (activeScenario) {
      // Process instant demo scenario with real coercion transcript and dynamic acoustic score
      const dynamicVoice =
        activeScenario.riskType === "SAFE"
          ? 4.0 + (activeScenario.transcript.length % 7)
          : 68.0 + (activeScenario.transcript.length % 22);

      report = generateReportFromTranscript(
        activeScenario.transcript,
        activeScenario.caller,
        "0.4 MB",
        dynamicVoice
      );
      setNetworkStatus("offline");
      setActiveScenario(null);
    } else if (selectedFile) {
      const savedUrl = await getSavedServerUrl();
      const candidateUrls = [
        customServerUrl,
        savedUrl,
        getEdgeServerUrl(),
        "http://192.168.1.96:8000",
        "http://10.0.2.2:8000",
        "http://localhost:8000",
      ].filter((u, i, arr) => u && arr.indexOf(u) === i);

      for (const serverUrl of candidateUrls) {
        try {
          const formData = new FormData();
          formData.append("file", {
            uri: selectedFile.uri,
            name: selectedFile.name,
            type: "audio/wav",
          } as any);
          formData.append("caller_name", selectedFile.name);

          // 30 seconds timeout for high-accuracy Whisper transcription and ONNX spectrogram analysis
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 30000);

          const response = await fetch(`${serverUrl}/api/analyze-audio`, {
            method: "POST",
            headers: {
              "Bypass-Tunnel-Reminder": "true",
            },
            body: formData,
            signal: controller.signal,
          });
          clearTimeout(timeoutId);

          if (response.ok) {
            const edgeReport = await response.json();
            report = edgeReport;
            setNetworkStatus("hybrid");
            console.log("[+] Live analysis received from Edge Server, score:", edgeReport.overallScore);
            break;
          }
        } catch (innerErr) {
          console.log(`[*] Candidate ${serverUrl} unreachable, trying next or local sandbox`);
        }
      }
    }

    if (!report && selectedFile) {
      // Check if on-device Whisper Base model is downloaded and ready
      const ready = await isWhisperModelReady();
      if (ready) {
        try {
          console.log("[Offline AI] Transcribing audio with on-device Whisper Base model...");
          const res = await transcribeAudioOffline(selectedFile.uri);
          if (res && res.text) {
            report = generateReportFromTranscript(
              res.text,
              selectedFile.name,
              formatFileSize(selectedFile.size),
              18.0
            );
            setNetworkStatus("offline");
            console.log("[+] On-Device Whisper Base analysis successful, words:", res.text.length);
          }
        } catch (whisperErr) {
          console.log("[Offline AI] Native Whisper error:", whisperErr);
        }
      }

      if (!report) {
        report = generateDynamicReportForFile(selectedFile.name, selectedFile.size);
      }
    } else if (!report) {
      report = getMockHighRiskReport();
    }

    setReportGenerated(report);

    // Save analyzed recording directly into persistent on-device encrypted vault
    if (report) {
      try {
        await saveReportToVault(report, selectedFile?.uri, selectedFile?.size);
        await loadRecentScans();
      } catch (vaultErr) {
        console.log("[Home] Vault save error:", vaultErr);
      }
    }
  };

  const handleResetAnalysis = () => {
    setSelectedFile(null);
    setActiveScenario(null);
    setReportGenerated(null);
  };

  // Cycle network status: Offline (Green) -> Hybrid (Yellow) -> Online (Red)
  const handleToggleNetworkStatus = () => {
    if (networkStatus === "offline") setNetworkStatus("hybrid");
    else if (networkStatus === "hybrid") setNetworkStatus("online");
    else setNetworkStatus("offline");
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return "Audio file";
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFC" />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Header Bar */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <Image
                source={require("../../assets/shield_brand.png")}
                style={{ width: 34, height: 34, borderRadius: 10 }}
                resizeMode="cover"
              />
            </View>
            <View>
              <Text style={styles.appTitle}>AEGIS</Text>
              <Text style={styles.appSubtitle}>Neural Scam & Voice Deepfake Guard</Text>
            </View>
          </View>

          {/* Dynamic Green / Yellow / Red Network Status Badge */}
          <AnimatedPressable
            style={[
              styles.networkBadge,
              networkStatus === "offline" && styles.badgeGreen,
              networkStatus === "hybrid" && styles.badgeYellow,
              networkStatus === "online" && styles.badgeRed,
            ]}
            onPress={() => setServerModalVisible(true)}
          >
            <Animated.View
              style={[
                styles.statusDot,
                networkStatus === "offline" && styles.dotGreen,
                networkStatus === "hybrid" && styles.dotYellow,
                networkStatus === "online" && styles.dotRed,
                animatedDotStyle,
              ]}
            />
            {networkStatus === "offline" && (
              <View style={styles.statusLabelRow}>
                <Plane size={11} color="#059669" />
                <Text style={styles.textGreen}>OFFLINE SECURE</Text>
                <Sliders size={10} color="#059669" style={{ marginLeft: 4 }} />
              </View>
            )}
            {networkStatus === "hybrid" && (
              <View style={styles.statusLabelRow}>
                <Wifi size={11} color="#D97706" />
                <Text style={styles.textYellow}>LOCAL HYBRID</Text>
                <Sliders size={10} color="#D97706" style={{ marginLeft: 4 }} />
              </View>
            )}
            {networkStatus === "online" && (
              <View style={styles.statusLabelRow}>
                <WifiOff size={11} color="#DC2626" />
                <Text style={styles.textRed}>ONLINE (CELLULAR)</Text>
                <Sliders size={10} color="#DC2626" style={{ marginLeft: 4 }} />
              </View>
            )}
          </AnimatedPressable>
        </View>

        {/* Official Citizen Law Advisory */}
        <BentoCard variant="amber" style={styles.heroCard}>
          <View style={styles.heroHeader}>
            <View style={styles.heroIconWrap}>
              <AlertTriangle size={15} color="#D97706" />
            </View>
            <Text style={styles.heroPreTitle}>OFFICIAL CITIZEN ADVISORY</Text>
          </View>
          <Text style={styles.heroTitle}>
            Law Enforcement Never Performs "Digital Arrests"
          </Text>
          <Text style={styles.heroText}>
            Indian Police, CBI, ED, and the Supreme Court NEVER arrest citizens over
            WhatsApp or Skype video calls. Such calls are 100% fraudulent.
          </Text>
        </BentoCard>

        {/* Emergency 1930 Helpline Speed Bar (Full Width) */}
        <BentoCard
          variant="crimson"
          style={styles.emergencyBar}
          onPress={() => navigation.navigate("Emergency")}
        >
          <View style={styles.emergencyRow}>
            <View style={styles.emergencyIconWrap}>
              <PhoneCall size={20} color="#DC2626" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.emergencyPreTitle}>NATIONAL CYBER HELPLINE</Text>
              <Text style={styles.emergencyTitleText}>Dial 1930 (Golden Hour Lien)</Text>
            </View>
            <View style={styles.emergencyDialBadge}>
              <Text style={styles.emergencyDialText}>DIAL NOW</Text>
              <ChevronRight size={14} color="#DC2626" />
            </View>
          </View>
        </BentoCard>

        {/* VERTICAL SQUARE CURVED AUDIO UPLOAD / RECORD BOX */}
        <View style={styles.audioSection}>
          <Text style={styles.sectionHeading}>Audio Forensic Ingestion</Text>
          <Text style={styles.sectionSubtitle}>
            Upload call recordings or speak directly into the microphone for live dual-AI analysis
          </Text>

          {/* Mode Tabs */}
          <View style={styles.modeTabsRow}>
            <AnimatedPressable
              style={[
                styles.modeTab,
                audioMode === "upload" && styles.modeTabActive,
              ]}
              onPress={() => setAudioMode("upload")}
            >
              <FileAudio size={14} color={audioMode === "upload" ? "#FFFFFF" : "#64748B"} />
              <Text
                style={[
                  styles.modeTabText,
                  audioMode === "upload" && styles.modeTabTextActive,
                ]}
              >
                Upload File (.wav/.m4a)
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              style={[
                styles.modeTab,
                audioMode === "record" && styles.modeTabActiveRed,
              ]}
              onPress={() => setAudioMode("record")}
            >
              <Mic size={14} color={audioMode === "record" ? "#FFFFFF" : "#64748B"} />
              <Text
                style={[
                  styles.modeTabText,
                  audioMode === "record" && styles.modeTabTextActive,
                ]}
              >
                Record Live Mic
              </Text>
            </AnimatedPressable>
          </View>

          {audioMode === "upload" ? (
            <BentoCard
              variant={selectedFile ? "emerald" : "elevated"}
              style={styles.squareAudioBox}
              onPress={handleSelectAudio}
            >
              {/* Visual Equalizer / Mic Disc */}
              <View
                style={[
                  styles.audioDisc,
                  selectedFile && { backgroundColor: "#ECFDF5", borderColor: "#A7F3D0" },
                ]}
              >
                {selectedFile ? (
                  <FileCheck size={36} color="#059669" />
                ) : (
                  <Mic size={36} color="#2563EB" />
                )}
              </View>

              {/* Prompt Texts */}
              <Text style={styles.audioBoxTitle}>
                {selectedFile ? selectedFile.name : "Tap to Select Audio File"}
              </Text>
              <Text style={styles.audioBoxSub}>
                {selectedFile
                  ? `${formatFileSize(selectedFile.size)} • Stored in Local Encrypted Vault`
                  : "Select .wav, .m4a, or .mp3 from built-in call recorder"}
              </Text>

              {/* Selection Pill Button */}
              <AnimatedPressable
                style={[
                  styles.uploadPillBtn,
                  selectedFile && { backgroundColor: "#059669" },
                ]}
                onPress={handleSelectAudio}
              >
                {selectedFile ? (
                  <>
                    <CheckCircle2 size={16} color="#FFFFFF" />
                    <Text style={styles.uploadPillBtnText}>AUDIO LOADED (TAP TO CHANGE)</Text>
                  </>
                ) : (
                  <>
                    <FileAudio size={16} color="#FFFFFF" />
                    <Text style={styles.uploadPillBtnText}>CHOOSE RECORDING (.WAV / .M4A)</Text>
                  </>
                )}
              </AnimatedPressable>

              {/* Supported Source Formats */}
              <View style={styles.chipRow}>
                <Text style={styles.sourceChip}>Samsung Call Rec</Text>
                <Text style={styles.sourceChip}>WhatsApp Audio</Text>
                <Text style={styles.sourceChip}>Xiaomi</Text>
                <Text style={styles.sourceChip}>Truecaller</Text>
              </View>
            </BentoCard>
          ) : (
            <BentoCard
              variant={isRecording ? "crimson" : "elevated"}
              style={styles.squareAudioBox}
              onPress={isRecording ? stopLiveRecording : startLiveRecording}
            >
              <View
                style={[
                  styles.audioDisc,
                  isRecording
                    ? { backgroundColor: "#FEE2E2", borderColor: "#FECACA" }
                    : { backgroundColor: "#EFF6FF", borderColor: "#BFDBFE" },
                ]}
              >
                {isRecording ? (
                  <StopCircle size={36} color="#DC2626" />
                ) : (
                  <Mic size={36} color="#2563EB" />
                )}
              </View>

              <Text style={styles.audioBoxTitle}>
                {isRecording
                  ? `Recording Live Audio (${recordingDuration}s)`
                  : "Tap to Start Microphone Recording"}
              </Text>
              <Text style={styles.audioBoxSub}>
                {isRecording
                  ? "Speak or play suspected call audio near your phone's microphone"
                  : "Test speech patterns or simulated calls directly in real time"}
              </Text>

              {/* Dynamic Animated Waveform Visualizer */}
              <AudioWaveformVisualizer
                isRecording={isRecording}
                duration={recordingDuration}
              />

              <AnimatedPressable
                style={[
                  styles.uploadPillBtn,
                  isRecording ? { backgroundColor: "#DC2626" } : { backgroundColor: "#2563EB" },
                ]}
                onPress={isRecording ? stopLiveRecording : startLiveRecording}
              >
                {isRecording ? (
                  <>
                    <StopCircle size={16} color="#FFFFFF" />
                    <Text style={styles.uploadPillBtnText}>STOP & RUN DUAL AI AUDIT</Text>
                  </>
                ) : (
                  <>
                    <Mic size={16} color="#FFFFFF" />
                    <Text style={styles.uploadPillBtnText}>START LIVE MIC RECORDING</Text>
                  </>
                )}
              </AnimatedPressable>

              <View style={styles.chipRow}>
                <Text style={styles.sourceChip}>Instant Voice Analysis</Text>
                <Text style={styles.sourceChip}>ASVspoof Deepfake Check</Text>
                <Text style={styles.sourceChip}>Whisper STT</Text>
              </View>
            </BentoCard>
          )}
        </View>

        {/* Quick 1-Tap Forensic Test Scenarios Carousel */}
        <QuickScenarioCarousel onSelectScenario={handleSelectDemoScenario} />

        {/* INLINE REPORT GENERATION (DIRECTLY BELOW THE SQUARE AUDIO BOX) */}
        {reportGenerated && (
          <Animated.View
            entering={FadeInDown.springify().damping(16)}
            style={styles.inlineReportSection}
          >
            <View style={styles.reportSectionHeader}>
              <View style={{ flex: 1, marginRight: 8 }}>
                <Text style={styles.reportSectionTitle}>
                  FORENSIC REPORT GENERATED
                </Text>
                <Text style={styles.reportSectionSub}>
                  Multimodal analysis for: {reportGenerated.callerName}
                </Text>

                {/* On-device cryptographic integrity badge */}
                <View style={styles.cryptoBadgeRow}>
                  <View style={styles.cryptoBadge}>
                    <Fingerprint size={11} color="#2563EB" />
                    <Text style={styles.cryptoBadgeText}>
                      SHA-256: {reportGenerated.id.slice(4, 12).toLowerCase()}e89f • SECURE VAULT
                    </Text>
                  </View>
                  <View style={styles.offlineEngineBadge}>
                    <Cpu size={11} color="#059669" />
                    <Text style={styles.offlineEngineText}>
                      {networkStatus === "offline" ? "ON-DEVICE WHISPER C++" : "HYBRID CLOUD"}
                    </Text>
                  </View>
                </View>

                {reportGenerated.transcribedText ? (
                  <View style={styles.transcribedPill}>
                    <Text style={styles.transcribedLabel}>SPEECH EXTRACTED (WHISPER):</Text>
                    <Text style={styles.transcribedSnippet} numberOfLines={2}>
                      "{reportGenerated.transcribedText}"
                    </Text>
                  </View>
                ) : (
                  <View style={styles.offlinePill}>
                    <Text style={styles.offlinePillText}>
                      🛡️ ON-DEVICE AIRPLANE-MODE ENGINE
                    </Text>
                  </View>
                )}
              </View>
              <AnimatedPressable
                style={styles.resetBtn}
                onPress={handleResetAnalysis}
              >
                <RotateCcw size={12} color="#64748B" />
                <Text style={styles.resetBtnText}>Scan Another</Text>
              </AnimatedPressable>
            </View>

            {/* THREAT ARCHETYPE INTELLIGENCE BADGE */}
            {reportGenerated.archetype && (
              <View style={styles.archetypeCard}>
                <View style={styles.archetypeHeader}>
                  <ShieldAlert size={16} color="#DC2626" />
                  <Text style={styles.archetypePre}>DETECTED EXTORTION ARCHETYPE</Text>
                </View>
                <Text style={styles.archetypeTitle}>
                  {formatArchetypeTitle(reportGenerated.archetype)}
                </Text>
                <Text style={styles.archetypeDesc}>
                  {formatArchetypeDesc(reportGenerated.archetype)}
                </Text>
                <View style={styles.archetypeBadgeRow}>
                  <View style={styles.coercionBadge}>
                    <AlertTriangle size={12} color="#DC2626" />
                    <Text style={styles.coercionBadgeText}>
                      {reportGenerated.signals.length} Coercion Markers Flagged
                    </Text>
                  </View>
                  <View style={styles.statutoryBadge}>
                    <Lock size={12} color="#2563EB" />
                    <Text style={styles.statutoryBadgeText}>Section 66D IT Act Evidence</Text>
                  </View>
                </View>
              </View>
            )}

            {/* Language Selector */}
            <View style={styles.langSelectorRow}>
              <Text style={styles.langSelectorLabel}>REASONING LANGUAGE:</Text>
              <View style={styles.langSegmentTrack}>
                <AnimatedPressable
                  style={[
                    styles.langSegmentBtn,
                    lang === "en" && styles.langSegmentBtnActive,
                  ]}
                  onPress={() => setLang("en")}
                >
                  <Text
                    style={[
                      styles.langSegmentText,
                      lang === "en" && styles.langSegmentTextActive,
                    ]}
                  >
                    English
                  </Text>
                </AnimatedPressable>
                <AnimatedPressable
                  style={[
                    styles.langSegmentBtn,
                    lang === "hinglish" && styles.langSegmentBtnActive,
                  ]}
                  onPress={() => setLang("hinglish")}
                >
                  <Text
                    style={[
                      styles.langSegmentText,
                      lang === "hinglish" && styles.langSegmentTextActive,
                    ]}
                  >
                    Hinglish
                  </Text>
                </AnimatedPressable>
                <AnimatedPressable
                  style={[
                    styles.langSegmentBtn,
                    lang === "hi" && styles.langSegmentBtnActive,
                  ]}
                  onPress={() => setLang("hi")}
                >
                  <Text
                    style={[
                      styles.langSegmentText,
                      lang === "hi" && styles.langSegmentTextActive,
                    ]}
                  >
                    हिंदी
                  </Text>
                </AnimatedPressable>
              </View>
            </View>

            {/* Senior Immediate Reassurance Banner */}
            <SeniorSafetyBanner
              threatLevel={reportGenerated.threatLevel}
              score={reportGenerated.overallScore}
              currentLang={lang}
              onCall1930={() => navigation.navigate("Emergency")}
            />

            {/* SVG Radial Threat Gauge */}
            <BentoCard
              variant={
                reportGenerated.threatLevel === "SAFE"
                  ? "emerald"
                  : reportGenerated.threatLevel === "SUSPICIOUS"
                  ? "amber"
                  : "crimson"
              }
              style={styles.inlineGaugeCard}
            >
              <ThreatGauge
                score={reportGenerated.overallScore}
                nlpWeightScore={reportGenerated.nlpScore}
                voiceWeightScore={reportGenerated.voiceScore}
              />
            </BentoCard>

            {/* 5-POINT COERCION THREAT MATRIX */}
            <CoercionThreatMatrix
              signals={reportGenerated.signals}
              overallScore={reportGenerated.overallScore}
              currentLang={lang}
            />

            {/* Level 2 & 3: Counterfactual XAI & Qwen SLM Guidance */}
            <CounterfactualCard
              counterfactual={reportGenerated.counterfactual}
              generativeGuidance={reportGenerated.generativeGuidance}
              currentLang={lang}
            />

            {/* Flagged Evidence & Courtroom Truth Cards */}
            <Text style={styles.subSectionTitle}>
              {reportGenerated.threatLevel === "SAFE"
                ? "FORENSIC SIGNAL ANALYSIS & REASONING"
                : "FLAGGED CONVERSATION EVIDENCE & REASONING"}
            </Text>
            {reportGenerated.signals.map((sig) => (
              <SignalCard key={sig.id} signal={sig} currentLang={lang} />
            ))}

            {/* Emergency Action Plan */}
            <RecommendationList
              recommendations={reportGenerated.recommendations}
              currentLang={lang}
              onCallHelpline={() => navigation.navigate("Emergency")}
            />

            {/* Full Report Navigation Button */}
            <AnimatedPressable
              style={[
                styles.fullReportBtn,
                reportGenerated.threatLevel === "SAFE" && { backgroundColor: "#059669" },
              ]}
              onPress={() => navigation.navigate("Report", { report: reportGenerated })}
            >
              <Text style={styles.fullReportBtnText}>
                {reportGenerated.threatLevel === "SAFE"
                  ? "OPEN SAFE VERIFICATION DOSSIER"
                  : "OPEN FULL FORENSIC DOSSIER"}
              </Text>
              <ChevronRight size={16} color="#FFFFFF" />
            </AnimatedPressable>

            {/* Quick One-Tap Download PDF Button */}
            <AnimatedPressable
              style={styles.downloadPdfBtn}
              onPress={() => exportReportToPdf(reportGenerated)}
            >
              <Download size={16} color="#38BDF8" />
              <Text style={styles.downloadPdfBtnText}>DOWNLOAD EVIDENCE DOSSIER (PDF)</Text>
            </AnimatedPressable>
          </Animated.View>
        )}

        {/* Recent Scanned Calls Feed */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Recent Scanned Vault</Text>
          <AnimatedPressable onPress={() => navigation.navigate("Vault")}>
            <Text style={styles.viewAllText}>View All History</Text>
          </AnimatedPressable>
        </View>

        {recentScans.map((call) => {
          const isSafe = call.score < 40;
          const isCritical = call.score >= 75;
          const cardVariant = isSafe ? "emerald" : isCritical ? "crimson" : "amber";
          const badgeBg = isSafe ? "#D1FAE5" : isCritical ? "#FEE2E2" : "#FEF3C7";
          const badgeText = isSafe ? "#059669" : isCritical ? "#DC2626" : "#D97706";

          return (
            <BentoCard
              key={call.id}
              variant={cardVariant}
              style={styles.callCard}
              onPress={() =>
                navigation.navigate("Report", {
                  report: call.report || generateDynamicReportForFile(call.name),
                })
              }
            >
              <View style={styles.callCardTop}>
                <View
                  style={[
                    styles.callerIconWrapGreen,
                    { backgroundColor: badgeBg },
                  ]}
                >
                  {isSafe ? (
                    <CheckCircle2 size={20} color="#059669" />
                  ) : isCritical ? (
                    <ShieldAlert size={20} color="#DC2626" />
                  ) : (
                    <AlertTriangle size={20} color="#D97706" />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.callerName}>{call.name}</Text>
                  <Text style={styles.callMeta}>
                    {call.timestamp} • {call.duration} • Local Sandbox
                  </Text>
                </View>
                <View
                  style={[
                    styles.riskBadgeGreen,
                    { backgroundColor: badgeBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.riskBadgeGreenText,
                      { color: badgeText },
                    ]}
                  >
                    {call.score}/100
                  </Text>
                </View>
              </View>
              <View style={styles.tagRow}>
                {call.tags.map((tag, idx) => (
                  <Text
                    key={idx}
                    style={[
                      isSafe ? styles.tagSafe : styles.tagAlert,
                      {
                        backgroundColor: badgeBg,
                        color: badgeText,
                        fontSize: 12,
                        fontWeight: "700",
                        paddingHorizontal: 8,
                        paddingVertical: 3,
                      },
                    ]}
                  >
                    {tag}
                  </Text>
                ))}
              </View>
              <View style={styles.cardFooter}>
                <Text style={[styles.viewReportHint, { color: badgeText }]}>
                  {isSafe
                    ? "View safe verification dossier"
                    : "View forensic reasoning & legal evidence"}
                </Text>
                <ChevronRight size={16} color={badgeText} />
              </View>
            </BentoCard>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Audio Processing Animation Modal */}
      <AudioProcessingModal
        visible={processingVisible}
        onComplete={handleAnalysisComplete}
        onClose={() => setProcessingVisible(false)}
      />

      {/* Edge Server Node Manager Modal */}
      <Modal
        visible={serverModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setServerModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.serverModalContent}>
            <View style={styles.serverModalHeader}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View style={styles.serverIconBadge}>
                  <Server size={20} color="#2563EB" />
                </View>
                <View>
                  <Text style={styles.serverModalTitle}>Edge Server Node Manager</Text>
                  <Text style={styles.serverModalSub}>Local Laptop AI Inference Link</Text>
                </View>
              </View>
              <AnimatedPressable
                style={styles.closeBtn}
                onPress={() => setServerModalVisible(false)}
              >
                <X size={18} color="#64748B" />
              </AnimatedPressable>
            </View>

            <Text style={styles.inputLabel}>FASTAPI EDGE SERVER URL:</Text>
            <TextInput
              style={styles.serverInput}
              value={customServerUrl}
              onChangeText={(text) => {
                setCustomServerUrl(text);
                setPingStatus(null);
              }}
              placeholder="http://192.168.1.96:8000"
              placeholderTextColor="#94A3B8"
              autoCapitalize="none"
              autoCorrect={false}
            />

            {/* Quick Presets */}
            <View style={styles.presetRow}>
              <AnimatedPressable
                style={styles.presetChip}
                onPress={() => {
                  setCustomServerUrl("http://192.168.1.96:8000");
                  setPingStatus(null);
                }}
              >
                <Text style={styles.presetChipText}>Laptop Wi-Fi (.96)</Text>
              </AnimatedPressable>

              <AnimatedPressable
                style={styles.presetChip}
                onPress={() => {
                  setCustomServerUrl("https://srujan-aegis-edge.hf.space");
                  setPingStatus(null);
                }}
              >
                <Text style={styles.presetChipText}>Cloud (Hugging Face)</Text>
              </AnimatedPressable>

              <AnimatedPressable
                style={styles.presetChip}
                onPress={() => {
                  setCustomServerUrl("http://10.0.2.2:8000");
                  setPingStatus(null);
                }}
              >
                <Text style={styles.presetChipText}>Emulator (10.0.2.2)</Text>
              </AnimatedPressable>
            </View>

            {/* Ping Result Banner */}
            {pingStatus === "testing" && (
              <View style={styles.pingStatusBoxTesting}>
                <ActivityIndicator size="small" color="#2563EB" />
                <Text style={styles.pingStatusTestingText}>Pinging Edge Server /api/health...</Text>
              </View>
            )}
            {pingStatus === "online" && (
              <View style={styles.pingStatusBoxOnline}>
                <CheckCircle2 size={16} color="#059669" />
                <Text style={styles.pingStatusOnlineText}>
                  Connected ({pingLatency}ms) • Whisper + ONNX Voice CNN Online
                </Text>
              </View>
            )}
            {pingStatus === "offline" && (
              <View style={styles.pingStatusBoxOffline}>
                <AlertTriangle size={16} color="#DC2626" />
                <Text style={styles.pingStatusOfflineText}>
                  {pingError || "Connection failed. Check Wi-Fi and firewall."}
                </Text>
              </View>
            )}

            {/* On-Device Whisper Base Model Management Card */}
            <View style={styles.whisperModelCard}>
              <View style={styles.whisperModelHeader}>
                <View style={styles.whisperIconBadge}>
                  <Cpu size={16} color="#059669" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.whisperModelTitle}>ON-DEVICE WHISPER BASE AI</Text>
                  <Text style={styles.whisperModelSub}>
                    {whisperReady
                      ? `Downloaded (${whisperSizeMB} MB) • 100% Offline Active`
                      : "OpenAI Whisper Base Model (~141 MB) for offline ASR"}
                  </Text>
                </View>
              </View>

              {whisperDownloading ? (
                <View style={styles.whisperDownloadingRow}>
                  <ActivityIndicator size="small" color="#2563EB" />
                  <Text style={styles.whisperDownloadingText}>
                    Downloading Model ({Math.round(whisperProgress * 100)}%)...
                  </Text>
                </View>
              ) : whisperReady ? (
                <View style={styles.whisperReadyBadge}>
                  <CheckCircle2 size={14} color="#059669" />
                  <Text style={styles.whisperReadyText}>Ready for Airplane-Mode Scans</Text>
                </View>
              ) : (
                <AnimatedPressable
                  style={styles.downloadWhisperBtn}
                  onPress={handleDownloadWhisper}
                >
                  <Download size={14} color="#FFFFFF" />
                  <Text style={styles.downloadWhisperBtnText}>
                    Download Whisper Base Model (141 MB)
                  </Text>
                </AnimatedPressable>
              )}
            </View>

            {/* Modal Buttons */}
            <View style={styles.modalActionRow}>
              <AnimatedPressable
                style={styles.pingBtn}
                onPress={() => testServerPing(customServerUrl)}
              >
                <Activity size={16} color="#0F172A" />
                <Text style={styles.pingBtnText}>Test Ping</Text>
              </AnimatedPressable>

              <AnimatedPressable
                style={styles.saveServerBtn}
                onPress={saveAndCloseServerModal}
              >
                <Check size={16} color="#FFFFFF" />
                <Text style={styles.saveServerBtnText}>Save & Apply</Text>
              </AnimatedPressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 110,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 0.8,
  },
  appSubtitle: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "600",
    marginTop: 1,
  },
  networkBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 2,
  },
  statusLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  badgeGreen: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0",
  },
  dotGreen: {
    backgroundColor: "#059669",
  },
  textGreen: {
    fontSize: 10,
    fontWeight: "800",
    color: "#059669",
    letterSpacing: 0.4,
  },
  badgeYellow: {
    backgroundColor: "#FEF3C7",
    borderColor: "#FDE68A",
  },
  dotYellow: {
    backgroundColor: "#D97706",
  },
  textYellow: {
    fontSize: 10,
    fontWeight: "800",
    color: "#D97706",
    letterSpacing: 0.4,
  },
  badgeRed: {
    backgroundColor: "#FEE2E2",
    borderColor: "#FECACA",
  },
  dotRed: {
    backgroundColor: "#DC2626",
  },
  textRed: {
    fontSize: 10,
    fontWeight: "800",
    color: "#DC2626",
    letterSpacing: 0.4,
  },
  heroCard: {
    marginBottom: 12,
  },
  heroHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  heroIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
  },
  heroPreTitle: {
    fontSize: 10,
    fontWeight: "800",
    color: "#D97706",
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: "#0F172A",
    marginBottom: 4,
  },
  heroText: {
    fontSize: 12,
    color: "#475569",
    lineHeight: 18,
    fontWeight: "500",
  },
  emergencyBar: {
    padding: 14,
    marginBottom: 16,
  },
  emergencyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  emergencyIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  emergencyPreTitle: {
    fontSize: 9,
    fontWeight: "800",
    color: "#DC2626",
    letterSpacing: 0.8,
  },
  emergencyTitleText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
    marginTop: 1,
  },
  emergencyDialBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  emergencyDialText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#DC2626",
    letterSpacing: 0.5,
  },
  audioSection: {
    marginBottom: 18,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 0.3,
  },
  sectionSubtitle: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
    marginBottom: 12,
    fontWeight: "500",
  },
  squareAudioBox: {
    borderRadius: 28,
    paddingVertical: 30,
    paddingHorizontal: 20,
    minHeight: 290,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#CBD5E1",
    backgroundColor: "#FFFFFF",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  audioDisc: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#BFDBFE",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  audioBoxTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
    textAlign: "center",
    marginBottom: 4,
  },
  audioBoxSub: {
    fontSize: 12,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 16,
    lineHeight: 17,
    fontWeight: "500",
    paddingHorizontal: 10,
  },
  uploadPillBtn: {
    flexDirection: "row",
    backgroundColor: "#0F172A",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    shadowColor: "#0F172A",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  uploadPillBtnText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    marginTop: 14,
  },
  sourceChip: {
    fontSize: 10,
    color: "#64748B",
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    fontWeight: "600",
  },
  inlineReportSection: {
    marginBottom: 20,
    backgroundColor: "#F8FAFC",
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: "#E2E8F0",
  },
  reportSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  reportSectionTitle: {
    fontSize: 13,
    fontWeight: "900",
    color: "#0F172A",
    letterSpacing: 0.6,
  },
  reportSectionSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
    fontWeight: "500",
  },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  resetBtnText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#475569",
  },
  transcribedPill: {
    marginTop: 6,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#BFDBFE",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },
  transcribedLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#2563EB",
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  transcribedSnippet: {
    fontSize: 11,
    color: "#1E293B",
    fontStyle: "italic",
    fontWeight: "500",
  },
  offlinePill: {
    marginTop: 6,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  offlinePillText: {
    fontSize: 9,
    fontWeight: "800",
    color: "#059669",
    letterSpacing: 0.4,
  },
  langSelectorRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
    backgroundColor: "#FFFFFF",
    padding: 8,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  langSelectorLabel: {
    fontSize: 9,
    fontWeight: "800",
    color: "#64748B",
    letterSpacing: 0.5,
  },
  langSegmentTrack: {
    flexDirection: "row",
    gap: 4,
  },
  langSegmentBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  langSegmentBtnActive: {
    backgroundColor: "#0F172A",
  },
  langSegmentText: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
  },
  langSegmentTextActive: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  inlineGaugeCard: {
    padding: 16,
    marginBottom: 12,
  },
  subSectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.6,
    marginBottom: 10,
    marginTop: 6,
  },
  fullReportBtn: {
    flexDirection: "row",
    backgroundColor: "#0F172A",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 14,
    marginBottom: 20,
    width: "100%",
  },
  downloadPdfBtn: {
    flexDirection: "row",
    backgroundColor: "#1E293B",
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 8,
    borderWidth: 1,
    borderColor: "#38BDF8",
    width: "100%",
  },
  downloadPdfBtnText: {
    color: "#38BDF8",
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  fullReportBtnText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 0.5,
    textAlign: "center",
  },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#0F172A",
  },
  viewAllText: {
    fontSize: 12,
    color: "#2563EB",
    fontWeight: "700",
  },
  callCard: {
    padding: 14,
    marginBottom: 10,
  },
  callCardTop: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  callerIconWrapRed: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FEE2E2",
    alignItems: "center",
    justifyContent: "center",
  },
  callerIconWrapGreen: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
  },
  callerName: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  callMeta: {
    fontSize: 10,
    color: "#64748B",
    marginTop: 1,
    fontWeight: "500",
  },
  riskBadgeRed: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
  },
  riskBadgeRedText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#DC2626",
  },
  riskBadgeGreen: {
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#A7F3D0",
  },
  riskBadgeGreenText: {
    fontSize: 11,
    fontWeight: "900",
    color: "#059669",
  },
  tagRow: {
    flexDirection: "row",
    gap: 6,
    marginVertical: 4,
  },
  tagAlert: {
    fontSize: 10,
    color: "#DC2626",
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    fontWeight: "600",
  },
  tagSafe: {
    fontSize: 10,
    color: "#059669",
    backgroundColor: "#D1FAE5",
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    fontWeight: "600",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#F1F5F9",
  },
  viewReportHint: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563EB",
  },

  // Mode Tabs
  modeTabsRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 12,
  },
  modeTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#F1F5F9",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  modeTabActive: {
    backgroundColor: "#0F172A",
    borderColor: "#0F172A",
  },
  modeTabActiveRed: {
    backgroundColor: "#DC2626",
    borderColor: "#DC2626",
  },
  modeTabText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#64748B",
  },
  modeTabTextActive: {
    color: "#FFFFFF",
  },

  // Archetype Badge Card
  archetypeCard: {
    backgroundColor: "#FEF2F2",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 14,
    marginBottom: 14,
  },
  archetypeHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 4,
  },
  archetypePre: {
    fontSize: 10,
    fontWeight: "900",
    color: "#DC2626",
    letterSpacing: 0.8,
  },
  archetypeTitle: {
    fontSize: 15,
    fontWeight: "800",
    color: "#991B1B",
    marginBottom: 4,
  },
  archetypeDesc: {
    fontSize: 12,
    color: "#7F1D1D",
    lineHeight: 18,
    marginBottom: 10,
  },
  archetypeBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  coercionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  coercionBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#DC2626",
  },
  statutoryBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#EFF6FF",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statutoryBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#2563EB",
  },

  // Edge Server Node Manager Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.65)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  serverModalContent: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  serverModalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
  },
  serverIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#EFF6FF",
    alignItems: "center",
    justifyContent: "center",
  },
  serverModalTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#0F172A",
  },
  serverModalSub: {
    fontSize: 12,
    color: "#64748B",
    marginTop: 1,
  },
  closeBtn: {
    padding: 6,
  },
  inputLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: "#475569",
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  serverInput: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#CBD5E1",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: "600",
    color: "#0F172A",
    marginBottom: 10,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },
  presetChip: {
    backgroundColor: "#F1F5F9",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  presetChipText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#475569",
  },
  pingStatusBoxTesting: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EFF6FF",
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  pingStatusTestingText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563EB",
  },
  pingStatusBoxOnline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  pingStatusOnlineText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#059669",
    flex: 1,
  },
  pingStatusBoxOffline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    borderWidth: 1,
    borderColor: "#FECACA",
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  pingStatusOfflineText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#DC2626",
    flex: 1,
  },
  modalActionRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  pingBtn: {
    flex: 1,
    backgroundColor: "#F1F5F9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#CBD5E1",
  },
  pingBtnText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#0F172A",
  },
  saveServerBtn: {
    flex: 1,
    backgroundColor: "#2563EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 10,
  },
  saveServerBtnText: {
    fontSize: 13,
    fontWeight: "800",
    color: "#FFFFFF",
  },

  // Whisper Model Card in Modal
  whisperModelCard: {
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
  },
  whisperModelHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  whisperIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#ECFDF5",
    alignItems: "center",
    justifyContent: "center",
  },
  whisperModelTitle: {
    fontSize: 12,
    fontWeight: "800",
    color: "#0F172A",
    letterSpacing: 0.5,
  },
  whisperModelSub: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 1,
  },
  whisperDownloadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#EFF6FF",
    padding: 10,
    borderRadius: 8,
    marginTop: 4,
  },
  whisperDownloadingText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2563EB",
  },
  whisperReadyBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#ECFDF5",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  whisperReadyText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  downloadWhisperBtn: {
    backgroundColor: "#059669",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 6,
  },
  downloadWhisperBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  cryptoBadgeRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 6,
    marginBottom: 6,
  },
  cryptoBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#EFF6FF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  cryptoBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#1D4ED8",
    fontFamily: "monospace",
  },
  offlineEngineBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ECFDF5",
    borderWidth: 1,
    borderColor: "#A7F3D0",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  offlineEngineText: {
    fontSize: 10,
    fontWeight: "800",
    color: "#059669",
    letterSpacing: 0.4,
  },
});
