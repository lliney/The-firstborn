import os
import pytesseract
from PIL import Image, ImageEnhance, ImageOps

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

out_path = r'c:/Users/User/Desktop/семінар/preprocess_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for fname in ['Screenshot_1.png', 'Screenshot_10.png', 'Screenshot_50.png', 'Screenshot_100.png']:
        fpath = os.path.join(path, fname)
        if os.path.exists(fpath):
            img = Image.open(fpath).convert('L') # Grayscale
            # Resize 2x
            img = img.resize((img.width * 2, img.height * 2), Image.Resampling.BICUBIC)
            # Enhance contrast
            enhancer = ImageEnhance.Contrast(img)
            img = enhancer.enhance(2.0)
            
            text = pytesseract.image_to_string(img, config='--psm 6').strip()
            f.write(f"=== Preprocessed {fname} ===\n{text}\n\n")

print("Preprocessing test done.")
