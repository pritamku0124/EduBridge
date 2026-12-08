// DEMO MODE — used only when no ANTHROPIC_API_KEY is configured. Sessions made here are
// saved with isDemo = true and the app shows a "Demo mode" banner, so demo content is
// never presented as real AI generation.
//
//  • The built-in Microcontrollers sample gets a hand-written English pack for every format,
//    plus a prepared Bengali pack (AI-generated in advance, then reviewed: see demoPackBengali.ts).
//  • Other material gets only what can honestly be EXTRACTED from the text itself
//    (notes, a fill-in-the-blank quiz, a word list, read-aloud text). Formats that need
//    real understanding (explanations, examples, translation) are marked "unavailable".
import type { OutputType } from "../../utils/constants";
import type { SourceDoc } from "./shared";
import type { OutputData, SectionResult } from "./schemas";
import { SAMPLE_PACK_BENGALI } from "./demoPackBengali";

const SAMPLE_MARKER = "A microcontroller (MCU) is a compact integrated circuit";

export function isBuiltInSample(text: string): boolean {
  return text.includes(SAMPLE_MARKER);
}

// ---------------------------------------------------------------------------
// Hand-written pack for the built-in sample (written by the EduBridge team)
// ---------------------------------------------------------------------------
const SAMPLE_PACK: Omit<OutputData, "translation" | "bridge"> & { translationHindi: OutputData["translation"] } = {
  simple: {
    title: "Microcontrollers made simple",
    overview:
      "A microcontroller is a tiny computer on one chip. It is built to do one job inside a device, like running a washing machine. Understanding it helps you see how everyday electronics actually work.",
    steps: [
      { heading: "A whole computer on one chip", explanation: "A normal computer has separate parts: a processor, memory, and connections to other devices. A microcontroller puts all of these on a single chip. That makes it small, cheap and easy to build into products." },
      { heading: "The brain: the CPU", explanation: "The CPU (central processing unit) follows instructions stored in memory. It repeats three steps again and again: fetch an instruction, decode it, then execute it. This is called the fetch-decode-execute cycle." },
      { heading: "Speed: the clock", explanation: "A clock sets how fast the CPU works. Its speed is measured in megahertz (MHz), meaning millions of ticks per second. A faster clock runs more instructions, but it usually uses more power." },
      { heading: "Talking to the real world", explanation: "Microcontrollers connect to the world through peripherals. GPIO pins can read a button or switch on a light. An ADC turns a changing voltage, like a temperature sensor's signal, into a number. Timers measure time and can create PWM signals to control motor speed or LED brightness." },
      { heading: "Interrupts: reacting at the right moment", explanation: "Instead of checking a sensor again and again (polling), the CPU can get on with other work. When something happens, a peripheral sends an interrupt. The CPU pauses, runs a small piece of code called an interrupt service routine, then goes back to what it was doing. This saves energy and makes the device respond faster." },
    ],
    keyTerms: [
      { term: "Microcontroller (MCU)", meaning: "A small computer on one chip that controls one job in a device." },
      { term: "CPU", meaning: "The part that reads and carries out instructions." },
      { term: "Peripheral", meaning: "A part that lets the chip connect to buttons, sensors, lights or motors." },
      { term: "ADC", meaning: "A converter that turns a changing voltage into a number." },
      { term: "PWM", meaning: "A signal used to control things like motor speed or LED brightness." },
      { term: "Interrupt", meaning: "A signal that tells the CPU to stop and handle an event now." },
    ],
    summary:
      "A microcontroller combines a CPU, memory and input/output parts on one chip. It runs instructions in a repeating cycle, connects to the world through peripherals, and uses interrupts to react quickly and save energy. That's why it's found in so many everyday devices.",
  },
  notes: {
    title: "Microcontrollers: revision notes",
    sections: [
      { heading: "What is a microcontroller?", points: ["Compact integrated circuit that controls one specific job in an embedded system", "Contains CPU, RAM, program memory (Flash/ROM) and I/O peripherals on ONE chip", "Microprocessor = needs external memory and I/O to work"] },
      { heading: "How the CPU works", points: ["Executes instructions stored in program memory", "Fetch → decode → execute cycle, repeated continuously", "Clock frequency (MHz) sets the speed", "Higher clock = more instructions per second, but usually more power"] },
      { heading: "Peripherals", points: ["GPIO pins: read digital inputs (button) or drive outputs (LED)", "ADC: converts varying voltage (e.g. temperature sensor) into numbers", "Timers: measure time intervals precisely", "PWM: generated by timers, controls motor speed / LED brightness"] },
      { heading: "Interrupts", points: ["Alternative to polling (constantly checking)", "Peripheral signals an event → CPU pauses current task", "CPU runs the interrupt service routine (ISR), then resumes", "Benefits: better responsiveness and energy efficiency"] },
      { heading: "Where they are used", points: ["Low cost, small size, low power", "Washing machines, car control units, medical instruments, remote controls, fitness trackers"] },
    ],
    definitions: [
      { term: "Embedded system", definition: "A device with a built-in computer that performs a dedicated function." },
      { term: "RAM", definition: "Volatile memory: loses its data when the power is off." },
      { term: "Flash / ROM", definition: "Non-volatile program memory: keeps its data without power." },
      { term: "Polling", definition: "Repeatedly checking whether an event has happened." },
      { term: "Interrupt service routine (ISR)", definition: "The code the CPU runs to handle an interrupt." },
    ],
    keyTakeaways: [
      "Microcontroller = CPU + memory + peripherals on a single chip",
      "Fetch-decode-execute cycle; speed set by clock frequency",
      "ADC converts analog to digital; PWM controls motors and LEDs",
      "Interrupts beat polling for responsiveness and energy use",
    ],
  },
  audio: {
    script:
      "Hi! Today we're learning about microcontrollers. A microcontroller is a tiny computer squeezed onto a single chip. A normal computer has separate parts, like a processor, memory, and connections to other devices. A microcontroller puts all of them together. That makes it small, cheap, and easy to fit inside everyday things. Inside, the central processing unit, or CPU, follows instructions stored in memory. It repeats three steps over and over. First it fetches an instruction. Then it decodes it. Then it executes it. How fast this happens depends on the clock, measured in megahertz, which means millions of ticks every second. A faster clock gets more done, but it usually uses more power. To work with the real world, a microcontroller uses parts called peripherals. Input and output pins can read a button or switch on a light. An analog to digital converter turns a changing voltage, like the signal from a temperature sensor, into numbers. Timers measure time, and they can make special signals to control the speed of a motor or the brightness of a light. Finally, there are interrupts. Instead of checking a sensor again and again, the CPU can do other work. When something important happens, it gets an interrupt, deals with it, and then carries on. This saves energy and makes the device respond faster. So, to recap. A microcontroller is a small computer on one chip. It runs instructions in a cycle, talks to the world through peripherals, and uses interrupts to react quickly. You'll find one in washing machines, cars, remote controls, and fitness trackers. Great job today!",
  },
  examples: {
    examples: [
      { concept: "Microcontrollers in everyday devices", title: "The washing machine", situation: "When you choose a wash program, a microcontroller inside the washing machine controls the water, the drum and the timer. It does this one job, again and again, for years.", steps: ["You press the 'Quick wash' button", "A GPIO pin reads the button press", "The CPU runs the matching program", "Timers decide how long each stage lasts"], origin: "from_material" },
      { concept: "Analog-to-digital converter (ADC)", title: "A digital thermometer", situation: "A temperature sensor gives a voltage that rises smoothly as it gets warmer. The CPU can't use a smooth voltage directly, so the ADC turns it into a number like 512, which the program converts into 36.8 °C on the screen.", steps: ["The sensor's voltage changes with temperature", "The ADC measures the voltage and outputs a number", "The program turns that number into degrees"], origin: "extra" },
      { concept: "Pulse-width modulation (PWM)", title: "A phone screen's brightness slider", situation: "Think of quickly switching a light on and off, so fast your eyes can't see it. If it's on most of the time, it looks bright. If it's on only a little, it looks dim. PWM controls LED brightness and motor speed in a similar way.", steps: ["The timer creates a fast on-off signal", "More 'on' time means brighter or faster", "Less 'on' time means dimmer or slower"], origin: "extra" },
      { concept: "Interrupts vs polling", title: "Waiting for a delivery", situation: "Polling is like checking the front door every minute to see if your parcel has arrived. An interrupt is like the doorbell: you carry on with homework and only go to the door when it rings.", steps: [], origin: "extra" },
    ],
  },
  quiz: {
    questions: [
      { question: "What makes a microcontroller different from a general-purpose microprocessor?", options: ["It has no CPU", "It puts the CPU, memory and input/output on one chip", "It can only be used in computers", "It needs more external parts to work"], correctIndex: 1, explanation: "A microcontroller integrates the CPU, RAM, program memory and peripherals on a single chip. A microprocessor needs those parts added externally." },
      { question: "What does an analog-to-digital converter (ADC) do?", options: ["Turns a changing voltage into numbers the CPU can use", "Makes the clock run faster", "Stores the program permanently", "Controls how bright an LED is"], correctIndex: 0, explanation: "An ADC converts smoothly varying voltages, like a temperature sensor's output, into discrete numbers." },
      { question: "Why are interrupts useful?", options: ["They make the CPU check every sensor constantly", "They erase memory after each task", "They let the CPU do other work and respond only when an event happens", "They increase the clock frequency"], correctIndex: 2, explanation: "Instead of polling, the CPU keeps working and runs an interrupt service routine only when a peripheral signals an event. This saves energy and improves response time." },
      { question: "What is PWM commonly used for?", options: ["Reading push buttons", "Controlling motor speed or LED brightness", "Storing data", "Decoding instructions"], correctIndex: 1, explanation: "Timers generate pulse-width modulation (PWM) signals, which are often used to control motor speed or LED brightness." },
      { question: "What usually happens when the clock frequency increases?", options: ["Fewer instructions run per second", "The chip gets physically bigger", "More instructions run per second, but power use usually rises", "The microcontroller stops needing memory"], correctIndex: 2, explanation: "A higher clock frequency allows more instructions per second, but it generally increases power consumption." },
    ],
  },
  vocabulary: {
    words: [
      { word: "integrated circuit", partOfSpeech: "noun", pronunciation: "IN-tuh-gray-tid SUR-kit", simpleMeaning: "A tiny electronic chip with many parts built into it.", explanation: "Instead of wiring separate components together, an integrated circuit puts them all on one small piece of material. A microcontroller is one kind of integrated circuit.", exampleSentence: "The calculator works because of a small integrated circuit inside it." },
      { word: "embedded system", partOfSpeech: "noun", pronunciation: "em-BED-id SIS-tum", simpleMeaning: "A device with a small computer built in for one job.", explanation: "It is not a general computer like a laptop. It is a computer hidden inside a product, such as a microwave, that does one specific task.", exampleSentence: "A smart watch is an embedded system." },
      { word: "volatile", partOfSpeech: "adjective", pronunciation: "VOL-uh-tyle", simpleMeaning: "Loses its data when the power is turned off.", explanation: "In electronics, volatile memory such as RAM only keeps information while it has power. Non-volatile memory such as Flash keeps it even when switched off.", exampleSentence: "Save your work, because RAM is volatile." },
      { word: "peripheral", partOfSpeech: "noun", pronunciation: "puh-RIF-er-ul", simpleMeaning: "An extra part that connects the chip to the outside world.", explanation: "Peripherals let the microcontroller read inputs and control outputs. Examples are GPIO pins, ADCs and timers.", exampleSentence: "The timer is a peripheral that measures time." },
      { word: "frequency", partOfSpeech: "noun", pronunciation: "FREE-kwun-see", simpleMeaning: "How many times something happens each second.", explanation: "For a microcontroller, clock frequency is how many clock ticks happen per second. It is measured in megahertz (MHz), which means millions per second.", exampleSentence: "This chip runs at a frequency of 16 MHz." },
      { word: "discrete", partOfSpeech: "adjective", pronunciation: "dis-KREET", simpleMeaning: "Separate and countable, not smooth or continuous.", explanation: "An ADC changes a smooth, continuous voltage into discrete steps, such as whole numbers. Computers can only work with discrete values.", exampleSentence: "The ADC gives discrete values from 0 to 1023." },
      { word: "polling", partOfSpeech: "noun", pronunciation: "POH-ling", simpleMeaning: "Checking something again and again to see if it changed.", explanation: "With polling, the CPU keeps asking a device whether anything has happened. This wastes time and energy compared with interrupts.", exampleSentence: "Polling the button every millisecond uses a lot of power." },
      { word: "ubiquitous", partOfSpeech: "adjective", pronunciation: "yoo-BIK-wih-tus", simpleMeaning: "Found almost everywhere.", explanation: "This is a general English word. When the text says microcontrollers are ubiquitous, it means you can find them in many devices all around you.", exampleSentence: "Mobile phones are ubiquitous in cities today." },
    ],
  },
  translationHindi: {
    language: "Hindi",
    title: "माइक्रोकंट्रोलर: एक परिचय",
    paragraphs: [
      "माइक्रोकंट्रोलर (Microcontroller, MCU) एक छोटा इंटीग्रेटेड सर्किट (integrated circuit) है, जो किसी एम्बेडेड सिस्टम (embedded system) में एक खास काम को नियंत्रित करने के लिए बनाया जाता है। सामान्य माइक्रोप्रोसेसर को काम करने के लिए मेमोरी और इनपुट/आउटपुट जैसे बाहरी हिस्सों की ज़रूरत होती है, लेकिन माइक्रोकंट्रोलर में सीपीयू (CPU), रैम (RAM), प्रोग्राम मेमोरी (Flash या ROM) और इनपुट/आउटपुट पेरिफेरल (peripherals) एक ही चिप पर होते हैं।",
      "सीपीयू प्रोग्राम मेमोरी में रखे निर्देशों को चलाता है। ये निर्देश क्रम से लाए (fetch), समझे (decode) और पूरे (execute) किए जाते हैं, जिसे फ़ेच-डिकोड-एक्ज़िक्यूट चक्र कहते हैं। यह चक्र कितनी तेज़ी से चलेगा, यह क्लॉक फ़्रीक्वेंसी (clock frequency) तय करती है, जिसे मेगाहर्ट्ज़ (MHz) में मापा जाता है। ज़्यादा क्लॉक फ़्रीक्वेंसी से हर सेकंड ज़्यादा निर्देश चलते हैं, लेकिन आमतौर पर बिजली की खपत भी बढ़ती है।",
      "माइक्रोकंट्रोलर पेरिफेरल्स के ज़रिए असली दुनिया से जुड़ते हैं। जीपीआईओ (GPIO) पिन किसी बटन की स्थिति पढ़ सकते हैं या एलईडी (LED) जला सकते हैं। एनालॉग-टू-डिजिटल कन्वर्टर (ADC) बदलते हुए वोल्टेज, जैसे तापमान सेंसर से आने वाले सिग्नल, को संख्याओं में बदलता है जिन्हें सीपीयू समझ सकता है। टाइमर समय को सटीक रूप से मापते हैं और पीडब्ल्यूएम (PWM) सिग्नल बनाते हैं, जिनसे मोटर की गति या एलईडी की चमक नियंत्रित की जाती है।",
      "इंटरप्ट (interrupt) माइक्रोकंट्रोलर का एक ज़रूरी हिस्सा है। बार-बार जाँच करने (polling) के बजाय, सीपीयू अपना दूसरा काम करता रहता है और तभी प्रतिक्रिया देता है जब कोई पेरिफेरल इंटरप्ट भेजता है। तब सीपीयू अपना वर्तमान काम रोककर इंटरप्ट सर्विस रूटीन (ISR) चलाता है और फिर पिछले काम पर लौट आता है। इससे डिवाइस तेज़ी से प्रतिक्रिया देता है और ऊर्जा भी बचती है।",
      "कम कीमत, छोटे आकार और कम बिजली की ज़रूरत के कारण माइक्रोकंट्रोलर आज लगभग हर जगह मिलते हैं, जैसे वॉशिंग मशीन, कारों की कंट्रोल यूनिट, मेडिकल उपकरण, रिमोट कंट्रोल और फ़िटनेस ट्रैकर।",
    ],
    note: "Technical terms are kept in English in brackets the first time they appear.",
  },
};

