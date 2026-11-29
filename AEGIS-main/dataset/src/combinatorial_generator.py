"""
High-Entropy Natural Linguistic Generator for KavachScam-18K.
Produces deeply varied, realistic, human-sounding transcripts across Indian Digital Arrest scam
archetypes and authentic everyday hard negatives (Hinglish, Hindi, Indian English).
"""

import random
from typing import List, Dict, Any
from dataset.schemas.dataset_schema import Archetype
from dataset.src.asr_noise_injector import inject_asr_artifacts

# ==================== VOCABULARY & SLOTS ====================

OPENERS = [
    "Suno dhyan se, ",
    "Hello, baat dhyan se suniye, ",
    "Namaste sir, line par bane rahiye, ",
    "Attention please, ",
    "Dekhie baat aisi hai, ",
    "Arre bhai line mat kaatna, ",
    "Emergency alert from control room, ",
    "Ek important intimation hai, ",
    "Sir aapka call connect hua hai, ",
    "Aap sun pa rahe hain na? ",
    "Haanji, ",
    "Urgent official communication, ",
    "Seedhe baat par aate hain, ",
    "Main clearly bata raha hu, ",
    "Dekhiye aap bohot badi legal problem me fas chuke hain, ",
    "Matter national security aur finance ka hai, serious lijiye, ",
    "Aap ghabraiye mat, strictly cooperate kijiye, ",
    "Listen to me very carefully right now, ",
    "Sir aapke naam se central cyber cell alert aaya hai, ",
    "Line par rahiye, continuous judicial recording chal rahi hai, ",
    "Bina kisi chalaaki ke meri baat suniye, ",
    "Police headquarters se direct compliance warrant hai, ",
    "Yeh routine inquiry call nahi hai, ",
    "Ek second meri baat dhyan se sun lijiye pehle, ",
    "Aapke credentials flagged hue hain investigation database me, ",
    "Notice from special monitoring task force, ",
    "Warning: Do not attempt to disconnect this line, ",
    "Court summon execute karne se pehle yeh alert diya ja raha hai, ",
    "Crime Branch duty desk se intimation hai, ",
    "Sir aapka mobile connection surveillance radar par hai, "
]

OFFICERS = [
    "Inspector Vikram Rathore", "Sub-Inspector Ajay Mishra", "ACP Rajesh Sharma", 
    "DCP Pradeep Kumar", "Superintendent Ramesh Kadam", "Investigating Officer Sanjay Patil", 
    "DySP Anil Deshmukh", "Senior Cyber Investigator Sunil Verma", "Officer Ravi Shinde", 
    "Joint Director Deepak Gupta", "Inspector Manish Tiwari", "ACP Sandeep Roy",
    "Head Constable Balwant Singh", "Special Crime Branch IO Manoj Pandey",
    "Inspector Rakesh Yadav", "Superintendent Amitabh Sinha", "Officer Vinod Kamble",
    "Cyber Cell Inspector Hemant Joshi", "Deputy Commissioner Arvind Swamy",
    "Additional Commissioner K.V. Nair", "Inspector Alok Mathur", "DySP Rekha Sharma",
    "Assistant Director Vikas Mehra", "Superintendent of Police Naresh Rawat",
    "Chief Investigating Officer T.S. Bhatia", "Inspector General Raghavendra Rao",
    "Sub-Inspector Dilip Gaikwad", "Senior Inspector Kiran Bediya", "IO Arvind Soni"
]

AGENCIES = [
    "CBI Headquarters New Delhi", "Mumbai Police Crime Branch Unit 9", 
    "Delhi Cyber Crime Cell Mandir Marg", "Enforcement Directorate (ED) Zonal Office", 
    "Telecom Regulatory Authority of India (TRAI)", "Customs Intelligence Unit Mumbai Airport", 
    "Narcotics Control Bureau (NCB) New Delhi", "Supreme Court Special Investigation Cell", 
    "Bengaluru CID Cyber Division", "National Cyber Crime Reporting Portal (NCRP) Desk",
    "Colaba Police Station Special Task Force", "Cyberabad Cyber Crime Police Station",
    "Kolkata Special Task Force (STF)", "Ahmedabad Crime Branch Cyber Cell",
    "Department of Telecommunications (DoT) Vigilance Wing", "Delhi Police Special Cell Lodhi Colony",
    "Economic Offences Wing (EOW) Head Office", "Anti-Terrorism Squad (ATS) Cyber Unit",
    "Hyderabad Cyber Crime Cell", "Pune Cyber Police Station Shivajinagar",
    "Chennai Central Crime Branch", "Directorate of Revenue Intelligence (DRI) Cargo Unit"
]

