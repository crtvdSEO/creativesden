#!/usr/bin/env python3
from pathlib import Path
import shutil

ROOT = Path("/Users/hsmdennis/Desktop/CRTVSDEN")
KIT = ROOT / "campaign-assets"
ASSETS = Path("/Users/hsmdennis/.cursor/projects/Users-hsmdennis-Desktop-CRTVSDEN/assets")

copies = {
    "01-logos": [
        ("Badge-white.png", "badge-white.png"),
        ("White---LOGO.png", "wordmark-white.png"),
        ("ShortPixelOptimized (3)/Badge-white.png", "badge-white-optimized.png"),
        ("ShortPixelOptimized (3)/White---LOGO.png", "wordmark-white-optimized.png"),
    ],
    "03-photography": [
        ("ShortPixelOptimized (3)/MAX_0054 (1).JPG", "hero-pnw-landscape.jpg"),
        ("DEA05042.JPG", "food-plated-entree.jpg"),
        ("Martin&Fatima6.jpg", "wedding-ring-detail.jpg"),
        ("Martin&Fatima4.jpg", "couple-portrait.jpg"),
        ("Martin&Fatima3.png", "couple-portrait-alt.png"),
        ("DSC02586.jpeg", "about-workspace.jpeg"),
        ("mazatlan2022-5.jpg", "travel-5.jpg"),
        ("mazatlan2022-6.jpg", "travel-6.jpg"),
        ("urrieta2022 (106 of 179).jpg", "portrait-106.jpg"),
        ("urrieta2022 (128 of 179).jpg", "portrait-128.jpg"),
        ("DEA00440.JPG", "event-00440.jpg"),
        ("DEA03719.JPG", "event-03719.jpg"),
        ("DEA04758.JPG", "event-04758.jpg"),
        ("DSC01674.jpeg", "event-01674.jpeg"),
        ("DSC01880.jpeg", "event-01880.jpeg"),
        ("Quincianera 2021 copy-23.jpg", "quinceanera-23.jpg"),
        ("Quincianera 2021 copy-55.jpg", "quinceanera-55.jpg"),
        ("Quincianera 2021 copy-144.jpg", "quinceanera-144.jpg"),
        ("P1201290.JPG", "event-p1201290.jpg"),
        ("DEA02310.JPG", "portrait-02310.jpg"),
        ("DEA02536.JPG", "portrait-02536.jpg"),
        ("DEA03861.JPG", "portrait-03861.jpg"),
        ("DEA03906.JPG", "portrait-03906.jpg"),
        ("DEA04569.JPG", "portrait-04569.jpg"),
        ("DEA05090.JPG", "portrait-05090.jpg"),
        ("DEA07655.JPG", "portrait-07655.jpg"),
        ("DSC00853.JPG", "outdoor-00853.jpg"),
        ("DSC01407.jpeg", "event-01407.jpeg"),
        ("DSC01731.jpeg", "event-01731.jpeg"),
        ("#1DEA07008.JPG", "event-07008.jpg"),
        ("#4DEA07069.JPG", "event-07069.jpg"),
        ("Copy of DEA04489.JPG", "event-04489.jpg"),
    ],
    "04-client-work": [
        ("Artboard 1 copy.png", "pimienta-scallops-post.png"),
        ("Brunch Post.png", "pimienta-brunch-post.png"),
        ("Taste WA - Static Post.png", "pimienta-taste-wa-post.png"),
        ("Taste WA - Story.png", "pimienta-taste-wa-story.png"),
        ("GB Social Media R#1-02.png", "greenbridge-02.png"),
        ("GB Social Media R#1-04.png", "greenbridge-04.png"),
    ],
}

for folder, files in copies.items():
    dest_dir = KIT / folder
    dest_dir.mkdir(parents=True, exist_ok=True)
    for src_name, dest_name in files:
        src = ROOT / src_name
        dest = dest_dir / dest_name
        if src.exists():
            shutil.copy2(src, dest)
            print(f"ok  {folder}/{dest_name}")
        else:
            print(f"MISS {src}")

mock_dir = KIT / "05-campaign-mocks"
mock_dir.mkdir(parents=True, exist_ok=True)
mocks = [
    (ASSETS / "ChatGPT_Image_Dec_6__2026__08_04_49_AM-018b00f9-3406-403a-95fc-d18cfd5a721b.webp", "01-necesitas-ayuda-marketing-digital.webp"),
    (ASSETS / "_Co_mo_Funciona__Gui_a_Digital_Neon-bd84e1e9-1cc0-4c2e-80cc-6834c459b843.jpg", "02-como-funciona-revision-25.jpg"),
]
for src, dest_name in mocks:
    if src.exists():
        shutil.copy2(src, mock_dir / dest_name)
        print(f"ok  05-campaign-mocks/{dest_name}")
    else:
        print(f"MISS mock {src}")

# Color swatches as SVG
swatch = KIT / "02-colors" / "palette.svg"
swatch.write_text("""<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="520" viewBox="0 0 1200 520">
  <rect width="1200" height="520" fill="#111"/>
  <text x="40" y="48" fill="#fff" font-family="Arial" font-size="22">SITE — creativesden.vercel.app</text>
  <rect x="40" y="70" width="160" height="160" fill="#000000"/><text x="40" y="255" fill="#fff" font-size="13">#000000 Black</text>
  <rect x="220" y="70" width="160" height="160" fill="#FFFFFF"/><text x="220" y="255" fill="#fff" font-size="13">#FFFFFF White</text>
  <rect x="400" y="70" width="160" height="160" fill="#0066FF"/><text x="400" y="255" fill="#fff" font-size="13">#0066FF Blue</text>
  <rect x="580" y="70" width="160" height="160" fill="#3399FF"/><text x="580" y="255" fill="#fff" font-size="13">#3399FF Blue Light</text>
  <rect x="760" y="70" width="160" height="160" fill="#333333"/><text x="760" y="255" fill="#fff" font-size="13">#333333 Gray Dark</text>
  <rect x="940" y="70" width="160" height="160" fill="#F5F5F5"/><text x="940" y="255" fill="#fff" font-size="13">#F5F5F5 Gray</text>
  <text x="40" y="310" fill="#fff" font-family="Arial" font-size="22">CAMPAIGN MOCK — neon Spanish series</text>
  <rect x="40" y="332" width="200" height="120" fill="#050B1C"/><text x="40" y="475" fill="#fff" font-size="13">#050B1C Navy</text>
  <rect x="260" y="332" width="200" height="120" fill="#0A1628"/><text x="260" y="475" fill="#fff" font-size="13">#0A1628 Navy 2</text>
  <rect x="480" y="332" width="200" height="120" fill="#00E5FF"/><text x="480" y="475" fill="#fff" font-size="13">#00E5FF Cyan</text>
  <rect x="700" y="332" width="200" height="120" fill="#00B8E6"/><text x="700" y="475" fill="#fff" font-size="13">#00B8E6 Cyan 2</text>
  <rect x="920" y="332" width="200" height="120" fill="#F4FBFF"/><text x="920" y="475" fill="#fff" font-size="13">#F4FBFF Off-white</text>
</svg>
""", encoding="utf-8")
print("ok  palette.svg")
print("done")
