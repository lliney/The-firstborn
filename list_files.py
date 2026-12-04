import os

path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'
out_path = r'c:/Users/User/Desktop/семінар/file_list.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    f.write(f'Path exists: {os.path.exists(path)}\n')
    if os.path.exists(path):
        files = sorted(os.listdir(path))
        f.write(f'Total files: {len(files)}\n')
        for file in files:
            f.write(file + '\n')
print('Done writing file list.')

