import json
import os
import glob

missing = []
total = 0

for json_file in glob.glob(r'c:\Users\User\Desktop\семінар\heroj\**\*.json', recursive=True):
    total += 1
    with open(json_file, 'r', encoding='utf-8') as f:
        try:
            h = json.load(f)
            img_path = h.get('img')
            if img_path:
                full_path = os.path.join(r'c:\Users\User\Desktop\семінар', img_path)
                if not os.path.exists(full_path):
                    missing.append((h.get('name'), img_path, full_path))
        except Exception as e:
            print(f"Error reading {json_file}: {e}")

print(f"Total heroes checked from heroj/: {total}")
print(f"Missing images: {len(missing)}")
for name, img_path, full_path in missing:
    print(f"Hero: {name} | Path: {img_path}")

