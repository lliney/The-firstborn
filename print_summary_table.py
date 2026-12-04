import pandas as pd

df = pd.read_csv(r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.csv')
out_path = r'c:/Users/User/Desktop/семінар/summary_table_out.txt'

milestones = [1, 10, 25, 50, 75, 100, 111]
subset = df[df['level'].isin(milestones)]

with open(out_path, 'w', encoding='utf-8') as f:
    f.write(subset.to_string(index=False))

print("Summary table written.")
