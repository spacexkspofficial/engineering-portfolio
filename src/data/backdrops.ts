/**
 * Home-page section backdrops: which image sits behind which section, and where
 * every image came from. Images are baked (blurred, darkened, toned) by
 * scripts/build-backdrops.py into public/assets/media/backdrop/.
 *
 * Own work first; elsewhere public-domain NASA photos, used only as
 * illustration (the footer says so). None of the NASA photos shows hardware
 * Alexander worked on.
 */

export type BackdropKey =
  | "integration-bench"
  | "airfoil-wake"
  | "flatsat-fixture"
  | "rocket-engine"
  | "robot-test"
  | "vehicle-bay"
  | "spacecraft-chamber"
  | "cubesat-orbit"
  | "launch-reflection"
  | "rocket-ascent"
  | "earthset"
  | "moonrise"
  | "wind-tunnel"
  | "rotor-test"
  | "uav-dusk"
  | "night-sky"
  | "city-lights";

export interface BackdropScene {
  /** 16:10 frame for landscape screens. */
  desktop: string;
  /** 9:16 frame for portrait phones and tablets. */
  portrait: string;
  /** What the image shows. */
  subject: string;
  /** Where it came from and the terms it is used under. */
  source: string;
  /** Credit line, where the source asks for one. */
  credit?: string;
  /** True when the image is illustration rather than the author's own work. */
  illustrative: boolean;
}

const dir = "assets/media/backdrop/";
const scene = (key: BackdropKey, info: Omit<BackdropScene, "desktop" | "portrait">): BackdropScene => ({
  desktop: `${dir}${key}.webp`,
  portrait: `${dir}${key}-m.webp`,
  ...info,
});

const NASA_TERMS =
  "images.nasa.gov. NASA imagery is generally not subject to US copyright; used per NASA media guidelines (no insignia, no endorsement implied).";

