import json
import shutil
from pathlib import Path

from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
src_dir = root / "ShortPixelOptimized (3)"
out_dir = root / "media"

# source filename, seo file, category, label, alt EN, alt ES, portfolio
rows = [
    ("DEA00440.JPG", "huevos-benedictinos-papas-restaurante-washington.webp", "restaurantes", "Eggs Benedict",
     "Eggs Benedict served with potatoes, restaurant food photography in Washington",
     "Huevos benedictinos servidos con papas, fotografía gastronómica para restaurante en Washington"),
    ("DEA02310.JPG", "guiso-mariscos-almejas-pan-tostado.webp", "restaurantes", "Seafood stew",
     "Seafood stew with clams and toasted bread, restaurant content in Seattle–Tacoma",
     "Guiso de mariscos con almejas y pan tostado, contenido para restaurante en Seattle–Tacoma"),
    ("DEA02536.JPG", "paella-sarten-restaurante-washington.webp", "restaurantes", "Paella",
     "Paella in the pan ready to serve, menu photography for a Washington restaurant",
     "Paella en sartén lista para servir, fotografía de menú para restaurante en Washington"),
    ("DEA03861.JPG", "huevos-verduras-papas-brunch.webp", "restaurantes", "Brunch plate",
     "Eggs over greens with potatoes, brunch photography for a Pacific Northwest restaurant",
     "Huevos sobre verduras con papas, fotografía de brunch para restaurante en el Pacífico Noroeste"),
    ("DEA03906.JPG", "espresso-martini-sirviendo-bar.webp", "restaurantes", "Espresso martini",
     "Espresso martini being poured into a glass, cocktail photography for a Washington bar",
     "Espresso martini sirviéndose en copa, fotografía de coctelería para bar en Washington"),
    ("DEA04569.JPG", "cocteles-coloridos-bar-restaurante.webp", "restaurantes", "Cocktails",
     "Colorful cocktails at the bar, visual content for a Seattle–Tacoma restaurant",
     "Cócteles coloridos en la barra, contenido visual para restaurante en Seattle–Tacoma"),
    ("DEA05042.JPG", "plato-carne-restaurante-washington.webp", "restaurantes", "Entrée",
     "Plated meat entrée served at a restaurant, food photography in Washington",
     "Plato principal de carne servido en restaurante, fotografía gastronómica en Washington"),
    ("DEA05090.JPG", "garbanzos-crujientes-limon.webp", "restaurantes", "Chickpeas",
     "Crispy chickpeas with lime, appetizer photography for a Washington restaurant",
     "Garbanzos crujientes con limón, fotografía de aperitivo para restaurante en Washington"),
    ("mazatlan2022-5.jpg", "cocteles-tequila-bar-pnw-graham.webp", "restaurantes", "PNW Mexican Restaurants, Graham",
     "Tequila cocktails at a Pacific Northwest Mexican restaurant in Graham",
     "Cócteles de tequila en un restaurante mexicano del Pacífico Noroeste en Graham"),
    ("mazatlan2022-6.jpg", "margarita-tequila-1800-pnw-graham.webp", "restaurantes", "PNW Mexican Restaurants, Graham",
     "Margarita made with 1800 tequila at a Pacific Northwest Mexican restaurant in Graham",
     "Margarita preparada con tequila 1800 en un restaurante mexicano del Pacífico Noroeste en Graham"),
    ("Copy of DEA04489.JPG", "cocteles-bar-restaurante-seattle-tacoma.webp", "restaurantes", "Bar",
     "Cocktails served at a restaurant bar, visual content in Seattle–Tacoma",
     "Cócteles servidos en barra de restaurante, contenido visual en Seattle–Tacoma"),
    ("DEA03719.JPG", "cocteles-botella-tequila-bar.webp", "restaurantes", "Tequila",
     "Cocktails beside a tequila bottle at the bar, restaurant photography in Washington",
     "Cócteles junto a una botella de tequila en la barra, fotografía para restaurante en Washington"),
    ("DEA04758.JPG", "mariachi-restaurante-washington.webp", "restaurantes", "Mariachi",
     "Mariachi performing for guests at a Washington restaurant",
     "Mariachi tocando para clientes en un restaurante de Washington"),
    ("DSC00853.JPG", "quinceanera-vestido-rosa-grupo-washington.webp", "quinceaneras", "Quinceañera",
     "Quinceañera in a pink gown with her court, quinceañera photography in Washington",
     "Quinceañera con vestido rosa acompañada por su grupo, fotografía de quinceañera en Washington"),
    ("DSC01407.jpeg", "bendicion-quinceanera-iglesia.webp", "quinceaneras", "Blessing",
     "Quinceañera blessing inside the church, ceremony photography in Washington",
     "Bendición de quinceañera dentro de la iglesia, fotografía de ceremonia en Washington"),
    ("DSC01674.jpeg", "quinceanera-vestido-rojo-negro-muelle.webp", "quinceaneras", "Quinceañera",
     "Quinceañera in a red and black gown on a waterfront pier in Washington",
     "Quinceañera con vestido rojo y negro en un muelle frente al agua en Washington"),
    ("DSC01731.jpeg", "retrato-quinceanera-corona-ramo.webp", "quinceaneras", "Portrait",
     "Quinceañera portrait with crown and bouquet, quinceañera photography in Seattle–Tacoma",
     "Retrato de quinceañera con corona y ramo, fotografía de quinceañera en Seattle–Tacoma"),
    ("urrieta2022 (128 of 179).jpg", "pastel-quinceanera-numero-15.webp", "quinceaneras", "Cake",
     "Quinceañera cake decorated with the number 15, party photography in Washington",
     "Pastel de quinceañera decorado con el número 15, fotografía de fiesta en Washington"),
    ("#1DEA07008.JPG", "quinceanera-vestido-rosa-pergola.webp", "quinceaneras", "Quinceañera",
     "Quinceañera in a pink gown under a pergola, quinceañera portrait in Washington",
     "Quinceañera con vestido rosa bajo una pérgola, retrato de quinceañera en Washington"),
    ("#4DEA07069.JPG", "quinceanera-vestido-rosa-jardin.webp", "quinceaneras", "Quinceañera",
     "Quinceañera in a pink gown in a garden, quinceañera photography in the Pacific Northwest",
     "Quinceañera con vestido rosa en un jardín, fotografía de quinceañera en el Pacífico Noroeste"),
    ("DSC02586.jpeg", "pastel-quinceanera-decoracion-roja.webp", "quinceaneras", "Cake",
     "Quinceañera cake with red decor, reception photography in Washington",
     "Pastel de quinceañera con decoración roja, fotografía de recepción en Washington"),
    ("urrieta2022 (106 of 179).jpg", "retrato-enmarcado-quinceanera-regalos.webp", "quinceaneras", "Portrait",
     "Framed quinceañera portrait beside the gifts, party photography in Washington",
     "Retrato enmarcado de quinceañera junto a los regalos, fotografía de fiesta en Washington"),
    ("Quincianera 2021 copy-23.jpg", "quinceanera-sentada-ramo-retrato.webp", "quinceaneras", "Portrait",
     "Quinceañera seated while holding her bouquet, quinceañera portrait in Seattle–Tacoma",
     "Quinceañera sentada sosteniendo su ramo, retrato de quinceañera en Seattle–Tacoma"),
    ("Quincianera 2021 copy-55.jpg", "quinceanera-puente-blanco-washington.webp", "quinceaneras", "Quinceañera",
     "Quinceañera posing on a white bridge, quinceañera photography in Washington",
     "Quinceañera posando en un puente blanco, fotografía de quinceañera en Washington"),
    ("Quincianera 2021 copy-144.jpg", "retrato-familiar-quinceanera.webp", "quinceaneras", "Family",
     "Quinceañera in a family portrait during her celebration in Washington",
     "Quinceañera en retrato familiar durante su celebración en Washington"),
    ("DSC01880.jpeg", "salon-recepcion-quinceanera-washington.webp", "quinceaneras", "Reception",
     "Decorated hall for a quinceañera reception in Washington",
     "Salón decorado para recepción de quinceañera en Washington"),
    ("DEA07655.JPG", "pareja-nieve-bosque-uniforme-militar.webp", "bodas", "Couple",
     "Couple in a snowy forest, one in military uniform, portrait in Washington",
     "Pareja en un bosque nevado, uno con uniforme militar, retrato en Washington"),
    ("Martin&Fatima4.jpg", "propuesta-marry-me-luces-corazon.webp", "bodas", "Proposal",
     "Marriage proposal with a “Marry Me” sign and heart-shaped lights in Washington",
     "Propuesta de matrimonio con letrero “Marry Me” y luces en forma de corazón en Washington"),
    ("Martin&Fatima6.jpg", "anillo-compromiso-mano-primer-plano.webp", "bodas", "Ring",
     "Close-up of an engagement ring on a hand, proposal photography in Seattle–Tacoma",
     "Primer plano de anillo de compromiso en la mano, fotografía de propuesta en Seattle–Tacoma"),
    ("Martin&Fatima3.png", "propuesta-matrimonio-corazon-luces.webp", "bodas", "Proposal",
     "Marriage proposal in front of a heart made of lights, photography in Washington",
     "Propuesta de matrimonio frente a un corazón de luces, fotografía en Washington"),
    ("P1201290.JPG", "mariachi-invitados-evento-washington.webp", "negocios", "Mariachi",
     "Mariachi performing among guests during an event in Washington",
     "Mariachi tocando entre invitados durante un evento en Washington"),
    ("GB Social Media R#1-02.png", "greenbridge-cafe-chef-redes-sociales.webp", "restaurantes negocios", "Greenbridge",
     "Greenbridge Cafe chef social graphic, restaurant content in Washington",
     "Gráfica social del chef de Greenbridge Cafe, contenido para restaurante en Washington"),
    ("GB Social Media R#1-04.png", "greenbridge-cafe-logo.webp", "negocios", "Greenbridge",
     "Greenbridge Cafe logo",
     "Logo de Greenbridge Cafe"),
    ("Artboard 1 copy.png", "pimienta-vieiras-selladas-redes-sociales.webp", "restaurantes negocios", "Pimienta",
     "Pan-seared scallops from Pimienta Bistro, social graphic for a Washington restaurant",
     "Vieiras selladas de Pimienta Bistro, gráfica social para restaurante en Washington"),
    ("Brunch Post.png", "pimienta-brunch-domingo-grafica.webp", "restaurantes negocios", "Pimienta",
     "Sunday brunch graphic for Pimienta Bistro in Washington",
     "Gráfica del brunch dominical de Pimienta Bistro en Washington"),
    ("Taste WA - Story.png", "pimienta-vieiras-taste-washington-story.webp", "restaurantes negocios", "Taste Washington",
     "Pimienta Bistro scallops story for Taste WA in Washington",
     "Historia de vieiras de Pimienta Bistro para Taste WA en Washington"),
]

