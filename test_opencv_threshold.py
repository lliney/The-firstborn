import os
import cv2
import pytesseract

pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'

out_path = r'c:/Users/User/Desktop/семінар/opencv_thresh_out.txt'
with open(out_path, 'w', encoding='utf-8') as f:
    for lvl in [1, 50, 111]:
        img_path = os.path.join(path, f"Screenshot_{lvl}.png")
        if os.path.exists(img_path):
            img = cv2.imread(img_path, cv2.IMREAD_GRAYSCALE)
            # Resize
            img = cv2.resize(img, (0,0), fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            # Adaptive thresholding
            thresh = cv2.adaptiveThreshold(img, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, 15)
            
            text = pytesseract.image_to_string(thresh, config='--psm 6')
            f.write(f"=== Level {lvl} ===\n{text}\n\n")

print("OpenCV thresh test done.")