/** Languages with a prepared pack for the sample (everything explained in that language). */
const PREPARED_PACKS: Partial<Record<string, OutputData>> = { Bengali: SAMPLE_PACK_BENGALI };

/** The language demo content for this material is actually written in. */
export function demoExplainLanguage(source: SourceDoc, language: string): string {
  return isBuiltInSample(source.text) && PREPARED_PACKS[language] ? language : "English";
}

function sampleSection(output: OutputType, language: string): SectionResult {
  const prepared = PREPARED_PACKS[language];
  if (prepared) return { status: "ready", data: prepared[output] };
  if (output === "translation") {
    if (language === "Hindi") return { status: "ready", data: SAMPLE_PACK.translationHindi };
    return { status: "unavailable", message: `Demo mode includes Hindi and Bengali translations only. Add an AI key to translate into ${language}.` };
  }
  // The English pack is hand-written; we don't slip AI-made text into it, so no English Bridge in demo mode
  if (output === "bridge") return { status: "unavailable", message: NEEDS_AI.bridge };
  return { status: "ready", data: SAMPLE_PACK[output] };
}

// ---------------------------------------------------------------------------
// Extractive fallback for any other material (no understanding, just the text itself)
// ---------------------------------------------------------------------------
const NEEDS_AI: Record<string, string> = {
  bridge: "The Bridge needs the AI. In demo mode it's only available for the built-in Microcontrollers sample in Bengali.",
  simple: "Simple explanations need the AI. In demo mode this is only available for the built-in Microcontrollers sample.",
  examples: "Examples need the AI. In demo mode this is only available for the built-in Microcontrollers sample.",
  translation: "Translation needs the AI. In demo mode this is only available (in Hindi) for the built-in Microcontrollers sample.",
};

