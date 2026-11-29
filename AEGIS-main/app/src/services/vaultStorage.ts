import * as FileSystem from "expo-file-system/legacy";
import { CallAnalysisReport } from "../types";

export interface VaultRecord {
  id: string;
  name: string;
  timestamp: string;
  duration: string;
  score: number;
  threatLevel: "SAFE" | "SUSPICIOUS" | "CRITICAL";
  isScam: boolean;
  tags: string[];
  report: CallAnalysisReport;
  audioUri?: string;
  fileSizeBytes?: number;
}

const VAULT_FILE_PATH = `${FileSystem.documentDirectory || ""}aegis_vault_records.json`;

// Initial realistic records so Vault and Home aren't empty on fresh install
const DEFAULT_RECORDS: VaultRecord[] = [
  {
    id: "vault-demo-1",
    name: "Unknown Caller (+91 98201 44921)",
    timestamp: "12 mins ago",
    duration: "04:12 mins",
    score: 89,
    threatLevel: "CRITICAL",
    isScam: true,
    tags: ["Fake CBI Claim", "Skype Digital Arrest", "Escrow Demand"],
    fileSizeBytes: 3355443,
    report: {
      id: "vault-demo-1",
      callerName: "Unknown Caller (+91 98201 44921)",
      phoneNumber: "+91 98201 44921",
      callDate: "Today, 11:32 AM",
      duration: "04:12 mins",
      overallScore: 89,
      threatLevel: "CRITICAL",
      carrierInfo: "VoIP Gateway / Virtual SIM",
      nlpScore: 92,
      voiceScore: 84,
      archetype: "cbi_ed_money_laundering",
      transcribedText:
        "Suno dhyan se, CBI headquarters New Delhi se DCP Pradeep Kumar bol raha hu. Aapka Canara Bank account 538 crore Jet Airways money laundering case me linked hai. Section 420 IPC ke tahat non-bailable arrest warrant issue hua hai. Turant room lock karke Skype par connect hoiye aur kisi ko mat batana varna encounter squad bhejenge. Supreme Court certified RBI forensic escrow account me 45 lakh rupaye transfer kijiye verification ke liye.",
      signals: [
        {
          id: "SIG_AUTH",
          flagName: "Authority Impersonation (फर्जी अधिकारी का दावा)",
          detectedText: "CBI headquarters, DCP Pradeep Kumar",
          severity: "HIGH",
          explanation: {
            en: "Caller claims to be a DCP from CBI New Delhi.",
            hinglish: "Caller ne khud ko CBI DCP bataya hai.",
            hi: "कॉलर खुद को सीबीआई का वरिष्ठ अधिकारी बता रहा है।",
          },
          whySuspicious: {
            en: "Under Indian Law, police and CBI NEVER interrogate or issue warrants over video calls.",
            hinglish: "Police ya CBI kabhi WhatsApp ya Skype par summon ya inquiry nahi karti.",
            hi: "पुलिस कभी भी वीडियो कॉल पर पूछताछ या गिरफ्तारी नहीं करती।",
          },
        },
        {
          id: "SIG_ISO",
          flagName: "Psychological Isolation (अकेले करने की साज़िश)",
          detectedText: "Room lock karke Skype par connect hoiye, kisi ko mat batana",
          severity: "HIGH",
          explanation: {
            en: "Caller ordered you to lock yourself in a room and speak to no one.",
            hinglish: "Kamre me band hone aur kisi se baat na karne ka dabav banaya gaya.",
            hi: "कमरे में अकेले रहने और किसी को न बताने का दबाव बनाया गया।",
          },
          whySuspicious: {
            en: "Classic cyber coercion to prevent family or lawyers from assisting you.",
            hinglish: "Yeh sochi-samjhi chaal hai taaki parivar ya vakeel se madad na le sakein.",
            hi: "यह स्कैमर की साजिश है ताकि आप किसी से सलाह न ले सकें।",
          },
        },
        {
          id: "SIG_PAY",
          flagName: "Fraudulent Escrow Demand (फर्जी एस्क्रो ट्रांसफर मांग)",
          detectedText: "RBI forensic escrow account me transfer kijiye",
          severity: "HIGH",
          explanation: {
            en: "Caller demanded urgent RTGS transfer to an alleged RBI verification account.",
            hinglish: "RBI verification account me paise transfer karne ka dabav banaya.",
            hi: "आरबीआई सत्यापन खाते में पैसे ट्रांसफर करने की मांग की।",
          },
          whySuspicious: {
            en: "The Reserve Bank of India NEVER holds verification accounts for citizens.",
            hinglish: "RBI ka aam janta ke liye koi verification account nahi hota.",
            hi: "आरबीआई किसी आम नागरिक के लिए कोई जांच खाता नहीं चलाता।",
          },
        },
      ],
      recommendations: [
        {
          stepNumber: 1,
          title: {
            en: "Do NOT Transfer Any Money",
            hinglish: "Ek Bhi Rupaya Transfer Mat Kijiye",
            hi: "एक भी रुपया ट्रांसफर न करें",
          },
          description: {
            en: "No government agency asks for money over phone or video call.",
            hinglish: "Sarkar phone par paise nahi mangti.",
            hi: "सरकार कभी फोन पर पैसे की मांग नहीं करती।",
          },
          actionType: "NO_TRANSFER",
          primary: true,
        },
        {
          stepNumber: 2,
          title: {
            en: "Disconnect Call & Alert Family",
            hinglish: "Call Kaatein Aur Parivar Ko Batayein",
            hi: "कॉल काटें और परिजनों को बताएं",
          },
          description: {
            en: "Hang up immediately and inform a trusted person.",
            hinglish: "Call disconnect karein aur parivar ko batayein.",
            hi: "कॉल को तुरंत काटें और परिजनों को बताएं।",
          },
          actionType: "DISCONNECT_CALL",
          primary: true,
        },
        {
          stepNumber: 3,
          title: {
            en: "Report to Cyber Helpline 1930",
            hinglish: "Helpline 1930 Par Call Karein",
            hi: "हेल्पलाइन 1930 पर कॉल करें",
          },
          description: {
            en: "Dial 1930 to lodge a formal cybercrime complaint.",
            hinglish: "1930 par call karke report darj karwayen.",
            hi: "1930 पर कॉल करके रिपोर्ट दर्ज कराएं।",
          },
          actionType: "CALL_1930",
          primary: true,
        },
      ],
      statutoryWarning: {
        en: "Digital Arrest is NOT a recognized legal procedure under Indian Law (CrPC / BNS).",
        hinglish: "Digital Arrest naam ka koi kanoon Bharat me nahi hai.",
        hi: "डिजिटल अरेस्ट भारतीय कानून के तहत पूरी तरह गैरकानूनी है।",
      },
    },
  },
  {
    id: "vault-demo-2",
    name: "HDFC Bank Official Service Desk",
    timestamp: "2 hours ago",
    duration: "01:45 mins",
    score: 12,
    threatLevel: "SAFE",
    isScam: false,
    tags: ["Official Bank", "Routine KYC", "No Extortion"],
    fileSizeBytes: 1258291,
    report: {
      id: "vault-demo-2",
      callerName: "HDFC Bank Official Service Desk",
      phoneNumber: "1800 202 6161",
      callDate: "Today, 09:15 AM",
      duration: "01:45 mins",
      overallScore: 12,
      threatLevel: "SAFE",
      carrierInfo: "Authorized Bank Toll-Free",
      nlpScore: 10,
      voiceScore: 14,
      archetype: "benign_bank_service",
      transcribedText:
        "Namaste sir, main HDFC Bank customer service branch se bol raha hu. Aapka credit card annual renewal notice dispatch ho chuka hai. Branch me savings account KYC update kar lijiye. Kisi ke sath bhi apna OTP, ATM PIN ya netbanking password share mat kijiye.",
      signals: [],
      recommendations: [
        {
          stepNumber: 1,
          title: {
            en: "Routine Banking Notice Verified",
            hinglish: "Normal Bank Notice Verified",
            hi: "सामान्य बैंक सूचना सत्यापित",
          },
          description: {
            en: "No suspicious manipulation patterns detected. Call is safe.",
            hinglish: "Koi extortion ya fraud pattern nahi mila. Call safe hai.",
            hi: "कोई धोखाधड़ी नहीं पाई गई। कॉल सुरक्षित है।",
          },
          actionType: "NO_TRANSFER",
        },
      ],
      statutoryWarning: {
        en: "Even during genuine bank calls, never share your OTP or PIN with anyone.",
        hinglish: "Asli bank call me bhi apna OTP ya PIN kabhi share na karein.",
        hi: "असली बैंक कॉल में भी अपना ओटीपी कभी किसी को न बताएं।",
      },
    },
  },
];

