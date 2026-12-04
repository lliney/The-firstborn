import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'
img = Image.open(path).convert('L')
w, h = img.size

out_path = r'c:/Users/User/Desktop/семінар/regions_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    regions = {
        "top_banner": (0, 0, w, int(h * 0.2)),
        "stats_panel": (0, int(h * 0.2), w, int(h * 0.6)),
        "bottom_fragments": (0, int(h * 0.6), w, h)
    }
    for name, box in regions.items():
        cropped = img.crop(box)
        text = pytesseract.image_to_string(cropped, config='--psm 6').strip()
        f.write(f"=== {name} ===\n{text}\n\n")

print("Regions test done.")
