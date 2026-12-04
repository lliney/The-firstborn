import os
import sys

out_path = r'c:/Users/User/Desktop/семінар/ocr_output.txt'
with open(out_path, 'w', encoding='utf-8') as log:
    log.write("Starting script...\n")
    sys.stdout = log
    sys.stderr = log

    import easyocr
    log.write("EasyOCR imported.\n")
    reader = easyocr.Reader(['en'], gpu=False)
    log.write("Reader initialized.\n")

    path = r'c:/Users/User/Desktop/семінар/Рівні/Герой 5 зірок/Боєць'
    sample_files = ['Screenshot_1.png', 'Screenshot_10.png', 'Screenshot_50.png', 'Screenshot_100.png']
    for sf in sample_files:
        fpath = os.path.join(path, sf)
        if os.path.exists(fpath):
            log.write(f"\n--- {sf} ---\n")
            results = reader.readtext(fpath)
            for bbox, text, prob in results:
                log.write(f"  {text} (prob: {prob:.2f})\n")
    log.write("Done.\n")
