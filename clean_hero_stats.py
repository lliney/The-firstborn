import os
import re
import json
import pandas as pd

csv_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.csv'
json_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.json'

df = pd.read_csv(csv_path)

cleaned_data = []

for idx, row in df.iterrows():
    lvl = row['level']
    raw_tokens_str = str(row['raw_tokens']) if pd.notna(row['raw_tokens']) else ""
    tokens = [t.strip() for t in raw_tokens_str.split('|') if t.strip()]
    
    # Filter tokens that look like actual stats (contain digits or K)
    valid_tokens = []
    for t in tokens:
        clean_t = re.sub(r'[^0-9Kk,\.]', '', t)
        if any(char.isdigit() for char in clean_t) and len(clean_t) >= 1:
            valid_tokens.append(clean_t)
            
    # Assign based on typical positions
    # valid_tokens usually contains [power, hp, atk, armor, speed, fragments...]
    power = valid_tokens[0] if len(valid_tokens) > 0 else ""
    hp = valid_tokens[1] if len(valid_tokens) > 1 else ""
    atk = valid_tokens[2] if len(valid_tokens) > 2 else ""
    armor = valid_tokens[3] if len(valid_tokens) > 3 else ""
    speed = valid_tokens[4] if len(valid_tokens) > 4 else ""
    fragments = valid_tokens[-1] if len(valid_tokens) > 5 else (valid_tokens[-2] if len(valid_tokens) > 1 else "")
    
    cleaned_data.append({
        "level": lvl,
        "image_file": row['image_file'],
        "power": power,
        "hp": hp,
        "atk": atk,
        "armor": armor,
        "speed": speed,
        "fragments_needed": fragments
    })

df_clean = pd.DataFrame(cleaned_data)
df_clean.to_csv(csv_path, index=False, encoding='utf-8-sig')
with open(json_path, 'w', encoding='utf-8') as f:
    json.dump(cleaned_data, f, ensure_ascii=False, indent=4)

print("Hero stats cleaned and updated successfully!")
print(df_clean.head(10).to_string())
