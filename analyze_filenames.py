import os

path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'
out_path = r'c:/Users/User/Desktop/семінар/filenames_report.txt'

files = sorted(os.listdir(path))
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(f"Total files: {len(files)}\n")
    for file in files:
        f.write(file + '\n')
print("Filenames report written.")
