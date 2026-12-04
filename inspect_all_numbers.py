import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'
img = Image.open(path)

data = pytesseract.image_to_data(img, config='--psm 11', output_type=pytesseract.Output.DICT)

out_path = r'c:/Users/User/Desktop/семінар/numbers_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for i in range(len(data['text'])):
        txt = data['text'][i].strip()
        if txt:
            f.write(f"x={data['left'][i]}, y={data['top'][i]}, w={data['width'][i]}, h={data['height'][i]} | {txt} (conf: {data['conf'][i]})\n")

print("Numbers inspection done.")
