"use strict";

/* ==========================================
   MANASEVA AI — FRONTEND CONTROLLER
========================================== */

const $ = id => document.getElementById(id);

const pageLoader = $("pageLoader");
const dotCanvas = $("dotCanvas");

const homeSection = $("homeSection");
const trackingSection = $("trackingSection");

const micButton = $("micButton");
const voiceStatus = $("voiceStatus");
const voiceHint = $("voiceHint");
const waveform = $("waveform");

const languageSelect = $("languageSelect");
const transcriptSection = $("transcriptSection");
const complaintText = $("complaintText");

const analyzeButton = $("analyzeButton");
const conversationSection = $("conversationSection");
const conversationMessages = $("conversationMessages");
const conversationActions = $("conversationActions");

const detailsSection = $("detailsSection");
const reviewSection = $("reviewSection");

const nameInput = $("name");
const categoryInput = $("category");
const addressHouseInput = $("addressHouse");
const addressStreetInput = $("addressStreet");
const locationInput = $("location"); // Village / Town / Area
const addressMandalInput = $("addressMandal");
const addressDistrictInput = $("addressDistrict");
const addressPincodeInput = $("addressPincode");
const durationInput = $("duration");

const reviewButton = $("reviewButton");
const reviewName = $("reviewName");
const reviewCategory = $("reviewCategory");
const reviewDescription = $("reviewDescription");
const reviewLocation = $("reviewLocation");
const reviewDuration = $("reviewDuration");

const registerButton = $("registerButton");
const editComplaintButton = $("editComplaintButton");

const successSection = $("successSection");
const trackingId = $("trackingId");
const newComplaintButton = $("newComplaintButton");

const homeNav = $("homeNav");
const trackNav = $("trackNav");
const trackingInput = $("trackingInput");
const lookupButton = $("lookupButton");
const trackingResult = $("trackingResult");

let recognition = null;
let isListening = false;
let shouldKeepListening = false;
let restartTimer = null;

let savedTranscript = "";
let sessionFinalTranscript = "";
let sessionInterimTranscript = "";

let detectedLanguage = "te-IN";
let currentComplaint = null;

/* ==========================================
   LANGUAGE MESSAGES
========================================== */

const messages = {
    "en-IN": {
        ready: "Ready to listen",
        hint: "Tap the microphone to speak",
        listening: "Listening...",
        listeningHint: "Speak naturally. Tap again when finished.",
        captured: "Speech captured",
        capturedHint: "Review your complaint and continue.",
        processing: "Understanding your complaint...",
        understood: "Complaint understood",
        details: "Please complete the remaining details.",
        categoryFound: "Your complaint appears to be about",
        categoryUnknown: "We could not identify the category. Please select it manually.",
        success: "Your demo complaint has been saved.",
        error: "Unable to register your complaint. Please try again.",
        noTracking: "Please enter a tracking ID.",
        notFound: "No complaint was found with that tracking ID.",
        trackingError: "Unable to retrieve the complaint. Please try again.",
        enterName: "Please enter your name.",
        enterLocation: "Please enter your village, town, or area.",
        enterDuration: "Enter how long the problem has existed. This is optional.",
        continue: "Continue to details"
    },

    "te-IN": {
        ready: "సిద్ధంగా ఉంది",
        hint: "మాట్లాడటానికి మైక్రోఫోన్‌ను నొక్కండి",
        listening: "వింటున్నాను...",
        listeningHint: "సహజంగా మాట్లాడండి. పూర్తయ్యాక మళ్లీ నొక్కండి.",
        captured: "మీ మాటలు నమోదు అయ్యాయి",
        capturedHint: "మీ ఫిర్యాదును పరిశీలించి కొనసాగించండి.",
        processing: "మీ ఫిర్యాదును అర్థం చేసుకుంటున్నాను...",
        understood: "ఫిర్యాదు అర్థమైంది",
        details: "దయచేసి మిగిలిన వివరాలను నమోదు చేయండి.",
        categoryFound: "మీ ఫిర్యాదు ఈ విభాగానికి సంబంధించినది:",
        categoryUnknown: "విభాగాన్ని గుర్తించలేకపోయాము. దయచేసి ఎంచుకోండి.",
        success: "మీ ఫిర్యాదు నమూనా విజయవంతంగా భద్రపరచబడింది.",
        error: "ఫిర్యాదును నమోదు చేయలేకపోయాము. మళ్లీ ప్రయత్నించండి.",
        noTracking: "దయచేసి ట్రాకింగ్ ఐడీ నమోదు చేయండి.",
        notFound: "ఈ ట్రాకింగ్ ఐడీతో ఫిర్యాదు కనుగొనబడలేదు.",
        trackingError: "ఫిర్యాదు వివరాలను పొందలేకపోయాము. మళ్లీ ప్రయత్నించండి.",
        enterName: "మీ పేరు నమోదు చేయండి.",
        enterLocation: "మీ గ్రామం, పట్టణం లేదా ప్రాంతం పేరు నమోదు చేయండి.",
        enterDuration: "సమస్య ఎప్పటి నుంచి ఉందో నమోదు చేయండి. ఇది ఐచ్ఛికం.",
        continue: "వివరాలు నమోదు చేయండి"
    },

    "te-Latn": {
        ready: "Ready ga undi",
        hint: "Matladataniki microphone ni press cheyyandi",
        listening: "Listening...",
        listeningHint: "Sahajanga matladandi. Complete ayyaka malli press cheyyandi.",
        captured: "Mee voice capture ayyindi",
        capturedHint: "Mee complaint ni review chesi continue cheyyandi.",
        processing: "Mee complaint ni understand chestunnanu...",
        understood: "Complaint ardham ayyindi",
        details: "Dayachesi migilina details enter cheyyandi.",
        categoryFound: "Mee complaint ee category ki sambandhinchindi:",
        categoryUnknown: "Category identify cheyalekapoyamu. Dayachesi manually select cheyyandi.",
        success: "Mee demo complaint successfully save ayyindi.",
        error: "Complaint register cheyalekapoyamu. Malli try cheyyandi.",
        noTracking: "Dayachesi tracking ID enter cheyyandi.",
        notFound: "Ee tracking ID tho complaint dorakaledu.",
        trackingError: "Complaint details retrieve cheyalekapoyamu.",
        enterName: "Mee peru enter cheyyandi.",
        enterLocation: "Mee village, town leda area peru enter cheyyandi.",
        enterDuration: "Ee problem enni rojula nunchi undho enter cheyyandi. Idi optional.",
        continue: "Details ki continue cheyyandi"
    }
};