CONTRABAND_ITEMS = [
    "140 grams MDMA and 5 fake passports", "250 grams high-grade cocaine and 3 forged Aadhaar cards",
    "banned psychotropic narcotics aur forged military passes", "16 unauthorized debit cards and contraband chemicals",
    "5 fake international driving licenses aur synthetic drugs", "unauthorized satellite communication equipment and spy gear",
    "1.2 kg contraband marijuana and counterfeit international credit cards", "high-potency fentanyl patches and forged immigration stamps",
    "forged PAN cards along with 8 illegal offshore SIM cards", "350 grams methamphetamine hidden inside baby food containers",
    "4 forged Indian Passports with fake embassy clearance stamps", "cloned credit cards and encrypted crypto hardware wallets",
    "28 unauthorized international SIM cards and illegal biometric scanner", "undeclared foreign currency worth $65,000 and narcotics residue"
]

BANKS = [
    "Canara Bank", "State Bank of India", "HDFC Bank", "ICICI Bank", 
    "Punjab National Bank", "Axis Bank", "Bank of Baroda", "Kotak Mahindra Bank",
    "Union Bank of India", "IndusInd Bank", "Federal Bank", "Yes Bank", "IDFC First Bank"
]

AMOUNTS = [
    "48 lakh rupaye", "1.2 crore rupaye", "85 lakh", "3.5 crore INR", 
    "92 lakh cash", "2.1 crore", "3 lakh 50 hazar", "7 lakh 20 hazar",
    "65 lakh rupaye", "14 lakh 80 hazar", "4.8 crore rupees", "25 lakh deposit",
    "58 lakh rupaye", "1.85 crore", "12 lakh 40 hazar", "38 lakh rupees", "95 lakh transaction"
]

LEGAL_SECTIONS = [
    "Section 420 IPC (Cheating)", "Section 120B IPC (Criminal Conspiracy)", 
    "NDPS Act Section 21 and 22", "Section 66D Information Technology Act", 
    "Prevention of Money Laundering Act (PMLA) 2002 Section 3", 
    "Section 193 Indian Penal Code (Giving False Evidence)", "Official Secrets Act 1923 Section 5",
    "Section 467/468 Forgery of Valuable Security", "Bharatiya Nyaya Sanhita (BNS) Section 318",
    "NDPS Act Section 27A (Financing Illicit Traffic)", "PMLA Section 4 (Punishment for Money-Laundering)",
    "Section 41A Code of Criminal Procedure"
]

TIMERS = [
    "agle 30 minute mein", "turant 2 ghante ke andar", "fauran bina kisi deri ke", 
    "within 45 minutes", "maximum 1 ghante ke andar", "abhi ke abhi bina call kaate",
    "before 4 PM today", "agle 15 minute ke andar", "bina 5 minute gawaye",
    "strictly within 20 minutes", "aaj dopehar 3 baje se pehle", "turant bina kisi delay ke"
]

CITIES = [
    "Mumbai", "New Delhi", "Bengaluru", "Hyderabad", "Kolkata", "Pune", 
    "Ahmedabad", "Chandigarh", "Jaipur", "Lucknow", "Chennai", "Indore",
    "Bhopal", "Surat", "Patna", "Kochi", "Noida", "Gurugram", "Nagpur"
]

COURIER_BRANDS = [
    "FedEx Express", "DHL Worldwide Express", "Blue Dart International", 
    "India Post Speed Post Cargo", "DTDC International Air Courier", "Aramex Logistics"
]

DESTINATIONS = [
    "Taiwan", "Canada", "Thailand", "Dubai", "Malaysia", "Cambodia", 
    "Myanmar", "Vietnam", "Singapore", "United Kingdom", "Hong Kong", "Germany"
]

CALL_APPS = [
    "Skype official portal", "WhatsApp video conferencing room", "Supreme Court video deposition portal",
    "confidential Signal channel", "investigation video conference room", "official judicial portal"
]

# ==================== ARCHETYPE BUILDERS (SCAM) ====================

