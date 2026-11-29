import * as FileSystem from "expo-file-system/legacy";

// Try importing whisper.rn safely (will be active in native APK build)
let initWhisperFn: any = null;
try {
  const whisperModule = require("whisper.rn");
  initWhisperFn = whisperModule?.initWhisper;
} catch (e) {
  console.log("[WhisperService] whisper.rn native module will be active in standalone APK build.");
}

const WHISPER_DIR = `${FileSystem.documentDirectory || ""}whisper_models/`;
export const MODEL_FILE_NAME = "ggml-base.bin";
export const MODEL_PATH = `${WHISPER_DIR}${MODEL_FILE_NAME}`;
export const MODEL_DOWNLOAD_URL = "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin";

let cachedContext: any = null;

/**
 * Checks if the Whisper Base model is downloaded on device
 */
export async function isWhisperModelReady(): Promise<boolean> {
  try {
    const info = await FileSystem.getInfoAsync(MODEL_PATH);
    // Base model is ~141 MB (or ~57 MB if quantized); check if at least 50 MB exists
    return info.exists && (info.size || 0) > 40 * 1024 * 1024;
  } catch {
    return false;
  }
}

/**
 * Returns current model file size in MB, or 0 if not downloaded
 */
export async function getWhisperModelSizeMB(): Promise<number> {
  try {
    const info = await FileSystem.getInfoAsync(MODEL_PATH);
    if (info.exists && info.size) {
      return Number((info.size / (1024 * 1024)).toFixed(1));
    }
  } catch (e) {
    console.log("[WhisperService] Error reading model size:", e);
  }
  return 0;
}

/**
 * Downloads the Whisper Base model into app internal storage sandbox with live progress
 */
export async function downloadWhisperModel(
  onProgress?: (progress: number) => void
): Promise<boolean> {
  try {
    const dirInfo = await FileSystem.getInfoAsync(WHISPER_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(WHISPER_DIR, { intermediates: true });
    }

    const downloadResumable = FileSystem.createDownloadResumable(
      MODEL_DOWNLOAD_URL,
      MODEL_PATH,
      {},
      (downloadProgress) => {
        if (downloadProgress.totalBytesExpectedToWrite > 0 && onProgress) {
          const progress =
            downloadProgress.totalBytesWritten /
            downloadProgress.totalBytesExpectedToWrite;
          onProgress(Math.min(1.0, Math.max(0.0, progress)));
        }
      }
    );

    const result = await downloadResumable.downloadAsync();
    return !!(result && result.status === 200);
  } catch (err) {
    console.error("[WhisperService] Model download error:", err);
    return false;
  }
}

/**
 * Deletes the local Whisper model to free device storage if requested
 */
export async function deleteWhisperModel(): Promise<boolean> {
  try {
    cachedContext = null;
    await FileSystem.deleteAsync(MODEL_PATH, { idempotent: true });
    return true;
  } catch (err) {
    console.error("[WhisperService] Error deleting model:", err);
    return false;
  }
}

/**
 * Transcribes audio on-device using Whisper Base (100% Offline)
 */
export async function transcribeAudioOffline(
  audioUri: string,
  preferredLanguage: string = "hi"
): Promise<{ text: string; language: string; durationMs: number }> {
  const startTime = Date.now();
  const ready = await isWhisperModelReady();

  if (!ready) {
    throw new Error(
      "Whisper Base model is not downloaded. Please download it via Settings or connect to Edge Server."
    );
  }

  if (!initWhisperFn) {
    throw new Error(
      "Whisper C++ native runtime requires standalone APK build (EAS Build)."
    );
  }

  try {
    if (!cachedContext) {
      cachedContext = await initWhisperFn({
        filePath: MODEL_PATH,
      });
    }

    // Transcribe with multilingual Hindi / Hinglish auto-detection
    const { promise } = cachedContext.transcribe(audioUri, {
      language: preferredLanguage || "auto",
      beamSize: 2,
      translate: false,
    });

    const { result } = await promise;
    const durationMs = Date.now() - startTime;

    return {
      text: result?.trim() || "",
      language: preferredLanguage,
      durationMs,
    };
  } catch (err: any) {
    console.error("[WhisperService] On-device transcription failed:", err);
    throw err;
  }
}
