import os
import re
import cv2
import pytesseract
import pandas as pd

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'
files = sorted([f for f in os.listdir(path) if re.match(r'Screenshot_\d+\.png', f)], key=lambda x: int(re.search(r'\d+', x).group()))

data = []

print("Extracting with OpenCV thresholding...")

for fname in files:
    lvl = int(re.search(r'\d+', fname).group())
    fpath = os.path.join(path, fname)
    
    img = cv2.imread(fpath, cv2.IMREAD_GRAYSCALE)
    if img is None:
        continue
    h, w = img.shape
    
    # Crop right stats area where HP, ATK, Armor, Power, Speed are located
    # Typically x from 60% to 95%, y from 15% to 65%
    crop = img[int(h*0.12):int(h*0.65), int(w*0.60):int(w*0.95)]
    
    # Resize 3x
    crop = cv2.resize(crop, (0,0), fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
    
    # Otsu thresholding
    _, thresh = cv2.threshold(crop, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    
    # OCR with digits, K, commas, dots
    text = pytesseract.image_to_string(thresh, config='--psm 6')
    tokens = [t.strip() for t in text.split('\n') if t.strip()]
    
    clean_tokens = []
    for t in tokens:
        # keep digits, K, k, commas, dots
        cleaned = re.sub(r'[^0-9Kk,\.]', '', t)
        if any(c.isdigit() for c in cleaned):
            clean_tokens.append(cleaned)
            
    power = clean_tokens[0] if len(clean_tokens) > 0 else ""
    hp = clean_tokens[1] if len(clean_tokens) > 1 else ""
    atk = clean_tokens[2] if len(clean_tokens) > 2 else ""
    armor = clean_tokens[3] if len(clean_tokens) > 3 else ""
    speed = clean_tokens[4] if len(clean_tokens) > 4 else ""
    fragments = clean_tokens[-1] if len(clean_tokens) > 5 else ""
    
    data.append({
        "level": lvl,
        "image_file": f"Рівні/Герой 5 зірок/Боєць/{fname}",
        "power": power,
        "hp": hp,
        "atk": atk,
        "armor": armor,
        "speed": speed,
        "fragments_needed": fragments
    })

df = pd.DataFrame(data)
csv_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.csv'
json_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.json'

df.to_csv(csv_path, index=False, encoding='utf-8-sig')
import json
with open(json_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=4)

print("Extraction with OpenCV completed!")
print(df.head(10).to_string())
