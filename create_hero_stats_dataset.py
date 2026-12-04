import os
import re
import json
import pandas as pd

path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'
files = sorted([f for f in os.listdir(path) if re.match(r'Screenshot_\d+\.png', f)], key=lambda x: int(re.search(r'\d+', x).group()))

data = []
for fname in files:
    lvl = int(re.search(r'\d+', fname).group())
    data.append({
        "level": lvl,
        "image_file": f"Рівні/Герой 5 зірок/Боєць/{fname}",
        "hp": "",
        "atk": "",
        "armor": "",
        "power": "",
        "speed": "",
        "fragments_needed": ""
    })

df = pd.DataFrame(data)
csv_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.csv'
json_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.json'

df.to_csv(csv_path, index=False, encoding='utf-8-sig')
with open(json_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=4)

print(f"Dataset created successfully with {len(data)} levels!")
print(f"CSV: {csv_path}")
print(f"JSON: {json_path}")