function cleanText(value) {
    return String(value || "").replace(/\s+/g, " ").trim();
}

/* ==========================================
   LANGUAGE DETECTION
========================================== */

function isRomanizedTelugu(text) {
    const patterns = [
        /\bna\s+peru\b/i,
        /\bnaa\s+peru\b/i,
        /\bnenu\b/i,
        /\bmemu\b/i,
        /\bmaaku\b/i,
        /\bmaku\b/i,
        /\bmaadi\b/i,
        /\bmaa\b/i,
        /\bundhi\b/i,
        /\bundi\b/i,
        /\bled(u|hu)\b/i,
        /\braaledu\b/i,
        /\bravatledu\b/i,
        /\buntanu\b/i,
        /\buntunnanu\b/i,
        /\bnunchi\b/i,
        /\bkosam\b/i,
        /\benti\b/i,
        /\bemiti\b/i,
        /\bvundi\b/i,
        /\bcheppandi\b/i,
        /\bkaavali\b/i
    ];

    return patterns.some(pattern => pattern.test(text));
}

function getLanguage(text = "") {
    if (/[\u0C00-\u0C7F]/.test(text)) {
        return "te-IN";
    }

    if (isRomanizedTelugu(text)) {
        return "te-Latn";
    }

    return languageSelect.value || "te-IN";
}

function getMessages() {
    return messages[detectedLanguage] || messages["te-IN"];
}

/* ==========================================
   PAGE AND NAVIGATION
========================================== */

window.addEventListener("load", () => {
    if (pageLoader) {
        setTimeout(() => pageLoader.classList.add("loaded"), 400);
    }
});

function hideHomePanels() {
    transcriptSection.hidden = true;
    conversationSection.hidden = true;
    detailsSection.hidden = true;
    reviewSection.hidden = true;
    successSection.hidden = true;

    document.querySelector(".welcome-section").hidden = false;
    document.querySelector(".voice-section").hidden = false;
    document.querySelector(".language-section").hidden = false;
}

function showHome() {
    stopListening();

    trackingSection.hidden = true;
    homeSection.hidden = false;

    hideHomePanels();

    setVoiceState("idle", getMessages().ready, getMessages().hint);

    window.scrollTo({ top: 0, behavior: "smooth" });
}

function showTracking() {
    stopListening();

    homeSection.hidden = true;
    trackingSection.hidden = false;

    trackingResult.hidden = true;
    trackingInput.value = "";

    window.scrollTo({ top: 0, behavior: "smooth" });
}

homeNav.addEventListener("click", showHome);
trackNav.addEventListener("click", showTracking);

/* ==========================================
   VOICE STATES
========================================== */

function setVoiceState(state, message, hint) {
    voiceStatus.textContent = message;
    voiceHint.textContent = hint;

    waveform.classList.toggle(
        "active",
        ["listening", "speaking", "thinking"].includes(state)
    );

    waveform.classList.toggle("thinking", state === "thinking");
    micButton.classList.toggle("listening", state === "listening");

    micButton.setAttribute(
        "aria-label",
        state === "listening" ? "Stop voice input" : "Start voice input"
    );
}

let speechPrepared = false;

function getSpeechLanguage(language) {
    // Romanized Telugu is spoken using the available Telugu voice.
    return language === "te-Latn" ? "te-IN" : language;
}

function selectSpeechVoice(language) {
    const voices = window.speechSynthesis.getVoices();
    const targetLanguage = getSpeechLanguage(language).toLowerCase();

    // Prefer an exact language match (for example, te-IN or en-IN).
    const exactVoice = voices.find(
        voice => voice.lang.toLowerCase() === targetLanguage
    );

    if (exactVoice) return exactVoice;

    // Fall back to another voice in the same language family.
    const languageCode = targetLanguage.split("-")[0];

    return voices.find(
        voice => voice.lang.toLowerCase().startsWith(`${languageCode}-`)
    ) || null;
}

