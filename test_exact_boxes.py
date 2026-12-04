import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'
img = Image.open(path).convert('L')
w, h = img.size

out_path = r'c:/Users/User/Desktop/семінар/exact_boxes_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    # Let's test cropping different vertical bands on the right side where stats are
    # Stat 1 (Power)
    box_power = (int(w * 0.65), int(h * 0.12), int(w * 0.92), int(h * 0.20))
    p_img = img.crop(box_power).resize((200, 50), Image.Resampling.BICUBIC)
    p_text = pytesseract.image_to_string(p_img, config='--psm 7').strip()
    f.write(f"Power box: {p_text}\n")
    
    # Stat 2 (HP)
    box_hp = (int(w * 0.65), int(h * 0.21), int(w * 0.92), int(h * 0.28))
    hp_img = img.crop(box_hp).resize((200, 50), Image.Resampling.BICUBIC)
    hp_text = pytesseract.image_to_string(hp_img, config='--psm 7').strip()
    f.write(f"HP box: {hp_text}\n")

print("Exact boxes test done.")
