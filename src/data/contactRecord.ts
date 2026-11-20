import type { Figure, Project } from "./projects";

const media = "assets/media/contact-record/";

function still(name: string, title: string, alt: string, caption: string, width = 1440, height = 850): Figure {
  return { kind: "image", src: media + name + ".webp", title, alt, caption, width, height };
}

export const contactRecord: Project = {
  id: "contact-record",
  title: "Contact Record 0.5.3",
  short: "Contact Record",
  group: "software",
  context: "Avionics integration & test simulator",
  period: "November 2026",
  sortKey: "2026-11",
  summary: "I used this offline avionics game to prepare for integration and test job interviews. With fictional hardware on the bench, I practiced inspecting a board before power-up, tracing a reading back to its test point, and explaining why I would sign off the board or put it on hold.",
  facts: [
    { label: "Built with", value: "Godot 4.5.1 and Blender" },
    { label: "Practice environment", value: "The Windows game simulates the instruments, hardware faults and acceptance limits locally. Test records stay on the machine." },
  ],
  links: [{
    label: "Download for Windows x64",
    type: "App",
    href: "assets/downloads/projects/contact-record/contact-record-0.5.3-windows-x64.zip",
    download: true,
    note: "ZIP · 42.5 MB",
  }],
  cover: 0,
  galleryTitle: "Inside the test bench",
  sections: [
    { heading: "3D hardware", figures: [1, 2] },
    { heading: "Inspection & assembly", figures: [3, 4] },
    { heading: "Bench instruments", figures: [5, 6] },
    { heading: "Telemetry & sign-off", figures: [7, 8] },
    {
      heading: "Preparing for a test",
      paragraphs: ["Each of the eight contracts comes with a traveler, the job sheet that identifies the hardware and lists its checks. On the LC-4, two revisions move the test points. A familiar-looking clock trace can come from the wrong signal, so I have to match the probe location to the drawing before I can use the reading."],
    },
    {
      heading: "Making the decision",
      paragraphs: ["On a FlatSat job, the power board supplies the other boards through a distribution harness. The ground console switches individual channels and reports which devices answer. I can compare that telemetry with an independent meter reading, save both captures, and explain a discrepancy. A visible defect warrants a hold before power-up. A sign-off requires the requested measurements to be within limits and the bench to be shut down."],
    },
  ],
  figures: [
    {
      kind: "video", src: media + "bench-tour.mp4", poster: media + "bench-tour.webp",
      playLabel: "Play hardware tour",
      width: 1600, height: 900,
      alt: "Contact Record model tour showing the assembling six-board stack, bench instruments, ground console and LC-4 load card.",
      caption: "Hardware tour · 21 seconds. The FS-1 stack, bench instruments, GSE-1 console and LC-4 load card, captured from the Windows release.",
    },
    still("subsystem-boards", "Six boards, one FlatSat",
      "Six labeled subsystem models in two rows: power, flight computer, UHF radio, attitude control, imager and heater controller.",
      "The power board feeds the other five subsystems. The radio’s shield, the attitude board’s copper coil and the imager’s lens are visible on the game’s 3D models.", 1760, 1100),
    still("lc4-load-card", "The LC-4 load card",
      "Low-angle view across the green LC-4 board showing its integrated circuit, surface-mounted parts and test points.",
      "The single-board jobs start here. Switching the load between RUN and IDLE changes the signal the player needs to find and measure.", 1600, 900),
    still("inspection-located-marking", "A defect before power-up",
      "Magnified R8 resistor marked 1R00 alongside R9 marked R100 and the inspection checklist calling for R100.",
      "The checklist calls for R100 at R8. The fitted part reads 1R00. Flagging that mismatch gives a reason to hold the board while it is still unpowered."),
    still("flatsat-full-stack", "The assembled FS-1 fixture",
      "Six color-coded boards mounted side by side in the FS-1 fixture, below the battery simulator, scope and meter.",
      "On the full-stack job, each board gets four fasteners. The PS-06 battery simulator feeds the power board, and its distribution harness connects the five subsystem boards."),
    still("meter-closeup", "A loaded voltage below limit",
      "DM-20 multimeter capture R02 reads 4.596 volts DC at test points T2 and T3 on the revision C load card.",
      "The DM-20 reads 4.596 V across the loaded terminal. The job calls for 4.85–5.15 V, so this capture supports a hold."),
    still("flatsat-heartbeat", "Measuring the computer heartbeat",
      "OS-42 oscilloscope showing a square wave with a measured period of 3.992 milliseconds at OBC TP2.",
      "The OS-42 measures the flight computer’s heartbeat at 3.992 ms. Capture S01 preserves the trace, probe location and time base for the test record."),
    still("gse-console", "Power and telemetry at the GSE-1",
      "Ground console with the flight computer’s power channel on, three live rail readings, an I²C address scan and a command acknowledgment.",
      "The console shows 3.30 V on the regulated rail and an acknowledgment for the flight computer’s power command. Its bus scan shows which devices answer."),
    still("flatsat-debrief", "What supports a sign-off",
      "Filed IT-310 simulated test record with five verified captures and the disposition SIGN OFF, within limits.",
      "This example record links two rail voltages, a heartbeat trace, supply current and a telemetry snapshot to their limits. It also records that power was off when the result was filed."),
  ],
};