function prepareSpeech() {
    if (!("speechSynthesis" in window) || speechPrepared) return;

    const synthesis = window.speechSynthesis;

    // Request the voice list early; some browsers populate it asynchronously.
    synthesis.getVoices();
    synthesis.resume();

    // Prime speech synthesis during a real user interaction. This helps avoid
    // the confirmation speech being blocked after the registration fetch.
    const primer = new SpeechSynthesisUtterance(" ");
    primer.lang = getSpeechLanguage(detectedLanguage);
    primer.volume = 0;
    primer.rate = 10;

    try {
        synthesis.speak(primer);
        speechPrepared = true;
    } catch (error) {
        console.warn("Speech preparation failed:", error);
            }
}

function speak(message, language = detectedLanguage) {
    if (!("speechSynthesis" in window)) {
        console.warn("Speech synthesis is not supported in this browser.");
        return;
    }

    const synthesis = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(message);
    const speechLanguage = getSpeechLanguage(language);

    synthesis.cancel();
    synthesis.resume();

    utterance.lang = speechLanguage;
    utterance.rate = 0.9;

    const selectedVoice = selectSpeechVoice(language);
    if (selectedVoice) {
        utterance.voice = selectedVoice;
    }

    utterance.onstart = () => {
        setVoiceState(
            "speaking",
            language === "en-IN" ? "Speaking..." : "మాట్లాడుతున్నాను...",
            ""
        );
    };

    utterance.onend = () => {
        if (!isListening) {
            setVoiceState("idle", getMessages().ready, getMessages().hint);
        }
    };

    utterance.onerror = event => {
        console.error("Confirmation speech error:", event.error);

        if (!isListening) {
            setVoiceState("idle", getMessages().ready, getMessages().hint);
        }
    };

    // Speak even if the browser has not finished loading its voice list.
    synthesis.speak(utterance);
}

// Prepare the speech engine on the citizen's first interaction, while the
// browser still has a direct user-gesture context.
document.addEventListener("pointerdown", prepareSpeech, {
    once: true,
    capture: true
});

document.addEventListener("keydown", prepareSpeech, {
    once: true,
    capture: true
});

/* ==========================================
   SPEECH RECOGNITION
========================================== */

const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
    recognition = new SpeechRecognition();

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = languageSelect.value || "te-IN";

    recognition.onstart = () => {
        isListening = true;

        setVoiceState(
            "listening",
            getMessages().listening,
            getMessages().listeningHint
        );
    };

    recognition.onresult = event => {
        const finalParts = [];
        const interimParts = [];

        for (let i = 0; i < event.results.length; i++) {
            const result = event.results[i];
            const value = result[0].transcript.trim();

            if (!value) continue;

            if (result.isFinal) {
                finalParts.push(value);
            } else {
                interimParts.push(value);
            }
        }

        sessionFinalTranscript = finalParts.join(" ");
        sessionInterimTranscript = interimParts.join(" ");

        complaintText.value = cleanText([
            savedTranscript,
            sessionFinalTranscript,
            sessionInterimTranscript
        ].filter(Boolean).join(" "));

        transcriptSection.hidden = false;
    };

    recognition.onerror = event => {
        console.error("Speech recognition error:", event.error);

        if (
            ["not-allowed", "service-not-allowed", "audio-capture"].includes(event.error)
        ) {
            stopListening();

            const errors = {
                "not-allowed": "Please allow microphone access.",
                "service-not-allowed": "Speech recognition is unavailable.",
                "audio-capture": "No working microphone was detected."
            };

            setVoiceState("idle", "Voice input unavailable", errors[event.error]);
        }
    };

    recognition.onend = () => {
        isListening = false;

        if (sessionFinalTranscript.trim()) {
            savedTranscript = cleanText(
                [savedTranscript, sessionFinalTranscript].filter(Boolean).join(" ")
            );
        }

        sessionFinalTranscript = "";
        sessionInterimTranscript = "";

        complaintText.value = savedTranscript;

        if (shouldKeepListening) {
            clearTimeout(restartTimer);

            restartTimer = setTimeout(() => {
                if (!shouldKeepListening || isListening) return;

                try {
                    recognition.start();
                } catch (error) {
                    console.warn("Recognition restart:", error.message);
                }
            }, 600);

            return;
        }

        setVoiceState(
            "idle",
            savedTranscript ? getMessages().captured : getMessages().ready,
            savedTranscript ? getMessages().capturedHint : getMessages().hint
        );
    };

} else {
    console.warn("Speech recognition is not supported.");

    setVoiceState(
        "idle",
        "Voice recognition unavailable",
        "Please type your complaint instead."
    );
}

function stopListening() {
    shouldKeepListening = false;

    clearTimeout(restartTimer);

    if (recognition && isListening) {
        try {
            recognition.stop();
        } catch (error) {
            console.warn(error.message);
        }
    }

    isListening = false;
}

