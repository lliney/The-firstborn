import pandas as pd
df = pd.read_csv(r'c:/Users/User/Desktop/семінар/Рівні/hero_level_stats.csv')
print(df.head(15).to_string())
print("Total rows:", len(df))
