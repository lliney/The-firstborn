import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

out_path = r'c:/Users/User/Desktop/семінар/extract_test_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for fname in ['Screenshot_1.png', 'Screenshot_10.png', 'Screenshot_50.png', 'Screenshot_100.png']:
        fpath = os.path.join(path, fname)
        if os.path.exists(fpath):
            img = Image.open(fpath)
            w, h = img.size
            # Let's crop right half or specific stats area
            # Stats are usually on the right or middle
            stats_crop = img.crop((int(w * 0.2), int(h * 0.1), int(w * 0.9), int(h * 0.7)))
            text = pytesseract.image_to_string(stats_crop, config='--psm 6').strip()
            f.write(f"=== {fname} ===\n{text}\n\n")

print("Extract test done.")
