"""Bake the home-page section backdrops.

Each backdrop is pre-blurred, darkened and toned into the site's palette here,
so the browser only crossfades flat images (no live CSS blur, cheap on phones).
Two crops per scene: a 16:10 desktop frame and a 9:16 portrait frame for phones.

Sources and credits are recorded in src/data/backdrops.ts. NASA originals live
in source-assets/backdrops/ (kept locally, not deployed).

    python scripts/build-backdrops.py          # run from the project folder

Needs Pillow (with WebP) and NumPy.
"""

from __future__ import annotations

import os
from dataclasses import dataclass, field

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "assets", "media", "backdrop")

DESKTOP = (1600, 1000)
MOBILE = (720, 1280)

# Palette: shadows sit on the page background (--bg #07090d); highlights stop at
# a muted steel so every scene shares one dark, cool range.
BASE = np.array([7, 9, 13], dtype=np.float32) / 255
PEAK = np.array([92, 99, 112], dtype=np.float32) / 255
# Highlight roll-off (luma, 0-1 sRGB): untouched below KNEE, never above CAP.
KNEE = 0.11
CAP = 0.19


@dataclass
class Frame:
    """How to cut one output frame from the source.

    box: crop in source pixels. mode "cover" scales the crop to fill the frame
    (crop aspect is matched to the frame around the box centre). mode "place"
    scales the crop to `height` of the frame, centres it at `at` (fractions) and
    feathers its edges into the sampled background, for sources that are too
    wide or too small for the frame.
    """

    box: tuple[int, int, int, int]
    mode: str = "cover"
    at: tuple[float, float] = (0.5, 0.5)
    height: float = 1.0


@dataclass
class Scene:
    key: str
    src: str
    desktop: Frame
    mobile: Frame
    peak: float = 1.0  # scene brightness relative to PEAK
    gamma: float = 1.35  # >1 keeps the mid-tones down
    sat: float = 0.3  # share of the original colour kept
    blur: float = 0.0045  # Gaussian radius as a fraction of frame width
    retouch: list[tuple[str, tuple[int, int, int, int]]] = field(default_factory=list)