/**
 * Loads all records from on-device JSON file
 */
export async function getVaultRecords(): Promise<VaultRecord[]> {
  try {
    const fileInfo = await FileSystem.getInfoAsync(VAULT_FILE_PATH);
    if (!fileInfo.exists) {
      // Initialize with default records
      await FileSystem.writeAsStringAsync(
        VAULT_FILE_PATH,
        JSON.stringify(DEFAULT_RECORDS)
      );
      return DEFAULT_RECORDS;
    }
    const content = await FileSystem.readAsStringAsync(VAULT_FILE_PATH);
    const parsed: VaultRecord[] = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : DEFAULT_RECORDS;
  } catch (err) {
    console.log("[Vault] Error loading records, fallback to defaults:", err);
    return DEFAULT_RECORDS;
  }
}

/**
 * Loads top N recent scans for Home Screen (e.g. 5)
 */
export async function getRecentScans(limit: number = 5): Promise<VaultRecord[]> {
  const all = await getVaultRecords();
  return all.slice(0, limit);
}

/**
 * Saves a new analysis report to persistent vault storage
 */
export async function saveReportToVault(
  report: CallAnalysisReport,
  audioUri?: string,
  fileSizeBytes?: number
): Promise<VaultRecord> {
  const all = await getVaultRecords();

  const isScam = report.overallScore >= 45;
  const threatLevel: "SAFE" | "SUSPICIOUS" | "CRITICAL" =
    report.overallScore >= 70 ? "CRITICAL" : report.overallScore >= 40 ? "SUSPICIOUS" : "SAFE";

  const tags =
    report.signals.length > 0
      ? report.signals.map((s) => s.flagName.split("(")[0].trim()).slice(0, 3)
      : isScam
      ? ["Suspected Coercion", "Unverified Authority"]
      : ["Verified Safe", "No Extortion Pattern", "Normal Communication"];

  const newRecord: VaultRecord = {
    id: report.id || `vault-${Date.now()}`,
    name: report.callerName || "Unknown Call Recording",
    timestamp: "Just now",
    duration: report.duration || "02:30 mins",
    score: report.overallScore,
    threatLevel,
    isScam,
    tags,
    report,
    audioUri,
    fileSizeBytes: fileSizeBytes || 2400000,
  };

  // Filter out any duplicate with same ID, prepend new one
  const updated = [newRecord, ...all.filter((r) => r.id !== newRecord.id)];

  try {
    await FileSystem.writeAsStringAsync(
      VAULT_FILE_PATH,
      JSON.stringify(updated)
    );
  } catch (err) {
    console.error("[Vault] Error writing to vault file:", err);
  }

  return newRecord;
}