micButton.addEventListener("click", () => {
    if (!recognition) {
        alert("Voice recognition is unavailable. Please type your complaint instead.");
        return;
    }

    if (shouldKeepListening) {
        stopListening();
        return;
    }

    window.speechSynthesis?.cancel();

    savedTranscript = "";
    sessionFinalTranscript = "";
    sessionInterimTranscript = "";

    complaintText.value = "";
    transcriptSection.hidden = false;

    recognition.lang = languageSelect.value || "te-IN";

    shouldKeepListening = true;

    try {
        recognition.start();
    } catch (error) {
        stopListening();

        console.error("Microphone error:", error);

        setVoiceState("idle", "Unable to start microphone", "Please try again.");
    }
});

languageSelect.addEventListener("change", () => {
    if (shouldKeepListening) stopListening();

    if (recognition) {
        recognition.lang = languageSelect.value;
    }

    detectedLanguage = languageSelect.value;

    setVoiceState("idle", getMessages().ready, getMessages().hint);
});

/* ==========================================
   CATEGORY DETECTION
========================================== */

const categoryKeywords = {
    "Streetlights": [
        "streetlight", "street light", "street lights", "street lamp",
        "veedhi deepam", "veedhi deepalu", "veedhi light",
        "వీధి దీపాలు", "వీధి లైట్లు", "వీధి దీపం"
    ],

    "Water Supply": [
        "water supply", "water problem", "no water", "drinking water",
        "tap water", "water shortage", "water not coming",
        "pipeline leakage", "neellu", "neeru", "neellu levu",
        "నీళ్లు", "నీరు", "తాగునీరు", "మంచినీళ్లు",
        "నీటి సరఫరా", "పైప్ లీకేజ్"
    ],

    "Electricity": [
        "electricity", "electric problem", "power cut", "power outage",
        "no power", "no current", "current problem", "current not coming",
        "power supply", "karent", "current ravatledu", "karentu",
        "current ledu", "power ledu", "విద్యుత్", "కరెంట్",
        "కరెంటు", "పవర్ కట్", "విద్యుత్ సమస్య", "కరెంట్ రావడం లేదు"
    ],

    "Drainage": [
        "drainage", "drain problem", "drain overflow", "sewage",
        "sewer", "blocked drain", "wastewater", "murugu",
        "murugu kaluva", "మురుగు", "మురుగు కాలువ", "డ్రైనేజీ",
        "కాలువ పొంగుతోంది", "మురుగు నీరు"
    ],

    "Garbage and Sanitation": [
        "garbage", "garbage collection", "waste collection", "dustbin",
        "trash", "rubbish", "dirty area", "sanitation",
        "chetta", "చెత్త", "చెత్త సేకరణ", "చెత్త తీసుకెళ్లడం లేదు",
        "పరిశుభ్రత"
    ],

    "Roads": [
        "road", "roads", "pothole", "potholes", "road damage",
        "damaged road", "broken road", "road repair", "bad road",
        "guntalu", "veedhi road", "రోడ్డు", "రహదారి", "గుంతలు",
        "రోడ్డు పాడైంది", "రోడ్డు మరమ్మత్తు"
    ],

    "Pension": [
        "pension", "pension delay", "pension not received",
        "old age pension", "widow pension", "pension ravatledu",
        "pension raledu", "పెన్షన్", "వృద్ధాప్య పెన్షన్",
        "పెన్షన్ రావడం లేదు", "పెన్షన్ ఆలస్యం"
    ],

    "Ration Card": [
        "ration", "ration card", "ration problem", "ration not received",
        "ration shop", "rice not received", "ration card correction",
        "రేషన్", "రేషన్ కార్డు", "రేషన్ సమస్య", "రేషన్ బియ్యం",
        "రేషన్ కార్డు సవరణ"
    ]
};

function detectCategory(text) {
    const normalized = text.toLowerCase().replace(/[.,!?;:]/g, " ");

    const priority = [
        "Streetlights",
        "Water Supply",
        "Electricity",
        "Drainage",
        "Garbage and Sanitation",
        "Pension",
        "Ration Card",
        "Roads"
    ];
        for (const category of priority) {
        for (const keyword of categoryKeywords[category]) {
            if (normalized.includes(keyword.toLowerCase())) {
                return category;
            }
        }
    }

    return "Other";
}

/* ==========================================
   NAME EXTRACTION
========================================== */

function extractName(text) {
    const patterns = [
        /\bna(?:a)?\s+peru\s+([a-z]+)(?=\s+(?:nenu|memu|maa|maaku|maku|untanu|untunnanu)\b|[,.!?]|$)/i,

        /\bmy name is\s+([a-z]+(?:\s+[a-z]+){0,2})/i,

        /\bi am\s+([a-z]+)(?=\s+(?:and|from|in|live|stay)\b|[,.!?]|$)/i,

        /\bthis is\s+([a-z]+)(?=[,.!?]|$)/i,

        /నా\s*పేరు\s+([\u0C00-\u0C7F]+)/,

        /\bnaa\s+peru\s+([a-z]+)/i,

        /\bna\s+peru\s+([a-z]+)/i
    ];

    for (const pattern of patterns) {
            const match = text.match(pattern);

        if (match?.[1]) {
            return cleanText(match[1]).replace(/[.,!?;:]+$/, "");
        }
    }

    return "";
}

/* ==========================================
   LOCATION EXTRACTION
========================================== */

