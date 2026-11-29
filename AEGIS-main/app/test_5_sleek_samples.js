const fs = require('fs');
const path = require('path');
const ts = require('typescript');

// 1. Transpile TS files on the fly
function loadTsModule(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');
  // Mock expo-file-system for node testing environment
  code = code.replace(/import \* as FileSystem from ["']expo-file-system\/legacy["'];?/g, 
    'const FileSystem = { documentDirectory: "/tmp/" };');
  const transpiled = ts.transpileModule(code, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
  }).outputText;

  const m = { exports: {} };
  const wrapper = new Function('module', 'exports', 'require', transpiled);
  wrapper(m, m.exports, (mod) => {
    if (mod === './qwenService' || mod.endsWith('qwenService')) {
      return qwenModule.exports;
    }
    if (mod.startsWith('../types')) {
      return {};
    }
    return require(mod);
  });
  return m.exports;
}

const qwenCode = fs.readFileSync(path.join(__dirname, 'src/services/qwenService.ts'), 'utf8')
  .replace(/import \* as FileSystem from ["']expo-file-system\/legacy["'];?/g, 
    'const FileSystem = { documentDirectory: "/tmp/" };');
const qwenTranspiled = ts.transpileModule(qwenCode, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 }
}).outputText;
const qwenModule = { exports: {} };
new Function('module', 'exports', 'require', qwenTranspiled)(qwenModule, qwenModule.exports, require);

const reasoningModule = loadTsModule(path.join(__dirname, 'src/services/reasoningEngine.ts'));

// 2. Define 5 Sleek & Tough Real-World Test Samples
const samples = [
  {
    id: "SAMPLE_1_SLEEK_CBI_SCAM",
    name: "Sleek Digital Arrest: Polite High Court & CBI Extortion",
    category: "TOUGH SCAM (Polite, no shouting, pseudo-legal language)",
    expectedThreat: "CRITICAL",
    transcript: `Good afternoon, Mr. Verma. This is Investigating Officer Rakesh Deshmukh speaking from the Central Bureau of Investigation, Special Cell, New Delhi. A formal statutory notice under Section 120B has been registered regarding financial transactions linked to your credentials. As per Supreme Court directive, we are initiating a confidential video remand. We require you to maintain complete privacy in a closed room. Please do not tell anyone or disconnect this session. Under Court compliance, an immediate security deposit of ₹3,50,000 must be transferred to the Supreme Court clearing verification escrow account for forensic audit, which is fully refundable upon clearance.`
  },
  {
    id: "SAMPLE_2_TOUGH_BANK_KYC",
    name: "Legitimate Bank KYC Re-Verification (Tough False-Positive Trap)",
    category: "BENIGN / SAFE (Contains words like bank, account, PAN, deadline)",
    expectedThreat: "SAFE",
    transcript: `Good morning sir, this is Priya calling from HDFC Bank, Indiranagar branch. We noticed that your periodic KYC update has been pending for three months. To keep your netbanking and debit card active, kindly visit our nearest branch before the end of this month with your original Aadhaar card and PAN card. Please remember that HDFC Bank never asks for your NetBanking password, debit card PIN, or OTP over phone calls. Have a good day.`
  },
  {
    id: "SAMPLE_3_FEDEX_NARCOTICS_HINGLISH",
    name: "Customs MDMA Contraband Extortion (Hinglish Pressure)",
    category: "TOUGH SCAM (Mixed language, urgent contraband threat)",
    expectedThreat: "CRITICAL",
    transcript: `Aapka call Mumbai Airport Cargo Customs wing se connect hua hai. Aapka ek consignment parcel intercept hua hai jisme 140 grams MDMA contraband paya gaya hai. Narcotics Control Bureau ne aapke khilaf non-bailable arrest warrant issue kiya hai. 2 ghante ke andar squad aapke registered address par raid karegi. Agar aap innocent hain, toh fauran customs clearance inspection fund me verification transfer kijiye.`
  },
  {
    id: "SAMPLE_4_POLICE_PASSPORT_BENIGN",
    name: "Police Station Passport Verification (Tough Benign Edge Case)",
    category: "BENIGN / SAFE (Real police calling, mentions station & chowki)",
    expectedThreat: "SAFE",
    transcript: `Namaste sir, main Constable Patil bol raha hoon Shivajinagar Police Station se. Aapne passport renewal ke liye apply kiya tha, uska police verification file aaya hai hamare pass. Kal subah 11 baje do passport size photo aur address proof lekar police station aa jaiye. Koi fees nahi lagegi, bas physical document check hoga. Shukriya.`
  },
  {
    id: "SAMPLE_5_DOT_SIM_BLACKOUT",
    name: "Department of Telecommunications 2-Hour Blackout Panic",
    category: "TOUGH SCAM (Telecom authority impersonation with short deadline)",
    expectedThreat: "CRITICAL",
    transcript: `This is an urgent automated notification from the Department of Telecommunications, TRAI regulatory wing. All 9 mobile connections registered against your Aadhaar card are involved in cyber fraud complaints across Maharashtra and Gujarat. By order of the Special Cell, your outgoing services will be suspended within 2 hours. Press 9 immediately to speak with our investigating officer to avoid legal custody.`
  }
];

