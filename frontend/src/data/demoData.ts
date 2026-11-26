// SAMPLE data, shown ONLY when a student has no real activity yet, and always
// marked with a "Sample data" badge. Real numbers replace it in Phase 4.
import type { QuizQuestion } from "../types";

export const SAMPLE_WEEKLY_XP = [
  { day: "Mon", xp: 30 },
  { day: "Tue", xp: 55 },
  { day: "Wed", xp: 20 },
  { day: "Thu", xp: 70 },
  { day: "Fri", xp: 45 },
  { day: "Sat", xp: 90 },
  { day: "Sun", xp: 60 },
];

// Practice questions based on the sample Microcontrollers text (data/sampleMaterial.ts)
export const SAMPLE_QUIZ: QuizQuestion[] = [
  {
    question: "What makes a microcontroller different from a general-purpose microprocessor?",
    options: [
      "It has no CPU",
      "It puts the CPU, memory and input/output on one chip",
      "It can only be used in computers",
      "It needs more external parts to work",
    ],
    correctIndex: 1,
    explanation: "A microcontroller integrates the CPU, RAM, program memory and peripherals on a single chip. A microprocessor needs those parts added externally.",
  },
  {
    question: "What does an analog-to-digital converter (ADC) do?",
    options: [
      "Turns a changing voltage into numbers the CPU can use",
      "Makes the clock run faster",
      "Stores the program permanently",
      "Controls how bright an LED is",
    ],
    correctIndex: 0,
    explanation: "An ADC converts smoothly varying voltages, like a temperature sensor's output, into discrete numbers.",
  },
  {
    question: "Why are interrupts useful?",
    options: [
      "They make the CPU check every sensor constantly",
      "They erase memory after each task",
      "They let the CPU do other work and respond only when an event happens",
      "They increase the clock frequency",
    ],
    correctIndex: 2,
    explanation: "Instead of polling, the CPU continues working and runs an interrupt service routine only when a peripheral signals an event, which saves energy and improves response time.",
  },
  {
    question: "What is PWM commonly used for?",
    options: ["Reading push buttons", "Controlling motor speed or LED brightness", "Storing data", "Decoding instructions"],
    correctIndex: 1,
    explanation: "Timers generate pulse-width modulation (PWM) signals, which are often used to control motor speed or LED brightness.",
  },
  {
    question: "What usually happens when the clock frequency increases?",
    options: [
      "Fewer instructions run per second",
      "The chip gets physically bigger",
      "More instructions run per second, but power use usually rises",
      "The microcontroller stops needing memory",
    ],
    correctIndex: 2,
    explanation: "A higher clock frequency allows more instructions per second, but it generally increases power consumption.",
  },
];
