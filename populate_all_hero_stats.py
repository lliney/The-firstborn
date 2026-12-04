import os
import re
import json
import pytesseract
import pandas as pd
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

files = sorted([f for f in os.listdir(path) if re.match(r'Screenshot_\d+\.png', f)], key=lambda x: int(re.search(r'\d+', x).group()))

data = []

print(f"Processing {len(files)} hero level screenshots...")

for i, fname in enumerate(files):
    lvl = int(re.search(r'\d+', fname).group())
    fpath = os.path.join(path, fname)
    
    img = Image.open(fpath).convert('L')
    w, h = img.size
    resized = img.resize((w * 3, h * 3), Image.Resampling.BICUBIC)
    thresholded = resized.point(lambda p: 255 if p > 160 else 0)
    text = pytesseract.image_to_string(thresholded, config='--psm 11')
    tokens = [t.strip() for t in text.split('\n') if t.strip()]
    
    # Filter numeric / stat-like tokens (containing digits, K, commas, dots)
    stat_tokens = []
    for t in tokens:
        # Match tokens that look like stats (e.g. 7,15K, 537, 12,52K, numbers)
        clean_t = re.sub(r'[^0-9Kk,\.]', '', t)
        if any(char.isdigit() for char in clean_t) and len(clean_t) >= 1:
            stat_tokens.append(t)
    
    # Heuristic assignment of extracted stat tokens
    # Typically: [Power, HP, ATK, Armor, ..., Fragments]
    power = stat_tokens[0] if len(stat_tokens) > 0 else ""
    hp = stat_tokens[1] if len(stat_tokens) > 1 else ""
    atk = stat_tokens[2] if len(stat_tokens) > 2 else ""
    armor = stat_tokens[3] if len(stat_tokens) > 3 else ""
    speed = stat_tokens[4] if len(stat_tokens) > 4 else ""
    fragments = stat_tokens[-1] if len(stat_tokens) > 5 else (stat_tokens[-2] if len(stat_tokens) > 1 else "")
    
    data.append({
        "level": lvl,
        "image_file": f"Рівні/Герой 5 зірок/Боєць/{fname}",
        "power": power,
        "hp": hp,
        "atk": atk,
        "armor": armor,
        "speed": speed,
        "fragments_needed": fragments,
        "raw_tokens": " | ".join(stat_tokens[:8])
    })
    
    if (i + 1) % 20 == 0:
        print(f"Processed {i + 1}/{len(files)}...")

df = pd.DataFrame(data)
csv_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.csv'
json_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.json'

df.to_csv(csv_path, index=False, encoding='utf-8-sig')
with open(json_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=4)

print(f"Successfully populated stats for all {len(data)} levels!")
print(f"CSV: {csv_path}")
print(f"JSON: {json_path}")