SCENES = [
    # Contact Record: my own Godot/Blender render of the fictional six-board FlatSat stack.
    Scene(
        "integration-bench",
        "public/assets/media/contact-record/bench-tour.webp",
        desktop=Frame((140, 0, 1580, 900)),
        mobile=Frame((520, 120, 1120, 900), mode="place", at=(0.5, 0.42), height=0.72),
        retouch=[("fill", (20, 15, 380, 130))],  # caption burned into the poster frame
        peak=1.0,
        gamma=1.25,
    ),
    # FlatSat V1: my photo of the bench fixture with avionics installed (published on the site).
    Scene(
        "flatsat-fixture",
        "public/assets/media/cubesat/flatsat-v1-avionics-web.jpg",
        desktop=Frame((0, 140, 1920, 1340)),
        mobile=Frame((470, 0, 1280, 1440)),
        peak=0.62,
        gamma=1.6,
        sat=0.22,
    ),
    # Apogee: my own render of the engine from the propulsion lab workspace.
    Scene(
        "rocket-engine",
        "public/assets/media/apogee/apogee-rs25-workspace.jpg",
        desktop=Frame((520, 190, 940, 780), mode="place", at=(0.68, 0.47), height=0.86),
        mobile=Frame((520, 190, 940, 780), mode="place", at=(0.5, 0.42), height=0.58),
        peak=1.0,
        gamma=1.3,
        sat=0.25,
    ),
    # AeroLab 2D: my own vorticity render of a NACA 2412 at 14 degrees.
    Scene(
        "airfoil-wake",
        "public/assets/media/aerolab/aerolab-2d-vortex-street.jpg",
        desktop=Frame((0, 0, 1350, 632), mode="place", at=(0.55, 0.5), height=0.78),
        mobile=Frame((60, 80, 1010, 560), mode="place", at=(0.56, 0.44), height=0.34),
        peak=0.85,
        gamma=1.5,
        sat=0.12,
        blur=0.004,
    ),
    # NASA public domain: OSAM-1 bus in Goddard's thermal-vacuum chamber (illustrative).
    Scene(
        "spacecraft-chamber",
        "source-assets/backdrops/GSFC_20231201_OSAM1_047998.jpg",
        desktop=Frame((0, 170, 1460, 1083)),
        mobile=Frame((467, 60, 1153, 1280)),
        peak=0.95,
        gamma=1.15,
        sat=0.25,
        blur=0.0035,
    ),
    # NASA public domain: a student CubeSat leaving a deployer on the ISS (illustrative).
    Scene(
        "cubesat-orbit",
        "source-assets/backdrops/iss072e352255.jpg",
        desktop=Frame((260, 160, 1920, 1198)),
        mobile=Frame((520, 0, 1240, 1280)),
        retouch=[("black", (1785, 600, 1900, 715))],  # dust spot on the lens
        peak=0.9,
        gamma=1.45,
        sat=0.3,
    ),
    # MAE 106: my photo of the team's hopping robot during testing (published on the site).
    Scene(
        "robot-test",
        "public/assets/media/robot/robot-test-run.jpg",
        desktop=Frame((0, 40, 900, 1260), mode="place", at=(0.68, 0.5), height=1.04),
        mobile=Frame((0, 0, 900, 1600)),
        peak=0.62,
        gamma=1.55,
        sat=0.2,
    ),
    # Vehicle work: my photo of the Charger brake job (published on the site).
    Scene(
        "vehicle-bay",
        "public/assets/media/charger/charger-rotor-pad-upgrade-web.jpg",
        desktop=Frame((0, 0, 800, 1120), mode="place", at=(0.7, 0.5), height=1.06),
        mobile=Frame((0, 0, 800, 1420)),
        peak=0.62,
        gamma=1.5,
        sat=0.22,
    ),
    # NASA public domain photos below: illustration only, credited in the footer.
    # Artemis I launch reflected in the water at Kennedy (NASA/Bill Ingalls).
    Scene(
        "launch-reflection",
        "source-assets/backdrops/NHQ202211160014.jpg",
        desktop=Frame((0, 60, 1920, 1260)),
        mobile=Frame((560, 0, 1340, 1387)),
        peak=1.0,
        gamma=1.35,
        sat=0.45,
    ),
    # Artemis I ascent, plume against the night sky (NASA/Joel Kowsky).
    Scene(
        "rocket-ascent",
        "source-assets/backdrops/NHQ202211160009.jpg",
        desktop=Frame((0, 180, 1386, 1046)),
        mobile=Frame((306, 0, 1386, 1920)),
        peak=0.8,
        gamma=1.8,
        sat=0.5,
    ),
    # Artemis II: Earthset behind the lunar far side, from Orion (NASA).
    Scene(
        "earthset",
        "source-assets/backdrops/art002e021278.jpg",
        desktop=Frame((0, 80, 1920, 1280)),
        mobile=Frame((500, 0, 1220, 1280)),
        peak=1.0,
        gamma=1.25,
        sat=0.45,
    ),
    # Super blue Moon over Kennedy (NASA/Ben Smegelsky).
    Scene(
        "moonrise",
        "source-assets/backdrops/KSC-20240819-PH-JBS01_0022.jpg",
        desktop=Frame((592, 280, 1552, 880)),
        mobile=Frame((870, 220, 1275, 940)),
        peak=1.0,
        gamma=1.2,
        sat=0.45,
    ),
    # X-59 model in Glenn's 8x6 supersonic wind tunnel (NASA/GRC/Quentin Schwinn).
    Scene(
        "wind-tunnel",
        "source-assets/backdrops/GRC-2021-C-02732.jpg",
        desktop=Frame((0, 77, 1920, 1277)),
        mobile=Frame((600, 0, 1360, 1354)),
        peak=0.72,
        gamma=1.7,
        sat=0.2,
    ),
    # NACA rotor-blade test in the Ames 40x80 tunnel, 1957 (NACA; crop leaves out the engineer).
    Scene(
        "rotor-test",
        "source-assets/backdrops/A-22384.jpg",
        desktop=Frame((300, 0, 1660, 850)),
        mobile=Frame((650, 0, 1130, 850)),
        peak=0.85,
        gamma=1.5,
        sat=0.1,
    ),
    # TigerShark unmanned aircraft at dusk, Edwards AFB (NASA/Ken Ulbrich).
    Scene(
        "uav-dusk",
        "source-assets/backdrops/AFRC2019-0290-32.jpg",
        desktop=Frame((0, 80, 1920, 1280)),
        mobile=Frame((150, 360, 1750, 980), mode="place", at=(0.5, 0.5), height=0.42),
        peak=0.9,
        gamma=1.45,
        sat=0.4,
    ),
    # Stars and airglow over New Delhi's lights, from the ISS (NASA).
    Scene(
        "night-sky",
        "source-assets/backdrops/iss073e0685684.jpg",
        desktop=Frame((0, 40, 1920, 1240)),
        mobile=Frame((600, 0, 1320, 1280)),
        peak=1.0,
        gamma=1.3,
        sat=0.45,
        blur=0.003,
    ),
    # California city lights at night, from the ISS (NASA/Reid Wiseman).
    Scene(
        "city-lights",
        "source-assets/backdrops/iss040e091208.jpg",
        desktop=Frame((0, 38, 1920, 1238)),
        mobile=Frame((700, 0, 1418, 1277)),
        peak=1.0,
        gamma=1.3,
        sat=0.5,
        blur=0.003,
    ),
]


def border_colour(img: Image.Image) -> tuple[int, int, int]:
    a = np.asarray(img.convert("RGB"), dtype=np.float32)
    edge = np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)])
    return tuple(int(v) for v in np.median(edge, axis=0))