/**
 * Deletes a record by ID from persistent storage
 */
export async function deleteVaultRecord(id: string): Promise<boolean> {
  const all = await getVaultRecords();
  const target = all.find((r) => r.id === id);

  // If audio file exists in local sandbox, clean it up
  if (target?.audioUri && target.audioUri.startsWith(FileSystem.documentDirectory || "")) {
    try {
      await FileSystem.deleteAsync(target.audioUri, { idempotent: true });
    } catch (e) {
      console.log("[Vault] Could not delete local audio file:", e);
    }
  }

  const filtered = all.filter((r) => r.id !== id);
  try {
    await FileSystem.writeAsStringAsync(
      VAULT_FILE_PATH,
      JSON.stringify(filtered)
    );
    return true;
  } catch (err) {
    console.error("[Vault] Error deleting record:", err);
    return false;
  }
}

const SETTINGS_FILE_PATH = `${FileSystem.documentDirectory || ""}aegis_settings.json`;

/**
 * Loads the user-configured edge server URL from persistent storage
 */
export async function getSavedServerUrl(): Promise<string> {
  try {
    const info = await FileSystem.getInfoAsync(SETTINGS_FILE_PATH);
    if (info.exists) {
      const content = await FileSystem.readAsStringAsync(SETTINGS_FILE_PATH);
      const parsed = JSON.parse(content);
      if (parsed.serverUrl && typeof parsed.serverUrl === "string") {
        return parsed.serverUrl.trim();
      }
    }
  } catch (e) {
    console.log("[Settings] Error loading server URL:", e);
  }
  return "http://192.168.1.96:8000";
}

/**
 * Saves a user-configured edge server URL to persistent storage
 */
export async function saveServerUrl(url: string): Promise<void> {
  try {
    await FileSystem.writeAsStringAsync(
      SETTINGS_FILE_PATH,
      JSON.stringify({ serverUrl: url.trim() })
    );
  } catch (e) {
    console.log("[Settings] Error saving server URL:", e);
  }
}

