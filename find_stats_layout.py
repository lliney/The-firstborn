import os
import pytesseract
from PIL import Image

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць/Screenshot_50.png'
img = Image.open(path)
w, h = img.size
print(f"Image size: {w}x{h}")

out_path = r'c:/Users/User/Desktop/семінар/crop_test_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    # Let's slice the image into horizontal strips or vertical regions
    # E.g., top, middle, bottom, left, right
    strips = [
        ("top_half", (0, 0, w, h//2)),
        ("bottom_half", (0, h//2, w, h)),
        ("left_half", (0, 0, w//2, h)),
        ("right_half", (w//2, 0, w, h)),
        ("center", (w//4, h//4, 3*w//4, 3*h//4)),
        ("bottom_strip", (0, int(h*0.7), w, h)),
        ("top_strip", (0, 0, w, int(h*0.3))),
    ]
    for name, box in strips:
        cropped = img.crop(box)
        text = pytesseract.image_to_string(cropped, config='--psm 6').strip()
        f.write(f"=== {name} {box} ===\n{text}\n\n")

print("Crop test done.")