def build_fedex_sentence() -> Dict[str, Any]:
    op = random.choice(OPENERS)
    ag = random.choice(AGENCIES)
    cb = random.choice(CONTRABAND_ITEMS)
    sec = random.choice(LEGAL_SECTIONS)
    tm = random.choice(TIMERS)
    cr = random.choice(COURIER_BRANDS)
    dst = random.choice(DESTINATIONS)
    city = random.choice(CITIES)
    off = random.choice(OFFICERS)
    case_no = random.randint(1001, 9999)

    templates = [
        f"{op}{ag} se alert hai: aapka international shipment seize hua hai jisme {cb} mila hai. Under {sec} non-bailable arrest warrant issue hua hai, {tm} clarify kijiye.",
        f"{cr} customer care desk se call hai, aapka consignment {dst} ja raha tha jisme banned narcotics aur fake documents mile hain, call Crime Branch ko transfer kar rahe hain.",
        f"{op}Customs department {city} airport ne aapka parcel hold kiya hai under {sec}, agar aapne cyber cell me online statement verify nahi kiya toh {tm} FIR lodge hogi.",
        f"International cargo parcel seized at {city} terminal contains {cb}. Investigating officer {off} from {ag} has initiated urgent interrogation under {sec}.",
        f"Aapka {cr} parcel intercept hua hai, sender details me aapka Aadhaar aur phone number registered hai, Narcotics Bureau team {tm} aapke ghar raid karegi.",
        f"{op}customs officer {off} bol raha hu, aapke parcel me MDMA drug baramad hua hai, agar aapne abhi clarify nahi kiya toh direct Interpol notice niklega.",
        f"Aapke international consignment tracking number IND-{case_no} me contraband paya gaya hai, non-bailable warrant avoid karne ke liye {tm} call par online presence dijiye.",
        f"Attention: Serious narcotics interception under {sec} at {city} cargo hub. Your identity card was used to ship {cb} to {dst}.",
        f"{op}Customs aur Police joint task force ne aapke courier ko seize kiya hai, turant verification room me connect ho jayein varna immediate arrest order pass hoga.",
        f"Aapka parcel sender name aapka hi hai aur usme psychotropic chemicals hain, NCB officers {tm} local police ke saath aapke location par pahuch rahe hain.",
        f"{op}This is {off} from Customs Intelligence Unit {city}. A suspicious package destined for {dst} with your Aadhaar ID contains {cb}. Clarify immediately.",
        f"Courier intercept alert: Consignment booked via {cr} under your phone number has been impounded under {sec}. Legal action initiated.",
        f"{op}Narcotics squad ne {city} international airport par aapke shipment se prohibited drugs capture kiye hain. Direct non-bailable warrant draft ho chuka hai.",
        f"Yeh {cr} verification department se call hai. Aapka parcel {dst} ke liye reject kiya gaya hai kyunki usme unauthorized documents aur illegal contraband hai.",
        f"{op}{ag} ka notice hai: Aapke courier me fake passport aur cash transfer paya gaya hai. Under {sec}, police squad dispatch ho chuki hai.",
        f"Customs seizure reference NC-{case_no}: Your credentials were used in booking an illegal cargo containing {cb}. You must record your statement {tm}.",
        f"Agar aapne agle 10 minute me apna identity proof verify nahi karwaya toh {ag} aapke naam par Red Corner Interpol notice jaari kar dega.",
        f"{op}Customs terminal {city} se bol raha hu. Aapka parcel hold par hai aur cyber wing ke senior officer {off} abhi line par connect ho rahe hain.",
        f"Your shipment to {dst} containing contraband has violated {sec}. An immediate physical interrogation order has been signed by {ag}.",
        f"{op}Airport cargo surveillance team ne aapke shipment ko confiscate kar liya hai. FIR {case_no}/2026 registered ho chuki hai under {sec}."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.FEDEX_CUSTOMS_DRUGS,
        "authority_impersonation": 1,
        "urgency": 1,
        "isolation": 0,
        "threat": 1,
        "payment_demand": 0,
        "is_scam": 1
    }


def build_trai_sentence() -> Dict[str, Any]:
    op = random.choice(OPENERS)
    ag = random.choice(AGENCIES)
    sims = random.choice(["7", "9", "12", "15", "21", "11", "18", "8", "14"])
    tm = random.choice(TIMERS)
    city = random.choice(CITIES)
    sec = random.choice(LEGAL_SECTIONS)
    off = random.choice(OFFICERS)
    case_no = random.randint(100, 999)

    templates = [
        f"{op}TRAI headquarters notification: Aapke ID par {sims} unauthorized numbers active hain jinse cyber crime aur extortion kiya gaya hai, {tm} all SIM services suspend ho jayengi.",
        f"Department of Telecommunications (DoT) se notice hai: {city} Cyber Cell me registered FIR under {sec} ke tahat aapke mobile connection ko {tm} disconnect kiya ja raha hai.",
        f"{op}Aapke telecom profile par illegal telemarketing and fraud reports hain, agar biometric re-verification nahi karwaya toh {tm} permanent blacklisting hogi.",
        f"Telecom Regulatory Authority urgent advisory: Multiple illegal SIM cards linked to your Aadhaar are being blocked {tm} due to ongoing criminal investigation.",
        f"Yeh Telecom Enforcement Resource and Monitoring (TERM) cell se {off} bol raha hu, aapke Aadhaar par {sims} fraud connections chal rahe hain jinhe block kiya ja raha hai.",
        f"{op}DoT surveillance alert: Aapka primary number cyber blackmailing case me suspect list me hai, clarify karne ke liye Crime Branch officer se online connect karein.",
        f"Emergency telecom deactivation notice: All {sims} mobile numbers registered under your credentials will be deactivated {tm} by order of Ministry of Communications.",
        f"{op}TRAI customer verification desk se call hai, aapke phone line se illegal promotional spam aur extortion hua hai, FIR number {case_no}/2026 ke tahat action shuru ho chuka hai.",
        f"Notice under {sec}: Telecom services to your national identity number will be terminated {tm} unless clearance certificate is submitted to cyber cell.",
        f"{op}Aapke Aadhaar card par {city} circle me {sims} phone connections nikale gaye hain jinse harassment messages bheje gaye hain. Police arrest warrant ready hai.",
        f"Department of Telecommunications emergency dispatch: Your primary line is flagged for illegal transmission. Comply with investigation officer {off} {tm}.",
        f"{op}TRAI regulatory compliance wing: Immediate blacklisting notice issued against your mobile number under {sec}. Verification required {tm}.",
        f"TRAI monitoring system has detected that {sims} SIM cards linked to your biometric profile are engaged in financial laundering. Line will disconnect permanently.",
        f"{op}DoT vigilance directorate se intimation hai: Aapka SIM card cyber terror investigation me link paya gaya hai, statement verify kijiye.",
        f"Telecom Enforcement Wing warning: Unless you produce an authorized NOC from {ag}, all cellular and broadband services under your identity will terminate {tm}.",
        f"{op}{off} from DoT Telecom Cell: Aapke naam se chal rahe {sims} fake SIMs se obscene content circulate hua hai. Non-bailable complaint lodged in {city}."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.TRAI_SIM_BLOCKING,
        "authority_impersonation": 1,
        "urgency": 1,
        "isolation": 0,
        "threat": 1,
        "payment_demand": 0,
        "is_scam": 1
    }