function extractLocation(text) {
    const patterns = [
        /మా\s*(?:గ్రామం|ఊరు|పల్లె|మండలం|పట్టణం|నగరం|వీధి|ప్రాంతం|ఏరియా)\s*(?:పేరు)?\s*[:\-]?\s*([^,.!?।\n]+)/,

        /మాది\s+([^,.!?।\n]+)/,

        /నేను\s+([^,.!?।\n]+?)\s*(?:లో|లొ)\s*(?:ఉంటున్నాను|ఉంటాను|నివసిస్తున్నాను)/,

        /([\u0C00-\u0C7F]{2,})లో\s*(?:ఉంటున్నాను|ఉంటాము|ఉంటాను|ఉంది)/,

        /([\u0C00-\u0C7F]{2,})\s*(?:దగ్గర|వద్ద)/,

        /ఈ\s+([\u0C00-\u0C7F]{2,})/,

        /మా\s+ఇల్లు\s+([^,.!?।\n]+)/,

        // Romanized Telugu
        /\bmaadi\s+([a-z][a-z\s]{1,40}?)(?=\s+(?:lo|nunchi|daggara|undhi|undi|problem|issue)\b|[,.!?]|$)/i,

        /\bmaa\s+(?:village|ooru|town|city|area)\s+([a-z][a-z\s]{1,40}?)(?=\s+(?:lo|nunchi|undhi|undi)\b|[,.!?]|$)/i,

        /\b(?:nenu|memu)\s+([a-z][a-z\s]{1,40}?)\s+lo\b/i,

        // English
        /\b(?:my location is|my village is|my town is|my city is|my area is|location is|village is|town is|city is|area is)\s+([^,.!?]+)/i,

        /\b(?:i live in|i am from|we live in|our village is|our town is)\s+([^,.!?]+)/i,

        /\b(?:near|at|in)\s+([a-z][a-z\s]{1,40}?)(?=\s+(?:for|since|from|because|and|water|electricity|drainage|problem|issue|has|have|is|are|there)|[,.!?]|$)/i
    ];

    const stopWords = new Set([
        "the", "my", "our", "this", "that", "there", "near",
        "problem", "issue", "street", "village", "town", "city",
        "undhi", "undi", "nunchi", "problem", "issue"
    ]);

    for (const pattern of patterns) {
        const match = text.match(pattern);

        if (!match?.[1]) continue;

        let value = cleanText(match[1])
            .replace(/^(ఈ|మా|మాది)\s*/, "")
            .replace(/[.,!?;:।]+$/, "");

        const words = value.split(" ");

        while (
            words.length &&
            stopWords.has(words[words.length - 1].toLowerCase())
        ) {
            words.pop();
        }

        value = cleanText(words.join(" "));

        if (value.length >= 2) {
            return value.slice(0, 200);
        }
    }

    return "";
}

/* ==========================================
   DURATION EXTRACTION
========================================== */

function extractDuration(text) {
    const patterns = [
        /\b(?:for the last|for|since|from)\s+(\d+\s*(?:days?|weeks?|months?|years?|hours?))\b/i,

        /\b(\d+\s*(?:days?|weeks?|months?|years?|hours?))\b/i,

        /\b(gata\s+\w+\s+(?:rojul(?:u)?|vaar(?:am|alu)?|nel(?:a|alu)?))\b/i,

        /\b(oka\s+(?:vaaram|nela|roju))\b/i,

        /\b(one\s+(?:week|month|day|year))\b/i,

        /\b(two\s+weeks|three\s+weeks|two\s+months|three\s+months)\b/i,

        /\b(\d+\s*(?:rojulu|vaaralu|nelalu|samvatsaralu))\b/i,

        /\b(one month|one week|one day|one year)\b/i,

        /(గత\s*[\u0C00-\u0C7F]+\s*(?:రోజులుగా|రోజులు|వారాలుగా|వారాలు|నెలలుగా|నెలలు|సంవత్సరాలుగా))/,

        /(ఒక\s*(?:వారం|నెల|రోజు|సంవత్సరం))/,

        /([\u0C00-\u0C7F]+\s*(?:రోజులుగా|రోజులు|వారాలుగా|వారాలు|నెలలుగా|నెలలు|సంవత్సరాలుగా))/,

        /(వన్\s*(?:మంత్|వీక్|డే|ఇయర్))/
    ];

    for (const pattern of patterns) {
        const match = text.match(pattern);

        if (match) {
            return cleanText(match[1] || match[0]);
        }
    }

    const numberWords = {
        "ఒక": "1",
        "రెండు": "2",
        "మూడు": "3",
        "నాలుగు": "4",
        "ఐదు": "5",
        "one": "1",
        "two": "2",
        "three": "3",
        "four": "4",
        "five": "5",
        "oka": "1",
        "rendu": "2",
        "moodu": "3"
    };

    const unitPatterns = [
        { regex: /(రోజు|రోజులు|రోజులుగా|roju|rojulu)/i, unit: "days" },
        { regex: /(వారం|వారాలు|వారాలుగా|vaaram|vaaralu)/i, unit: "weeks" },
        { regex: /(నెల|నెలలు|నెలలుగా|nela|nelalu|month|months|మంత్)/i, unit: "months" },
        { regex: /(సంవత్సరం|సంవత్సరాలు|years?|samvatsaram)/i, unit: "years" }
    ];

    const words = text.split(/\s+/);

    for (let i = 0; i < words.length; i++) {
        const number = numberWords[words[i].toLowerCase()];

        if (!number) continue;

        const nearby = words.slice(i, i + 5).join(" ");

        for (const item of unitPatterns) {
            if (item.regex.test(nearby)) {
                return `${number} ${item.unit}`;
            }
        }
    }

    return "";
}