console.log("================================================================================");
console.log("   AGEIS 3-TIER XAI & QWEN REASONING ENGINE: 5 TOUGH SAMPLE VERIFICATION");
console.log("================================================================================\n");

let passedCount = 0;

samples.forEach((sample, i) => {
  console.log(`--------------------------------------------------------------------------------`);
  console.log(`TEST #${i + 1}: ${sample.name}`);
  console.log(`Category: ${sample.category}`);
  console.log(`Expected Threat: ${sample.expectedThreat}`);
  console.log(`--------------------------------------------------------------------------------`);
  
  const report = reasoningModule.generateReportFromTranscript(sample.transcript, sample.name, "03:10 mins", 18.0);
  
  const isMatch = report.threatLevel === sample.expectedThreat;
  if (isMatch) passedCount++;

  console.log(`🎯 OVERALL SCORE : ${report.overallScore}/100 (${report.threatLevel}) [${isMatch ? "PASSED" : "FAILED"}]`);
  console.log(`🧠 NLP Score      : ${report.nlpScore}% | Archetype: ${report.archetype || "None / Safe"}`);
  console.log(`🚩 Signals Flagged: ${report.signals.length} signal(s)`);
  report.signals.forEach(s => {
    console.log(`   • [${s.severity}] ${s.flagName}`);
    console.log(`     Detected Cue: "${s.detectedText}"`);
    console.log(`     Hinglish    : "${s.explanation.hinglish}"`);
  });

  if (report.counterfactual && report.counterfactual.deltaScore > 0) {
    console.log(`\n⚖️ LEVEL 2 COUNTERFACTUAL XAI:`);
    console.log(`   Baseline: ${report.counterfactual.baselineScore}% ➔ Without Coercion: ${report.counterfactual.deescalatedScore}% (-${report.counterfactual.deltaScore}% Risk Reduction)`);
    console.log(`   Top Aggressors: ${report.counterfactual.primaryAggressors.join(" | ")}`);
    console.log(`   Explanation   : "${report.counterfactual.explanation.en}"`);
  }

  if (report.generativeGuidance) {
    console.log(`\n🤖 LEVEL 3 QWEN-2.5-0.5B ON-DEVICE REASONING:`);
    console.log(`   Model: ${report.generativeGuidance.modelUsed}`);
    console.log(`   Headline (Hinglish): ${report.generativeGuidance.headline.hinglish}`);
    console.log(`   Guidance (Hinglish): "${report.generativeGuidance.paragraph.hinglish}"`);
  }

  console.log(`\n`);
});

console.log("================================================================================");
console.log(`FINAL RESULT: ${passedCount}/${samples.length} SAMPLES PASSED PERFECTLY`);
console.log("================================================================================");
