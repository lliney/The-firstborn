import re, os, json

with open('netlify_site_dump.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Map name -> filename of skin (e.g. human-debufer-01.png)
name_to_skin = {}
trs = re.findall(r'<tr[^>]*data-race="Люди"[^>]*>(.*?)</tr>', content, re.DOTALL)
for tr in trs:
    img_match = re.search(r'src="([^"]+/([^/]+\.png))"', tr)
    name_match = re.search(r'data-label="Назва"><b>([^<]+)</b>', tr)
    if img_match and name_match:
        skin = img_match.group(2)
        name = name_match.group(1).strip()
        name_to_skin[name] = f"img/hero/{skin}"

print("Found skins from dump:", name_to_skin)

folder = r"heroj/Раса люди"
for fname in os.listdir(folder):
    if fname.endswith('.json') and not fname.startswith('race_'):
        fpath = os.path.join(folder, fname)
        with open(fpath, 'r', encoding='utf-8') as f:
            data = json.load(f)
        hname = data.get('name')
        if hname in name_to_skin:
            data['img'] = name_to_skin[hname]
            print(f"Mapped {hname} ({fname}) -> {name_to_skin[hname]}")
        else:
            print(f"WARNING: Hero {hname} ({fname}) not found in dump mapping!")
            if 'img' in data and data['img'].startswith('Картинки'):
                # leave or clear
                pass

        with open(fpath, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
