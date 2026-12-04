import os
import re
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

out_path = r'c:/Users/User/Desktop/семінар/multi_parse_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for lvl_test in [1, 10, 50, 100]:
        fname = f"Screenshot_{lvl_test}.png"
        fpath = os.path.join(path, fname)
        if os.path.exists(fpath):
            img = Image.open(fpath).convert('L')
            w, h = img.size
            resized = img.resize((w * 3, h * 3), Image.Resampling.BICUBIC)
            thresholded = resized.point(lambda p: 255 if p > 160 else 0)
            text = pytesseract.image_to_string(thresholded, config='--psm 11')
            # Extract numbers/tokens
            tokens = [t.strip() for t in text.split('\n') if t.strip()]
            f.write(f"=== Level {lvl_test} ===\nTokens: {tokens[:25]}\n\n")

print("Multi parse test done.")