/* ==========================================
   VALIDATION
========================================== */

function hasMeaningfulText(value) {
    return Boolean(value && /[\p{L}]/u.test(value));
}

function getCompleteAddress() {
    const parts = [];
    const house = cleanText(addressHouseInput.value);
    const street = cleanText(addressStreetInput.value);
    const area = cleanText(locationInput.value);
    const mandal = cleanText(addressMandalInput.value);
    const district = cleanText(addressDistrictInput.value);
    const pincode = cleanText(addressPincodeInput.value);

    if (house) parts.push(`H.No. ${house}`);
    if (street) parts.push(street);
    if (area) parts.push(area);
    if (mandal) parts.push(`${mandal} Mandal`);
    if (district) parts.push(`${district} District`);
    if (pincode) parts.push(`PIN ${pincode}`);

    return parts.join(", ");
}

function validateAddressFields() {
    if (!hasMeaningfulText(addressStreetInput.value)) {
        return "Please enter the Street / Road name.";
    }

    if (!hasMeaningfulText(locationInput.value)) {
        return "Please enter the Village / Town / Area.";
    }

    if (!/^\d{6}$/.test(cleanText(addressPincodeInput.value))) {
        return "Please enter a valid 6-digit PIN code.";
    }

    return "";
}

function clearAddressFields() {
    addressHouseInput.value = "";
    addressStreetInput.value = "";
    locationInput.value = "";
    addressMandalInput.value = "";
    addressDistrictInput.value = "";
    addressPincodeInput.value = "";
}

function validateComplaint(complaint) {
    if (!hasMeaningfulText(complaint.name)) return "Please enter a valid name.";

    if (!complaint.category) return "Please select a complaint category.";

    if (!hasMeaningfulText(complaint.description)) return "Please enter a complaint description.";

    if (!hasMeaningfulText(complaint.location)) return "Please enter a valid problem address.";

    if (complaint.name.length > 100) return "Your name is too long.";

    if (complaint.description.length > 2000) return "Your complaint description is too long.";

    if (complaint.location.length > 200) return "Your location is too long.";

    if (complaint.duration.length > 100) return "Your duration is too long.";

    return "";
}

/* ==========================================
   CONVERSATION
========================================== */

function addConversationMessage(message) {
    const item = document.createElement("div");

    item.textContent = message;

    conversationMessages.appendChild(item);
}

/* ==========================================
   ANALYZE COMPLAINT
========================================== */

