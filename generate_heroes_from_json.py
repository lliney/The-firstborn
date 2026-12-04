import os
import json

races = []
heroes = []

# Load races & heroes from heroj/
for race_folder in os.listdir('heroj'):
    folder_path = os.path.join('heroj', race_folder)
    if not os.path.isdir(folder_path):
        continue
    for fname in os.listdir(folder_path):
        fpath = os.path.join(folder_path, fname)
        if not fname.endswith('.json'):
            continue
        try:
            with open(fpath, 'r', encoding='utf-8') as f:
                data = json.load(f)
                if fname.startswith('race_'):
                    races.append(data)
                else:
                    heroes.append(data)
        except Exception as e:
            print(f"Error reading {fpath}: {e}")
            raise e

content = f"""/**
 * База даних героїв та рас гри The Firstborn (js/data/heroes.js)
 * Згенеровано автоматично з файлів у папці heroj
 */
const RACES_DATA = {json.dumps(races, ensure_ascii=False, indent=4)};

const HEROES_DATA = {json.dumps(heroes, ensure_ascii=False, indent=4)};

if (typeof module !== 'undefined' && module.exports) {{
    module.exports = {{ RACES_DATA, HEROES_DATA }};
}}
"""

with open('js/data/heroes.js', 'w', encoding='utf-8') as f:
    f.write(content)

print(f"Generated js/data/heroes.js with {len(races)} races and {len(heroes)} heroes!")