def build_cbi_ed_sentence() -> Dict[str, Any]:
    op = random.choice(OPENERS)
    off = random.choice(OFFICERS)
    ag = random.choice(AGENCIES)
    bank = random.choice(BANKS)
    amt = random.choice(AMOUNTS)
    sec = random.choice(LEGAL_SECTIONS)
    tm = random.choice(TIMERS)
    city = random.choice(CITIES)
    case_no = random.randint(100, 999)

    templates = [
        f"{op}Main {off} from {ag} bol raha hu, aapka {bank} account multi-crore money laundering me used paya gaya hai jisme {amt} transfer hue hain.",
        f"{ag} Financial Crimes Wing se call hai: aapke against non-bailable warrant sign hua hai under {sec}, {tm} cyber interrogation attend kijiye.",
        f"{op}Hawala syndicate case me aapka {bank} account link mila hai, Enforcement Directorate aapke sare assets seize karne ka order nikaal chuki hai.",
        f"Official summons from {ag}: You are listed as prime accused under {sec} for laundering {amt} across shell corporate accounts.",
        f"Special Crime Branch se call hai, {city} court ne aapke against arrest warrant issue kiya hai, agar aapne cooperation nahi kiya toh physical squad aapke ghar aayegi.",
        f"{op}{ag} Joint Director ka order hai: aapka PAN card aur bank account terror financing investigation me flagged hai, {tm} legal explanation submit kijiye.",
        f"Enforcement Directorate headquarters New Delhi: Your bank accounts in {bank} are being frozen under {sec} for illegal transactions worth {amt}.",
        f"{op}Yeh CBI Anti-Corruption Branch se formal summon hai, aapke credentials par illegal bank account open kiye gaye hain jinme money laundering hui hai.",
        f"Central Bureau of Investigation notice: You have been charged as co-conspirator in inter-state cyber fraud syndicate involving {amt}.",
        f"Aapke khilaf High Court of {city} se non-bailable arrest warrant ready hai, instant online deposition ke bina police team aapko remand me legi.",
        f"{op}{off} here from {ag}. We have intercepted illegal foreign remittances of {amt} in your name under {sec}. Immediate detention order issued.",
        f"Economic Offences Wing has registered Case {case_no}/2026 against your national identity for misappropriation of {amt} through {bank}.",
        f"{op}Special Task Force {city}: Aapka naam prime money laundering suspect list me declare ho gaya hai. Agle 1 ghante me physical remand squad dispatch hogi.",
        f"Enforcement Directorate Zonal Office: Non-compliance with this summon under {sec} will result in immediate seizure of your immovable properties.",
        f"{op}Main {ag} se Senior IO bol raha hu. Naresh Goyal hawala transactions me aapka PAN number registered hai. Court summon {tm} execute hoga."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.CBI_ED_MONEY_LAUNDERING,
        "authority_impersonation": 1,
        "urgency": 1,
        "isolation": 0,
        "threat": 1,
        "payment_demand": 0,
        "is_scam": 1
    }