export const BACKDROP_SCENES: Record<BackdropKey, BackdropScene> = {
  // ---- Own photos and renders
  "integration-bench": scene("integration-bench", {
    subject: "The six-board FS-1 FlatSat stack on the Contact Record test bench.",
    source: "Own render: Contact Record 0.5.3 hardware tour poster (assets/media/contact-record/bench-tour.webp). Fictional hardware.",
    illustrative: false,
  }),
  "airfoil-wake": scene("airfoil-wake", {
    subject: "NACA 2412 at 14° shedding a vortex street.",
    source: "Own render: AeroLab 2D vorticity view (assets/media/aerolab/aerolab-2d-vortex-street.jpg).",
    illustrative: false,
  }),
  "flatsat-fixture": scene("flatsat-fixture", {
    subject: "FlatSat V1 extrusion fixture with avionics boards installed.",
    source: "Own photo, already published on the site (assets/media/cubesat/flatsat-v1-avionics-web.jpg).",
    illustrative: false,
  }),
  "rocket-engine": scene("rocket-engine", {
    subject: "Bell-nozzle engine render from the Apogee workspace.",
    source: "Own render: Apogee propulsion lab, RS-25 preset (assets/media/apogee/apogee-rs25-workspace.jpg), engine cropped from the workspace.",
    illustrative: false,
  }),
  "robot-test": scene("robot-test", {
    subject: "The MAE 106 hopping robot during a test run.",
    source: "Own photo, already published on the site (assets/media/robot/robot-test-run.jpg).",
    illustrative: false,
  }),
  "vehicle-bay": scene("vehicle-bay", {
    subject: "The Charger on a jack stand mid brake job.",
    source: "Own photo, already published on the site (assets/media/charger/charger-rotor-pad-upgrade-web.jpg).",
    illustrative: false,
  }),
  // ---- NASA public domain, illustration only
  "spacecraft-chamber": scene("spacecraft-chamber", {
    subject: "A spacecraft bus on its stand inside a thermal-vacuum chamber.",
    source: `NASA image GSFC_20231201_OSAM1_047998 (OSAM-1 at Goddard, Dec 1, 2023), ${NASA_TERMS} People at the frame edge cropped out.`,
    credit: "NASA/Mike Guinto",
    illustrative: true,
  }),
  "cubesat-orbit": scene("cubesat-orbit", {
    subject: "A CubeSat leaving a deployer on the ISS above Earth's limb.",
    source: `NASA image iss072e352255 (Dec 9, 2024; student CubeSats from Japanese schools), ${NASA_TERMS} Lens dust spot removed.`,
    credit: "NASA/Butch Wilmore",
    illustrative: true,
  }),
  "launch-reflection": scene("launch-reflection", {
    subject: "A night launch from Kennedy reflected in the water (Artemis I).",
    source: `NASA image NHQ202211160014 (Nov 16, 2022), ${NASA_TERMS}`,
    credit: "NASA/Bill Ingalls",
    illustrative: true,
  }),
  "rocket-ascent": scene("rocket-ascent", {
    subject: "A rocket climbing on its plume against the night sky (Artemis I).",
    source: `NASA image NHQ202211160009 (Nov 16, 2022), ${NASA_TERMS}`,
    credit: "NASA/Joel Kowsky",
    illustrative: true,
  }),
  earthset: scene("earthset", {
    subject: "Earth setting behind the lunar far side, seen from Orion (Artemis II).",
    source: `NASA image art002e021278 (Apr 6, 2026), ${NASA_TERMS}`,
    credit: "NASA",
    illustrative: true,
  }),
  moonrise: scene("moonrise", {
    subject: "A full Moon rising over Kennedy Space Center.",
    source: `NASA image KSC-20240819-PH-JBS01_0022 (Aug 19, 2024), ${NASA_TERMS}`,
    credit: "NASA/Ben Smegelsky",
    illustrative: true,
  }),
  "wind-tunnel": scene("wind-tunnel", {
    subject: "An X-59 model in Glenn's 8x6 supersonic wind tunnel.",
    source: `NASA image GRC-2021-C-02732 (Sep 17, 2021), ${NASA_TERMS}`,
    credit: "NASA/GRC/Quentin Schwinn",
    illustrative: true,
  }),
  "rotor-test": scene("rotor-test", {
    subject: "A rotor-blade test rig in the Ames 40x80 wind tunnel, 1957.",
    source: `NACA image A-22384 (Jan 22, 1957), ${NASA_TERMS} Cropped above the engineer in the original.`,
    credit: "NACA/NASA Ames",
    illustrative: true,
  }),
  "uav-dusk": scene("uav-dusk", {
    subject: "An unmanned research aircraft (TigerShark) on the lakebed at dusk.",
    source: `NASA image AFRC2019-0290-32 (Nov 21, 2019), ${NASA_TERMS}`,
    credit: "NASA/Ken Ulbrich",
    illustrative: true,
  }),
  "night-sky": scene("night-sky", {
    subject: "Stars and airglow above city lights, photographed from the ISS.",
    source: `NASA image iss073e0685684 (Aug 21, 2025), ${NASA_TERMS}`,
    credit: "NASA",
    illustrative: true,
  }),
  "city-lights": scene("city-lights", {
    subject: "California city lights at night, photographed from the ISS.",
    source: `NASA image iss040e091208 (Aug 10, 2014), ${NASA_TERMS}`,
    credit: "NASA/Reid Wiseman",
    illustrative: true,
  }),
};

/** Backdrop for each project entry. Every project has one; consecutive matches hold without a fade. */
export const PROJECT_BACKDROPS: Record<string, BackdropKey> = {
  "contact-record": "integration-bench",
  "aerolab-suite": "airfoil-wake",
  "cubesat-structures": "flatsat-fixture",
  // NDA work: a 1957 rotor test, so nothing suggests the company's vehicle.
  "boundary-uav-assessment": "rotor-test",
  "mae-106-autonomous": "robot-test",
  "mae-146-didymos": "earthset",
  "mae-158-drag-performance": "wind-tunnel",
  "apogee-propulsion-lab": "rocket-engine",
  "extrakpak-drone": "uav-dusk",
  "lunar-impact": "moonrise",
  "mae-106-pid": "rocket-ascent",
  exohunt: "night-sky",
  "obd-scanner": "vehicle-bay",
  "mechanical-logs": "vehicle-bay",
  "photon-paths": "night-sky",
  "thermo-notebooks": "rocket-engine",
  "periodic-table-db": "rocket-engine",
  "policy-writing": "city-lights",
};

/** Backdrop for the home-page sections, by CSS selector, in page order. */
export const SECTION_BACKDROPS: { selector: string; scene: BackdropKey | null }[] = [
  { selector: ".mobile-intro", scene: "integration-bench" },
  { selector: "#work .section-intro", scene: "integration-bench" },
  { selector: "#work .project-entry", scene: null }, // per project, from PROJECT_BACKDROPS
  { selector: "#experience", scene: "spacecraft-chamber" },
  { selector: "#about", scene: "launch-reflection" },
  { selector: "#contact", scene: "cubesat-orbit" },
];

/** The single still image shown when the visitor asks for reduced motion. */
export const STILL_BACKDROP: BackdropKey = "integration-bench";
