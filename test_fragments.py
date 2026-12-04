import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

out_path = r'c:/Users/User/Desktop/семінар/fragments_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for fname in ['Screenshot_1.png', 'Screenshot_10.png', 'Screenshot_50.png', 'Screenshot_100.png']:
        fpath = os.path.join(path, fname)
        if os.path.exists(fpath):
            img = Image.open(fpath)
            w, h = img.size
            bottom_crop = img.crop((0, int(h * 0.65), w, int(h * 0.95)))
            text = pytesseract.image_to_string(bottom_crop, config='--psm 6').strip()
            f.write(f"=== {fname} ===\n{text}\n\n")

print("Fragments test done.")
