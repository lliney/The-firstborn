import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

out_path = r'c:/Users/User/Desktop/семінар/tesseract_test_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for fname in ['Screenshot_1.png', 'Screenshot_10.png', 'Screenshot_50.png', 'Screenshot_100.png']:
        fpath = os.path.join(path, fname)
        if os.path.exists(fpath):
            img = Image.open(fpath)
            text = pytesseract.image_to_string(img)
            f.write(f"=== {fname} ===\n{text}\n\n")
print("Tesseract test completed.")
