import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'
img = Image.open(path).convert('L')
w, h = img.size

out_path = r'c:/Users/User/Desktop/семінар/bands_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    # Split into 5 horizontal strips
    strip_h = h // 5
    for i in range(5):
        box = (0, i * strip_h, w, (i + 1) * strip_h)
        cropped = img.crop(box)
        text = pytesseract.image_to_string(cropped, config='--psm 6').strip()
        f.write(f"=== Strip {i+1} (y: {i*strip_h}-{(i+1)*strip_h}) ===\n{text}\n\n")

print("Bands inspection done.")