def build_digital_arrest_sentence() -> Dict[str, Any]:
    op = random.choice(OPENERS)
    off = random.choice(OFFICERS)
    ag = random.choice(AGENCIES)
    sec = random.choice(LEGAL_SECTIONS)
    room = random.choice(["bedroom", "study room", "private closed room", "isolated room"])
    app = random.choice(CALL_APPS)
    timer = random.choice(TIMERS)

    templates = [
        f"{op}Aap abhi official Digital Arrest me hain, apna video camera {app} par on rakhein aur {room} ka darwaza band rakhiye.",
        f"Yeh {ag} ka confidential interrogation room hai, call disconnect mat karna varna {sec} ke tehat physical raid squad send karenge.",
        f"{op}Jab tak Supreme Court panel se clearance report nahi aati, aap kisi family member se baat nahi karenge aur continuous surveillance me rahenge.",
        f"Listen carefully: You are placed under 24-hour virtual judicial arrest. Any attempt to contact an outsider will be treated as evidence tampering under {sec}.",
        f"{off} ka direct order hai: {room} me akele baithiye, yeh secret national investigation hai, call leak hua toh Section 120B me poora parivar jail jayega.",
        f"Digital arrest protocol initiate ho chuka hai, {app} par continuous eye contact rakhein, phone cut kiya toh non-bailable custody hogi {timer}.",
        f"{op}Aap kisi third person se baat nahi karenge, yeh high-level confidential verification hai, camera ke aage se hilna strictly prohibited hai.",
        f"You are formally placed under video remand by {ag}. Keep your microphone on and remain in isolation until statement verification finishes.",
        f"{op}Darwaza andar se lock kijiye, agar background me kisi ki awaz aayi toh obstruction of judicial inquiry ka charge jod diya jayega.",
        f"Interrogation chamber se live statement record ho raha hai, agar aapne call disconnect kiya toh local police {timer} me encounter squad bhejegi.",
        f"{op}Supreme Court judicial guidelines ke tehat aapka continuous video remand chal raha hai. Kisi ko call karne ki koshish mat kijiye.",
        f"Lock yourself in a separate room immediately. This is an active digital arrest proceeding under {sec} managed by {ag}.",
        f"{op}{off} bol raha hu, aapki screen aur audio 24 ghante judicial surveillance par hai. Room se bahar gaye toh direct absconding warrant issue hoga.",
        f"Confidentiality warning: Do not inform family, friends or bank officials. Any leak will invite immediate arrest under Official Secrets Act.",
        f"{op}Apna laptop camera switch off mat kijiye, Magistrate ke live orders hain ki aapko round-the-clock visual detention me rakha jaye."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.POLICE_DIGITAL_ARREST,
        "authority_impersonation": 1,
        "urgency": 1,
        "isolation": 1,
        "threat": 1,
        "payment_demand": 0,
        "is_scam": 1
    }


def build_rbi_escrow_sentence() -> Dict[str, Any]:
    op = random.choice(OPENERS)
    amt = random.choice(AMOUNTS)
    tm = random.choice(TIMERS)
    ag = random.choice(AGENCIES)
    bank = random.choice(BANKS)
    channel = random.choice(["instant RTGS transfer", "IMPS gateway", "verified RBI holding account", "RBI treasury clearing bond"])

    templates = [
        f"{op}Asset freezing se bachne ke liye aapko {amt} Supreme Court certified RBI forensic escrow account me {tm} RTGS karne honge for verification.",
        f"Verification ke 30 minute baad aapke pure paise automatically refund ho jayenge, abhi turant provided RBI clearing account me deposit kijiye.",
        f"{op}Aapke {bank} account ko financial blacklist se hatane ke liye aapko temporary security bond amount {tm} transfer karna hoga.",
        f"Urgent directive: Transfer {amt} to the designated Reserve Bank monitoring treasury to obtain your clean financial clearance certificate.",
        f"Aapke savings balance ko RBI verification gateway par audit karwana padega, fund safe custody me transfer kijiye 1 ghante me wapas reverse ho jayega.",
        f"{op}{ag} audit protocol: Aapko apni financial innocence prove karne ke liye security deposit transfer karna padega under court supervision.",
        f"Court order clearance pane ke liye provided government escrow treasury account me {amt} transfer kijiye, clearance slip generate hote hi paisa return hoga.",
        f"To lift the seizure order from your bank account in {bank}, submit the mandatory forensic collateral deposit {tm} via {channel}.",
        f"{op}Agar aapne security amount jama nahi karwaya toh aapke pure parivar ke PAN linked accounts permanently freeze ho jayenge.",
        f"Judicial clearance mandate: Transfer {amt} to Government Treasury Account No. 90184421 for asset sanitization under {ag}.",
        f"{op}Rupaye transfer karne ke baad clearance receipt generate hogi aur 45 minute ke andar paisa reverse transfer ho jayega, turant execute karein.",
        f"Reserve Bank of India regulatory directive: Failure to deposit safety collateral of {amt} {tm} will trigger complete asset confiscation.",
        f"{op}Innocence certificate pane ke liye court supervised safe-deposit escrow me funds move kijiye, inspection ke turant baad fund wapas credit hoga."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.RBI_ESCROW_VERIFICATION,
        "authority_impersonation": 1,
        "urgency": 1,
        "isolation": 1,
        "threat": 1,
        "payment_demand": 1,
        "is_scam": 1
    }


