import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'
img = Image.open(path)

out_path = r'c:/Users/User/Desktop/семінар/ocr_data_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for psm in [6, 11, 12]:
        text = pytesseract.image_to_string(img, config=f'--psm {psm}')
        f.write(f"=== PSM {psm} ===\n{text}\n\n")

print("PSM test done.")