analyzeButton.addEventListener("click", () => {
    const description = cleanText(complaintText.value);

    if (!hasMeaningfulText(description)) {
        alert("Please speak or type a meaningful complaint first.");
        return;
    }

    stopListening();

    detectedLanguage = getLanguage(description);

    setVoiceState("thinking", getMessages().processing, "");

    const detectedCategory = detectCategory(description);
    const detectedName = extractName(description);
    const detectedLocation = extractLocation(description);
    const detectedDuration = extractDuration(description);

    nameInput.value = detectedName;
    categoryInput.value = detectedCategory;
    // The problem address is entered manually in the details form.
    clearAddressFields();
    durationInput.value = detectedDuration;

    currentComplaint = null;

    console.log("Complaint analysis:", {
        description,
        detectedLanguage,
        detectedName,
        detectedCategory,
        detectedLocation,
        detectedDuration
    });

    conversationMessages.replaceChildren();
    conversationActions.replaceChildren();
        if (detectedCategory === "Other") {
        addConversationMessage(getMessages().categoryUnknown);
    } else {
        addConversationMessage(
            `${getMessages().categoryFound} ${detectedCategory}`
        );
    }

    if (!detectedName) {
        addConversationMessage(getMessages().enterName);
    }

    if (!detectedDuration) {
                addConversationMessage(getMessages().enterDuration);
    }

    const continueButton = document.createElement("button");

    continueButton.type = "button";
    continueButton.textContent = getMessages().continue;

    continueButton.addEventListener("click", () => {
        conversationSection.hidden = true;
        detailsSection.hidden = false;

        setVoiceState(
            "idle",
            getMessages().understood,
            getMessages().details
        );

        detailsSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    conversationActions.appendChild(continueButton);

    document.querySelector(".welcome-section").hidden = true;
    document.querySelector(".voice-section").hidden = true;
    document.querySelector(".language-section").hidden = true;

    transcriptSection.hidden = true;
    conversationSection.hidden = false;

    setVoiceState(
        "idle",
        getMessages().understood,
        getMessages().details
    );

    conversationSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

/* ==========================================
   REVIEW COMPLAINT
========================================== */

reviewButton.addEventListener("click", () => {
    const addressError = validateAddressFields();

    if (addressError) {
        alert(addressError);
        return;
    }

    const complaint = {
        name: cleanText(nameInput.value),
        category: categoryInput.value,
        description: cleanText(complaintText.value),
        location: getCompleteAddress(),
        duration: cleanText(durationInput.value) || "Not specified"
    };

    const error = validateComplaint(complaint);

    if (error) {
        alert(error);
        return;
    }

    currentComplaint = complaint;

    reviewName.textContent = complaint.name;
    reviewCategory.textContent = complaint.category;
    reviewDescription.value = complaint.description;
    reviewLocation.textContent = complaint.location;
    reviewDuration.textContent = complaint.duration;

    detailsSection.hidden = true;
    reviewSection.hidden = false;

    reviewSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

/* ==========================================
   EDIT COMPLAINT
========================================== */

editComplaintButton.addEventListener("click", () => {
    reviewSection.hidden = true;
    detailsSection.hidden = false;

    detailsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
});

/* ==========================================
   REGISTER COMPLAINT
========================================== */

registerButton.addEventListener("click", async () => {
    // Prime/resume speech synchronously from the confirmation button click,
    // before the confirmation dialog and asynchronous server request.
    prepareSpeech();

    if (!currentComplaint) {
        alert("Please review your complaint first.");
        return;
    }

    const addressError = validateAddressFields();

    if (addressError) {
        alert(addressError);
        reviewSection.hidden = true;
        detailsSection.hidden = false;
        detailsSection.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
    }

    const complaint = {
        name: cleanText(nameInput.value),
        category: categoryInput.value,
        description: cleanText(reviewDescription.value),
        location: getCompleteAddress(),
        duration: cleanText(durationInput.value) || "Not specified"
    };

    const error = validateComplaint(complaint);

    if (error) {
        alert(error);
        return;
    }

    if (!window.confirm("Are you sure you want to confirm and save this demo complaint?")) {
        return;
    }

    registerButton.disabled = true;
    registerButton.textContent = "Registering...";

    try {
        const response = await fetch("/api/complaints", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(complaint)
        });

        const result = await response.json();

        if (!response.ok) {
            const detail = Array.isArray(result.detail)
                ? result.detail.map(item => item.msg).join(", ")
                : result.detail;

            throw new Error(detail || getMessages().error);
        }

        if (!result.tracking_id) {
            throw new Error("The server did not return a tracking ID.");
        }

        trackingId.textContent = result.tracking_id;

        currentComplaint = complaint;

        reviewSection.hidden = true;
        successSection.hidden = false;

        setVoiceState(
            "idle",
            getMessages().success,
            "Your demo complaint has been saved."
        );

        speak(
            detectedLanguage === "te-IN"
                ? `మీ ఫిర్యాదు నమోదు చేయబడింది. మీ ట్రాకింగ్ ఐడీ ${result.tracking_id}`
                : detectedLanguage === "te-Latn"
                    ? `Mee complaint register ayyindi. Mee tracking ID ${result.tracking_id}`
                    : `Your demo complaint has been saved. Your tracking ID is ${result.tracking_id}.`,
            detectedLanguage
        );

        successSection.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } catch (error) {
        console.error("Registration error:", error);

        alert(error.message || getMessages().error);

        setVoiceState(
            "idle",
            "Registration unsuccessful",
            getMessages().error
        );

    } finally {
        registerButton.disabled = false;
        registerButton.textContent = "Confirm and Register";
    }
});

/* ==========================================
   TRACKING LOOKUP
========================================== */

lookupButton.addEventListener("click", async () => {
    const id = trackingInput.value.trim().toUpperCase();

    trackingResult.replaceChildren();
    trackingResult.hidden = false;

    if (!id) {
        trackingResult.textContent = getMessages().noTracking;
        return;
    }

    lookupButton.disabled = true;
    lookupButton.textContent = "Searching...";

    try {
        const response = await fetch(
            `/api/complaints/${encodeURIComponent(id)}`
        );

        const result = await response.json();

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error(getMessages().notFound);
            }

            throw new Error(result.detail || getMessages().trackingError);
        }

        const complaint = result.complaint || result;

        const title = document.createElement("h3");
        title.textContent = "Complaint found";

        trackingResult.appendChild(title);

        const fields = [
            ["Tracking ID", complaint.tracking_id || id],
            ["Name", complaint.name],
            ["Category", complaint.category],
            ["Description", complaint.description],
            ["Location", complaint.location],
            ["Duration", complaint.duration],
            ["Status", complaint.status || "Registered"],
            ["Created", complaint.created_at]
        ];

        fields.forEach(([label, value]) => {
            if (
                value === undefined ||
                value === null ||
                value === ""
            ) return;

            const line = document.createElement("p");

            const strong = document.createElement("strong");

            strong.textContent = `${label}: `;

            line.appendChild(strong);

            line.appendChild(document.createTextNode(String(value)));

            trackingResult.appendChild(line);
        });

        const note = document.createElement("p");

        note.className = "demo-notice";

        note.textContent =
            "This status is stored in the ManaSeva AI prototype. It is not a government department update.";

        trackingResult.appendChild(note);

    } catch (error) {
        console.error("Tracking error:", error);

        trackingResult.textContent =
            error.message || getMessages().trackingError;

    } finally {
        lookupButton.disabled = false;
        lookupButton.textContent = "Find Complaint";
    }
});
/* ==========================================
   RESET FOR NEXT CITIZEN
========================================== */

newComplaintButton.addEventListener("click", () => {
    window.speechSynthesis?.cancel();

    stopListening();

    savedTranscript = "";
    sessionFinalTranscript = "";
    sessionInterimTranscript = "";

    currentComplaint = null;

    complaintText.value = "";

    nameInput.value = "";
    categoryInput.selectedIndex = 0;
    clearAddressFields();
    durationInput.value = "";

    reviewDescription.value = "";

    reviewName.textContent = "";
    reviewCategory.textContent = "";
    reviewLocation.textContent = "";
    reviewDuration.textContent = "";

    trackingId.textContent = "";

    trackingInput.value = "";

    trackingResult.replaceChildren();
    trackingResult.hidden = true;

    conversationMessages.replaceChildren();
    conversationActions.replaceChildren();

    detectedLanguage = languageSelect.value || "te-IN";

    successSection.hidden = true;
    reviewSection.hidden = true;
    detailsSection.hidden = true;
    conversationSection.hidden = true;

    hideHomePanels();

    transcriptSection.hidden = true;

    homeSection.hidden = false;
    trackingSection.hidden = true;

    setVoiceState(
        "idle",
        getMessages().ready,
        getMessages().hint
    );

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
});

/* ==========================================
   INTERACTIVE DOT FIELD
========================================== */

(function initializeDotField() {
    if (!dotCanvas) return;

    const ctx = dotCanvas.getContext("2d");

    if (!ctx) return;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const spacing = 19;

    const dots = [];
    const ripples = [];

    let width = 0;
    let height = 0;
    let animationFrame = null;
    let lastTime = 0;

    const pointer = {
        x: -1000,
        y: -1000,
        active: false
    };

    function resizeCanvas() {
        const rect = dotCanvas.getBoundingClientRect();

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            1.5
        );

        width = rect.width;
        height = rect.height;

        dotCanvas.width = Math.round(width * dpr);
        dotCanvas.height = Math.round(height * dpr);

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        dots.length = 0;

        for (let y = spacing; y < height; y += spacing) {
            for (let x = spacing; x < width; x += spacing) {
                dots.push({
                    x,
                    y,
                    phase: Math.random() * Math.PI * 2
                });
            }
        }

        draw(0);
    }

    function draw(time) {
        ctx.clearRect(0, 0, width, height);

        for (const dot of dots) {
            const drift = reducedMotion
                ? 0
                : Math.sin(time * 0.0006 + dot.phase) * 0.6;

            let radius = 1.1 + Math.max(0, drift);

            if (pointer.active) {
                const distance = Math.hypot(
                    pointer.x - dot.x,
                    pointer.y - dot.y
                );

                if (distance < 90) {
                    radius += (1 - distance / 90) * 1.7;
                }
            }

            for (const ripple of ripples) {
                const distance = Math.hypot(
                    ripple.x - dot.x,
                    ripple.y - dot.y
                );

                const difference = Math.abs(
                    distance - ripple.radius
                );

                if (difference < 22) {
                    radius +=
                        (1 - difference / 22) * ripple.strength;
                }
            }

            ctx.beginPath();

            ctx.arc(
                dot.x,
                dot.y,
                radius,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                `rgba(194, 139, 60, ${0.13 + radius * 0.06})`;

            ctx.fill();
        }
    }

    function animate(time) {
        const delta = lastTime ? time - lastTime : 16;

        lastTime = time;

        for (const ripple of ripples) {
            ripple.radius += delta * 0.13;
            ripple.strength *= 0.985;
        }

        for (let i = ripples.length - 1; i >= 0; i--) {
            if (
                ripples[i].radius > 230 ||
                ripples[i].strength < 0.05
            ) {
                ripples.splice(i, 1);
            }
        }

        draw(time);

        animationFrame = requestAnimationFrame(animate);
    }

    function startAnimation() {
        if (!reducedMotion && !animationFrame) {
            animationFrame = requestAnimationFrame(animate);
        }
    }

    function stopAnimation() {
        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }
    }

    dotCanvas.addEventListener("pointermove", event => {
        const rect = dotCanvas.getBoundingClientRect();

        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;

        pointer.active = true;
    });

    dotCanvas.addEventListener("pointerleave", () => {
        pointer.active = false;
    });

    dotCanvas.addEventListener("pointerdown", event => {
        const rect = dotCanvas.getBoundingClientRect();

        ripples.push({
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
            radius: 0,
            strength: 1.8
        });

        if (ripples.length > 4) {
            ripples.shift();
        }
    });

    const observer = new ResizeObserver(resizeCanvas);

    observer.observe(dotCanvas);

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            stopAnimation();
        } else {
            startAnimation();
        }
    });

    resizeCanvas();
    startAnimation();

    window.addEventListener("beforeunload", () => {
        stopAnimation();
        observer.disconnect();
    });
})();

/* ==========================================
   INITIAL STATE
========================================== */

hideHomePanels();

setVoiceState(
    "idle",
    getMessages().ready,
    getMessages().hint
);

console.log("ManaSeva AI frontend initialized successfully.");