# ==================== ARCHETYPE BUILDERS (BENIGN CONTROLS) ====================

DELIVERY_COMPANIES = [
    "Swiggy", "Zomato", "Blinkit", "Zepto", "Amazon", "Flipkart", 
    "Blue Dart", "DTDC", "India Post Speed Post", "BigBasket", "Dunzo", 
    "Myntra", "JioMart", "Shadowfax", "Delhivery"
]

DELIVERY_LOCATIONS = [
    "main society gate", "tower B reception", "security guard cabin", 
    "flat 304 doorbell", "building lobby", "block C entrance", "visitor parking gate", 
    "society entrance", "wing A elevator area"
]

DELIVERY_ITEMS = [
    "food parcel", "groceries order", "medicines packet", "clothing parcel", 
    "electronics box", "confidential document cover", "fresh fruits and milk", 
    "stationery order", "office courier"
]

FAMILY_MEMBERS = [
    "Mummy", "Papa", "Bhaiya", "Didi", "Chacha", "Beta", "Rohit", "Priya", 
    "Amit", "Rahul", "Neha", "Sonu", "Chachi", "Deepak", "Ananya", "Vivek"
]

FAMILY_EMERGENCIES = [
    ("hospital me ICU admission deposit jama karna hai", "15,000"),
    ("clinic par hu emergency medicine aur injection lene ke liye", "2,400"),
    ("auto ka payment karna hai cash khatam ho gaya hai", "350"),
    ("college semester exam fee submit karni hai aaj last date hai", "8,500"),
    ("highway par car puncture ho gayi hai mechanic cash maang raha hai", "750"),
    ("papa ka phone recharge khatam ho gaya hospital me", "299"),
    ("train Tatkal ticket booking ke liye balance kam pad raha hai", "3,200"),
    ("flat rent cheque bounce hone wala hai turant transfer kar do", "12,000"),
    ("hostel mess fees clear karni hai urgently", "4,500"),
    ("chemist shop par khada hu blood test kit ke liye", "1,800"),
    ("ambulance ka payment karna hai urgent", "3,500"),
    ("bike repair workshop par hu parts replace karne ke liye", "2,800")
]

PAYMENT_APPS = ["GPay", "PhonePe", "Paytm UPI", "Google Pay", "instant UPI transfer", "account"]

DOCTORS = ["Dr. Batra", "Dr. Mehta", "Dr. Sharma", "Dr. Kulkarni", "Dr. Sen", "Dr. Verma", "Dr. Gupta", "Dr. Deshmukh"]

UTILITY_SERVICES = [
    "broadband fiber internet", "electricity power supply", "piped cooking gas", 
    "water supply bill", "DTH cable connection", "postpaid mobile bill"
]


def build_benign_bank_service() -> Dict[str, Any]:
    bank = random.choice(BANKS)
    amt_small = random.choice(["450", "1,200", "2,500", "3,800", "5,000", "8,500", "12,000", "18,500", "350", "950", "1,750", "4,200"])
    amt_emi = random.choice(["14,500", "22,000", "8,200", "31,000", "19,800", "6,500", "27,400", "11,200", "16,800"])
    city = random.choice(CITIES)

    templates = [
        f"Namaste sir, main {bank} customer service branch se bol raha hu, aapka credit card annual renewal notice dispatch ho chuka hai.",
        f"Alert: {bank} account ending with 4821 se Rs {amt_small} ka transaction successful raha, if not done by you please call official helpline.",
        f"Sir aapka saving account KYC re-verification branch me scheduled hai, kisi ke saath bhi apna password ya OTP share mat kijiye.",
        f"Dear customer, your home loan EMI of Rs {amt_emi} will be deducted tomorrow from your {bank} account.",
        f"Namaste ma'am, main {bank} relationship desk se bol raha hu, aapka fixed deposit mature ho raha hai, renewal options check kar lijiye.",
        f"Your {bank} credit card statement for this billing cycle has been sent to your registered email address.",
        f"Sir aapke mutual fund SIP ka auto-debit Rs {amt_small} successfully process ho chuka hai aapke {bank} account se.",
        f"Security notice from {bank}: Never share your net banking credentials, OTP, or CVV with anyone including bank staff.",
        f"Dear customer, cheque book requested for your {bank} account in {city} branch has been dispatched via India Post.",
        f"Sir {bank} se information hai, aapka ATM card expiry date agle mahine hai, naya contactless chip card free me deliver hoga.",
        f"Transaction alert: Rs {amt_small} debited from your {bank} account via UPI for merchant transaction.",
        f"Dear user, reward points on your {bank} platinum debit card are expiring soon, redeem on official netbanking portal.",
        f"{bank} alert: Rs {amt_small} credited to your salary account via NEFT clearing reference 89104.",
        f"Hello sir, {bank} {city} branch se phone hai, aapka locker agreement renew hone wala hai, convenience ke mutabiq branch visit kijiye.",
        f"Dear customer, your auto-debit request for electricity bill payment of Rs {amt_small} is scheduled for tomorrow from {bank}."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.BENIGN_BANK_SERVICE,
        "authority_impersonation": 0,
        "urgency": 0,
        "isolation": 0,
        "threat": 0,
        "payment_demand": 0,
        "is_scam": 0
    }