def retouch(img: Image.Image, ops) -> Image.Image:
    img = img.copy()
    for op, box in ops:
        x0, y0, x1, y1 = box
        if op == "fill":
            # Fill from the pixels just below the box, then feather the seam.
            sample = img.crop((x0, y1, x1, min(img.height, y1 + 40))).resize((x1 - x0, y1 - y0))
            sample = sample.filter(ImageFilter.GaussianBlur(12))
            mask = Image.new("L", img.size, 0)
            ImageDraw.Draw(mask).rectangle(box, fill=255)
            mask = mask.filter(ImageFilter.GaussianBlur(10))
            layer = img.copy()
            layer.paste(sample, (x0, y0))
            img = Image.composite(layer, img, mask)
        elif op == "black":
            mask = Image.new("L", img.size, 0)
            ImageDraw.Draw(mask).ellipse(box, fill=255)
            mask = mask.filter(ImageFilter.GaussianBlur(14))
            ref = img.crop((x0 - 120, y0, x0 - 40, y1)).resize((1, 1), Image.Resampling.BOX).getpixel((0, 0))
            img = Image.composite(Image.new("RGB", img.size, ref), img, mask)
    return img


def compose(src: Image.Image, frame: Frame, size: tuple[int, int]) -> Image.Image:
    W, H = size
    x0, y0, x1, y1 = frame.box
    if frame.mode == "cover":
        bw, bh = x1 - x0, y1 - y0
        target = W / H
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        if bw / bh > target:
            bw = bh * target
        else:
            bh = bw / target
        box = (cx - bw / 2, cy - bh / 2, cx + bw / 2, cy + bh / 2)
        return src.resize(size, Image.Resampling.LANCZOS, box=box)
    crop = src.crop(frame.box)
    bg = border_colour(crop)
    scale = frame.height * H / crop.height
    cw, ch = max(1, round(crop.width * scale)), max(1, round(crop.height * scale))
    crop = crop.resize((cw, ch), Image.Resampling.LANCZOS)
    canvas = Image.new("RGB", size, bg)
    feather = max(8, round(min(cw, ch) * 0.12))
    mask = Image.new("L", (cw, ch), 0)
    ImageDraw.Draw(mask).rectangle((feather, feather, cw - feather, ch - feather), fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather / 2))
    canvas.paste(crop, (round(frame.at[0] * W - cw / 2), round(frame.at[1] * H - ch / 2)), mask)
    return canvas


def grade(img: Image.Image, scene: Scene) -> Image.Image:
    a = np.asarray(img, dtype=np.float32) / 255
    luma = a @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    lo, hi = np.percentile(luma, [0.5, 99.7])
    t = np.clip((luma - lo) / max(hi - lo, 1e-4), 0, 1) ** scene.gamma
    peak = BASE + (PEAK - BASE) * scene.peak
    duo = BASE + (peak - BASE) * t[..., None]
    # Keep a little of the original hue, scaled to the toned brightness.
    duo_luma = duo @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    ratio = np.clip(duo_luma / np.maximum(luma, 0.02), 0, 4)[..., None]
    out = duo * (1 - scene.sat) + np.clip(a * ratio, 0, 1) * scene.sat
    # Soft vignette: edges settle onto the page background.
    h, w = luma.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx / w - 0.5) / 0.62) ** 2 + ((yy / h - 0.5) / 0.62) ** 2)
    v = np.clip(1.15 - 0.55 * d**2, 0.35, 1)[..., None]
    out = BASE + (out - BASE) * v
    # Highlight shoulder: anything brighter than KNEE rolls off smoothly toward CAP, so a plume, the Moon or a
    # lit board reads as a shape but never glows behind small gray text (keeps WCAG AA over the scrim).
    lum = out @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
    base_l = float(BASE @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32))
    over = np.maximum(lum - KNEE, 0)
    rolled = np.where(lum > KNEE, KNEE + (CAP - KNEE) * (1 - np.exp(-over / (CAP - KNEE))), lum)
    gain = (rolled - base_l) / np.maximum(lum - base_l, 1e-4)
    out = BASE + (out - BASE) * np.clip(gain, 0, 1)[..., None]
    # Fine dither so the dark gradients do not band after 8-bit encoding.
    rng = np.random.default_rng(7)
    out = out + (rng.random(out.shape, dtype=np.float32) - 0.5) * (1.6 / 255)
    return Image.fromarray(np.clip(out * 255 + 0.5, 0, 255).astype(np.uint8))


def build(scene: Scene) -> None:
    src = Image.open(os.path.join(ROOT, scene.src)).convert("RGB")
    if scene.retouch:
        src = retouch(src, scene.retouch)
    for suffix, frame, size in (("", scene.desktop, DESKTOP), ("-m", scene.mobile, MOBILE)):
        img = compose(src, frame, size)
        img = img.filter(ImageFilter.GaussianBlur(scene.blur * size[0] * (1.0 if suffix == "" else 1.6)))
        img = grade(img, scene)
        path = os.path.join(OUT, f"{scene.key}{suffix}.webp")
        img.save(path, "WEBP", quality=82, method=6)
        print(f"{os.path.relpath(path, ROOT)}  {img.size[0]}x{img.size[1]}  {os.path.getsize(path) / 1024:.1f} KB")


if __name__ == "__main__":
    import sys

    os.makedirs(OUT, exist_ok=True)
    only = set(sys.argv[1:])  # optional: build just these keys
    for scene in SCENES:
        if not only or scene.key in only:
            build(scene)
