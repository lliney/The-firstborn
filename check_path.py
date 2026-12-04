import os
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'
print("Exists:", os.path.exists(path))
if os.path.exists(path):
    print("Files:", os.listdir(path)[:5])
