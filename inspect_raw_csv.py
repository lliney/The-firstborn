import pandas as pd

df = pd.read_csv(r'c:/Users/User/Desktop/семінар/hero_stats_raw.csv')
out_path = r'c:/Users/User/Desktop/семінар/csv_inspection.txt'

with open(out_path, 'w', encoding='utf-8') as f:
    for idx, row in df.iterrows():
        if row['level'] in [1, 10, 25, 50, 75, 100, 111]:
            f.write(f"Level {row['level']} ({row['filename']}): {row['raw_text'][:200]}\n\n")

print("Inspection written.")