photos = []
missing = []
for source, dest, cat, label, alt_en, alt_es in rows:
    src = src_dir / source
    if not src.exists():
        missing.append(source)
        continue
    image = ImageOps.exif_transpose(Image.open(src))
    image.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
    if dest.endswith(".webp"):
        if image.mode not in ("RGB", "RGBA"):
            image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
        image.save(out_dir / dest, "WEBP", quality=78, method=4)
    else:
        image.save(out_dir / dest)
    photos.append({
        "file": dest,
        "w": image.width,
        "h": image.height,
        "cat": cat,
        "label": label,
        "altEn": alt_en,
        "altEs": alt_es,
    })
    print(f"{dest} {image.width}x{image.height}")

shutil.copyfile(root / "Badge-white.png", root / "creatives-den-logo-insignia.png")
white = src_dir / "White---LOGO.png"
if white.exists():
    shutil.copyfile(white, root / "creatives-den-logo-blanco.png")
    print("copied white logo")
else:
    missing.append("White---LOGO.png")

catalog = root / "src" / "photo-catalog.mjs"
catalog.write_text(
    "export const PHOTOS = " + json.dumps(photos, ensure_ascii=False, indent=2) + ";\n",
    encoding="utf-8",
)
print(f"WROTE {len(photos)} photos")
if missing:
    print("MISSING " + ", ".join(missing))
