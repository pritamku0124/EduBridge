// A sample textbook excerpt for demos and testing (synthetic, written for LearnBridge).
// Deliberately written in dense, technical English — the kind students struggle with.
export const SAMPLE_MATERIAL = {
  title: "Microcontrollers: An Introduction",
  text: `A microcontroller (MCU) is a compact integrated circuit designed to govern a specific operation in an embedded system. Unlike a general-purpose microprocessor, which requires external peripherals such as memory and input/output interfaces to function, a microcontroller integrates a central processing unit (CPU), volatile memory (RAM), non-volatile program memory (Flash or ROM), and programmable input/output peripherals on a single chip.

The CPU executes instructions stored in program memory. These instructions are fetched, decoded and executed sequentially in what is known as the fetch-decode-execute cycle. The rate at which this cycle proceeds is determined by the clock frequency, typically measured in megahertz (MHz). A higher clock frequency permits more instructions per second but generally increases power consumption.

Microcontrollers interact with the physical world through peripherals. General-purpose input/output (GPIO) pins can be configured to read digital signals, such as the state of a push button, or to drive outputs, such as a light-emitting diode (LED). An analog-to-digital converter (ADC) translates continuously varying voltages, for example from a temperature sensor, into discrete numerical values that the CPU can process. Timers enable precise measurement of time intervals and the generation of pulse-width modulation (PWM) signals, which are frequently employed to control motor speed or LED brightness.

Interrupts constitute an essential mechanism in microcontroller design. Rather than continuously checking (polling) whether an event has occurred, the CPU can continue other tasks and respond only when a peripheral signals an interrupt. The CPU then suspends its current activity, executes an interrupt service routine (ISR), and subsequently resumes its previous task. This approach improves both responsiveness and energy efficiency.

Owing to their low cost, small size and minimal power requirements, microcontrollers are ubiquitous in contemporary devices, including washing machines, automotive control units, medical instruments, remote controls and wearable fitness trackers.`,
};