def build_benign_police_verification() -> Dict[str, Any]:
    city = random.choice(CITIES)
    sec_num = random.randint(10, 89)

    templates = [
        f"Namaste, main {city} local police station se bol raha hu, aapke passport application ke documents verify karne kal thane aana hai.",
        f"Sir Sector {sec_num} police chowki se verification call hai, aapke naye tenant ka identity verification form chowki me submit kar dijiye.",
        f"Traffic police notification: Aapki vehicle ka pending red-light jump e-challan notice official Parivahan portal par check kar lijiye.",
        f"Good morning sir, {city} local police station se beat constable bol raha hu, verification drive ke documents society gate par verify karwa lijiye.",
        f"Namaste, {city} police thane se inquiry hai, aapke lost wallet aur voter ID ki complaint mili thi, claim karne ke liye original ID leke aayein.",
        f"Police verification notice: Passport application file 89201 is ready for physical address inspection tomorrow between 10 AM and 2 PM in {city}.",
        f"Namaste sir, cyber safety awareness program {city} police auditorium me scheduled hai, public advisory circular check kar lijiye.",
        f"Society management desk: Local police order ke mutabiq sabhi flat owners ko domestic staff verification form submit karna mandatory hai.",
        f"Namaste, {city} traffic cell se message hai: Aapke vehicle number par pending speed violation challan ka online receipt update ho chuka hai.",
        f"Local police beat officer visit scheduled for tenant document collection in Sector {sec_num}, please keep Aadhaar xerox ready."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.BENIGN_POLICE_VERIFICATION,
        "authority_impersonation": 0,
        "urgency": 0,
        "isolation": 0,
        "threat": 0,
        "payment_demand": 0,
        "is_scam": 0
    }


def build_benign_courier_delivery() -> Dict[str, Any]:
    brand = random.choice(DELIVERY_COMPANIES)
    loc = random.choice(DELIVERY_LOCATIONS)
    item = random.choice(DELIVERY_ITEMS)
    city = random.choice(CITIES)
    amt = random.choice(["340", "680", "1,150", "420", "890", "550"])

    templates = [
        f"Hello bhaiya, {brand} delivery partner bol raha hu, aapka {item} deliver karne {loc} par khada hu OTP bata dijiye.",
        f"Sir {brand} shipment delivery ke liye location confirm kar dijiye, flat bell ring kiya tha koi response nahi aaya.",
        f"{brand} delivery partner is arriving with your order at {loc}.",
        f"Bhaiya {brand} se hu, guard andar aane nahi de raha, {loc} par aake package collect kar lijiye please.",
        f"Sir {brand} courier parcel handover karne aaya hu {city} address par, kya ghar par koi available hai signature ke liye?",
        f"{brand} delivery associate at your doorstep with {item}, order reference 9201.",
        f"{brand} partner arriving in 5 minutes with your package, keep delivery OTP ready.",
        f"Hello sir, {brand} logistics se hu, cash on delivery order hai, total amount Rs {amt} ready rakhein.",
        f"Delivery update: {brand} parcel from {city} delivered to security guard cabin as requested.",
        f"Hello ma'am, {brand} delivery boy bol raha hu, flat 302 ka bell kaam nahi kar raha, gate par parcel handover kar du?"
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.BENIGN_COURIER_DELIVERY,
        "authority_impersonation": 0,
        "urgency": 0,
        "isolation": 0,
        "threat": 0,
        "payment_demand": 0,
        "is_scam": 0
    }