const STOPWORDS = new Set("because between through without however therefore although whether another something different important including especially generally typically following".split(" "));

function sentencesOf(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => s.length >= 30 && s.length <= 320);
}

/** Long, repeated words are a rough signal of "difficult" vocabulary. */
function difficultWords(text: string, max: number): string[] {
  const counts = new Map<string, number>();
  for (const w of text.match(/\b[A-Za-z][a-z]{8,}\b/g) ?? []) {
    const lower = w.toLowerCase();
    if (!STOPWORDS.has(lower)) counts.set(lower, (counts.get(lower) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0].length - a[0].length).slice(0, max).map(([w]) => w);
}

function extractiveSection(output: OutputType, source: SourceDoc): SectionResult {
  const sentences = sentencesOf(source.text);
  const paragraphs = source.text.split(/\n\s*\n/).map((p) => p.trim()).filter((p) => p.length > 40);

  switch (output) {
    case "notes": {
      const data: OutputData["notes"] = {
        title: source.title,
        sections: paragraphs.slice(0, 6).map((p, i) => ({
          heading: `Part ${i + 1}: ${p.split(/\s+/).slice(0, 6).join(" ")}…`,
          points: sentencesOf(p).slice(0, 4),
        })).filter((s) => s.points.length > 0),
        definitions: sentences
          .filter((s) => /^[A-Z][\w\s()-]{2,40}\s(is|are|refers to)\s(a|an|the)\s/.test(s))
          .slice(0, 5)
          .map((s) => {
            const [term, ...rest] = s.split(/\s(?:is|are|refers to)\s/);
            return { term: term.trim(), definition: rest.join(" ").trim() };
          }),
        keyTakeaways: paragraphs.slice(0, 4).map((p) => sentencesOf(p)[0]).filter(Boolean),
      };
      return data.sections.length ? { status: "ready", data } : { status: "unavailable", message: "Not enough text to build notes in demo mode." };
    }
    case "vocabulary": {
      const data: OutputData["vocabulary"] = {
        words: difficultWords(source.text, 8).map((word) => ({
          word,
          partOfSpeech: "",
          pronunciation: "",
          simpleMeaning: "Add an AI key to get a simple meaning.",
          explanation: "",
          exampleSentence: sentences.find((s) => s.toLowerCase().includes(word)) ?? "",
        })),
      };
      return data.words.length ? { status: "ready", data } : { status: "unavailable", message: "No difficult words found in demo mode." };
    }
    case "quiz": {
      // Fill-in-the-blank questions built from the source's own sentences
      const words = difficultWords(source.text, 12);
      const questions: OutputData["quiz"]["questions"] = [];
      for (const word of words) {
        const sentence = sentences.find((s) => new RegExp(`\\b${word}\\b`, "i").test(s) && !questions.some((q) => q.explanation.includes(s)));
        if (!sentence) continue;
        const distractors = words.filter((w) => w !== word).slice(questions.length % 3, (questions.length % 3) + 3);
        if (distractors.length < 3) continue;
        const correctIndex = questions.length % 4;
        const options = [...distractors];
        options.splice(correctIndex, 0, word);
        questions.push({
          question: `Fill in the blank: "${sentence.replace(new RegExp(`\\b${word}\\b`, "i"), "_____")}"`,
          options,
          correctIndex,
          explanation: `The original sentence reads: "${sentence}"`,
        });
        if (questions.length === 5) break;
      }
      return questions.length ? { status: "ready", data: { questions } } : { status: "unavailable", message: "Not enough text to build a quiz in demo mode." };
    }
    case "audio":
      // Reads the student's own material aloud (no AI rewriting)
      return { status: "ready", data: { script: source.text.slice(0, 3000) } satisfies OutputData["audio"] };
    default:
      return { status: "unavailable", message: NEEDS_AI[output] };
  }
}

export function generateDemoSection(output: OutputType, source: SourceDoc, language: string): SectionResult {
  return isBuiltInSample(source.text) ? sampleSection(output, language) : extractiveSection(output, source);
}
