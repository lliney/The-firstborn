import os
import re
import pytesseract
from PIL import Image, ImageEnhance, ImageOps

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'

img = Image.open(path)
w, h = img.size

# Let's try different crops and preprocessing
out_path = r'c:/Users/User/Desktop/семінар/detailed_extract_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    # Convert to grayscale
    gray = img.convert('L')
    # Resize 3x for better OCR on small numbers
    resized = gray.resize((w * 3, h * 3), Image.Resampling.BICUBIC)
    
    # Thresholding to make text crisp black on white
    thresholded = resized.point(lambda p: 255 if p > 160 else 0)
    
    text = pytesseract.image_to_string(thresholded, config='--psm 6')
    f.write(f"=== Thresholded PSM 6 ===\n{text}\n\n")
    
    # Also test psm 11 (sparse text)
    text11 = pytesseract.image_to_string(thresholded, config='--psm 11')
    f.write(f"=== Thresholded PSM 11 ===\n{text11}\n\n")

print("Detailed extract test done.")