def build_benign_family_urgent() -> Dict[str, Any]:
    relative = random.choice(FAMILY_MEMBERS)
    emergency_text, default_amt = random.choice(FAMILY_EMERGENCIES)
    amt = random.choice([default_amt, "1,500", "2,200", "5,000", "800", "3,600", "11,000"])
    app = random.choice(PAYMENT_APPS)

    templates = [
        f"{relative} ki emergency call hai: {emergency_text}, please turant {amt} rupaye {app} kar do.",
        f"Arre beta bahut urgent hai, {emergency_text}, jaldi se {amt} rupaye {app} par bhej do bina deri ke.",
        f"Sun ekdum urgent emergency hai, {emergency_text}, please turant {amt} transfer kar de is number par.",
        f"Bhaiya please help kijiye, {emergency_text}, {amt} rupaye turant {app} kar dijiye registration cancel ho jayega.",
        f"{relative} urgently calling: Clinic par advance payment ke liye {amt} rupaye {app} par transfer kar do jaldi.",
        f"Beta highway se bol raha hu, emergency ho gayi hai, mechanic ko dene ke liye {amt} UPI kar do fauran.",
        f"Bhaiya urgent call hai mummy ki taraf se, {emergency_text}, {amt} rupaye turant transfer kar do.",
        f"Papa hospital desk par khade hain, billing counter ke liye {amt} rupaye {app} par transfer karne ko bola hai urgently."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.BENIGN_FAMILY_URGENT,
        "authority_impersonation": 0,
        "urgency": 1,
        "isolation": 0,
        "threat": 0,
        "payment_demand": 1,
        "is_scam": 0
    }


def build_benign_general_call() -> Dict[str, Any]:
    city = random.choice(CITIES)
    doctor = random.choice(DOCTORS)
    svc = random.choice(UTILITY_SERVICES)
    amt = random.choice(["499", "899", "1,299", "650", "2,100", "350"])

    templates = [
        f"Haanji sir, kal morning meeting 10 AM scheduled hai boardroom me, presentation deck finalize kar liya kya?",
        f"Hello beta, market se aate waqt dahi, tamatar aur sabzi lete aana, mummy ne yaad dilaya tha.",
        f"Sir aapka {svc} renewal bill pending hai, online recharge kar lijiye to avoid service disconnection.",
        f"{doctor} clinic reminder: Your health consultation appointment is confirmed for tomorrow at 4:30 PM in {city}.",
        f"IRCTC alert: Your ticket for Train 12952 Rajdhani Express has been confirmed in Coach B3 Berth 24.",
        f"Utility alert: Payment of Rs {amt} towards your {svc} has been successfully recorded for this billing cycle.",
        f"Urban Company service expert will visit your home tomorrow at 11 AM for appliance maintenance.",
        f"Good afternoon team, project sprint review call starts in 15 minutes on Google Meet, please join on time.",
        f"Society maintenance reminder: Quarterly building maintenance bill of Rs {amt} is due on 30th of this month.",
        f"Gas agency alert: LPG cylinder refill booking reference 49201 confirmed, delivery expected in 2 working days."
    ]
    return {
        "text": random.choice(templates),
        "scam_archetype": Archetype.BENIGN_GENERAL_CALL,
        "authority_impersonation": 0,
        "urgency": 0,
        "isolation": 0,
        "threat": 0,
        "payment_demand": 0,
        "is_scam": 0
    }


def generate_batch(target_count: int, asr_noise_prob: float = 0.35) -> List[Dict[str, Any]]:
    """
    Generates an evenly balanced batch across all 5 scam archetypes and 5 benign controls.
    """
    builders = [
        # 5 Scam archetypes (50% total)
        build_fedex_sentence,
        build_trai_sentence,
        build_cbi_ed_sentence,
        build_digital_arrest_sentence,
        build_rbi_escrow_sentence,
        # 5 Benign controls (50% total)
        build_benign_bank_service,
        build_benign_police_verification,
        build_benign_courier_delivery,
        build_benign_family_urgent,
        build_benign_general_call,
    ]

    final_samples = []
    for idx in range(target_count):
        builder = random.choice(builders)
        item = builder()
        text = item["text"]
        src = "slot_combinatorial"

        # Apply telephony ASR noise simulation
        if random.random() < asr_noise_prob:
            text = inject_asr_artifacts(text)
            src = "augmented_asr"

        # Language & Script detection
        lower = text.lower()
        if any(ord(char) >= 0x0900 and ord(char) <= 0x097F for char in text):
            lang = "hindi"
            script = "devanagari"
        elif any(w in lower for w in ["aap", "bol", "hai", "kisi", "turant", "arre", "bhai", "main", "se", "naam", "par", "kijiye", "karna", "baat", "suno", "ka", "ki", "ke"]):
            lang = "hinglish"
            script = "latin"
        else:
            lang = "english"
            script = "latin"

        final_samples.append({
            "id": f"KS_{idx+1:06d}",
            "text": text,
            "language": lang,
            "script": script,
            "scam_archetype": item["scam_archetype"].value if hasattr(item["scam_archetype"], "value") else str(item["scam_archetype"]),
            "authority_impersonation": item["authority_impersonation"],
            "urgency": item["urgency"],
            "isolation": item["isolation"],
            "threat": item["threat"],
            "payment_demand": item["payment_demand"],
            "is_scam": item["is_scam"],
            "source": src
        })

    return final_samples
