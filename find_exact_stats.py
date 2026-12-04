import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'
img = Image.open(path).convert('L')
w, h = img.size

out_path = r'c:/Users/User/Desktop/семінар/exact_stats_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    stats_box = (int(w * 0.1), int(h * 0.15), int(w * 0.95), int(h * 0.7))
    cropped_stats = img.crop(stats_box)
    cropped_stats = cropped_stats.resize((cropped_stats.width * 2, cropped_stats.height * 2), Image.Resampling.BICUBIC)
    
    text = pytesseract.image_to_string(cropped_stats, config='--psm 6')
    f.write(f"Stats region:\n{text}\n\n")

print("Exact stats test done.")

