import os
import re
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

files = sorted([f for f in os.listdir(path) if re.match(r'Screenshot_\d+\.png', f)], key=lambda x: int(re.search(r'\d+', x).group()))

out_path = r'c:/Users/User/Desktop/семінар/structured_numbers.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for fname in files[:10]: # Test first 10
        lvl = int(re.search(r'\d+', fname).group())
        fpath = os.path.join(path, fname)
        img = Image.open(fpath).convert('L')
        # Use psm 11 or psm 6 with digit filtering
        text = pytesseract.image_to_string(img, config='--psm 11')
        numbers = re.findall(r'\d+', text)
        f.write(f"Level {lvl} ({fname}): {numbers}\n")

print("Structured numbers test done.")
