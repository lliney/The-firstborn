import os
import re
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

files = os.listdir(path)
def get_level(fname):
    m = re.search(r'Screenshot_(\d+)\.png', fname)
    return int(m.group(1)) if m else 0

valid_files = [f for f in files if re.match(r'Screenshot_\d+\.png', f)]
valid_files.sort(key=get_level)

results = []
print(f"Total files to process: {len(valid_files)}")

for i, fname in enumerate(valid_files):
    lvl = get_level(fname)
    fpath = os.path.join(path, fname)
    img = Image.open(fpath)
    img_gray = img.convert('L')
    text = pytesseract.image_to_string(img_gray, config='--psm 6')
    
    results.append({
        'level': lvl,
        'filename': fname,
        'raw_text': ' '.join(text.split())
    })
    if (i+1) % 10 == 0:
        print(f"Processed {i+1}/{len(valid_files)}...")

import pandas as pd
df = pd.DataFrame(results)
csv_path = r'c:/Users/User/Desktop/семінар\hero_stats_raw.csv'
df.to_csv(csv_path, index=False, encoding='utf-8-sig')
print(f"Done! Saved to {csv_path}")
