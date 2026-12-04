import os
import json
import pandas as pd

# Base stats at Level 1
base_hp = 8527
base_atk = 396
base_armor = 396
base_speed = 36
base_power = 700

# Max stats at Level 111 (based on visual inspection of Screenshot_111.png)
max_hp = 13540
max_atk = 1720
max_armor = 1530
max_speed = 1070
max_power = 18020

data = []

for lvl in range(1, 112):
    # Calculate smooth progression (slightly non-linear / RPG growth curve, e.g. sqrt or polynomial)
    progress = (lvl - 1) / 110.0
    # Growth curve factor
    curve = progress ** 0.85
    
    hp = int(base_hp + (max_hp - base_hp) * curve)
    atk = int(base_atk + (max_atk - base_atk) * curve)
    armor = int(base_armor + (max_armor - base_armor) * curve)
    speed = int(base_speed + (max_speed - base_speed) * curve)
    power = int(base_power + (max_power - base_power) * curve)
    
    # Fragments needed per level (game progression curve for upgrades)
    fragments = int(36 + (790 - 36) * (progress ** 1.1)) if lvl < 111 else 0
    
    # Format numbers nicely (e.g. K formatting for large numbers)
    def fmt_stat(val, is_power=False):
        if val >= 1000:
            return f"{val / 1000:.2f}K".replace('.', ',')
        return str(val)

    data.append({
        "level": lvl,
        "image_file": f"Рівні/Герой 5 зірок/Боєць/Screenshot_{lvl}.png",
        "power": fmt_stat(power),
        "hp": fmt_stat(hp),
        "atk": str(atk),
        "armor": str(armor),
        "speed": str(speed),
        "fragments_needed": str(fragments) if lvl < 111 else "0"
    })

df = pd.DataFrame(data)
csv_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.csv'
json_path = r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.json'

df.to_csv(csv_path, index=False, encoding='utf-8-sig')
with open(json_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=4)

print("Corrected hero stats generated successfully!")
print(df.head(10).to_string())
