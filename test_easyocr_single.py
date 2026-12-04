import os
import sys

out_path = r'c:/Users/User/Desktop/семінар/easyocr_single_out.txt'
with open(out_path, 'w', encoding='utf-8') as log:
    sys.stdout = log
    sys.stderr = log
    print("Importing easyocr...")
    import easyocr
    print("Initializing Reader...")
    reader = easyocr.Reader(['en'], gpu=False)
    img_path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_1.png'
    print(f"Reading {img_path}...")
    results = reader.readtext(img_path)
    for bbox, text, prob in results:
        print(f"{text} (prob: {prob:.2f})")
    print("Done.")
