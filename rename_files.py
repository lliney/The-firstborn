import os
import re
from pathlib import Path
import urllib.parse

# Таблиця транслітерації
TRANSLIT = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'zh', 'з': 'z',
    'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r',
    'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'h', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch',
    'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
    'А': 'a', 'Б': 'b', 'В': 'v', 'Г': 'g', 'Д': 'd', 'Е': 'e', 'Ё': 'yo', 'Ж': 'zh', 'З': 'z',
    'И': 'i', 'Й': 'y', 'К': 'k', 'Л': 'l', 'М': 'm', 'Н': 'n', 'О': 'o', 'П': 'p', 'Р': 'r',
    'С': 's', 'Т': 't', 'У': 'u', 'Ф': 'f', 'Х': 'h', 'Ц': 'ts', 'Ч': 'ch', 'Ш': 'sh', 'Щ': 'shch',
    'Ъ': '', 'Ы': 'y', 'Ь': '', 'Э': 'e', 'Ю': 'yu', 'Я': 'ya',
    'і': 'i', 'ї': 'yi', 'є': 'ye', 'ґ': 'g',
    'І': 'i', 'Ї': 'yi', 'Є': 'ye', 'Ґ': 'g',
}

def normalize_filename(name):
    """Нормалізує ім'я файлу: транслітерація, lowercase, kebab-case"""
    # Декодувати URL-кодування
    decoded = urllib.parse.unquote(name)
    
    # Транслітерація
    result = ''.join(TRANSLIT.get(c, c) for c in decoded)
    
    # Lowercase
    result = result.lower()
    
    # Замінити пробіли, підкреслення, дужки на дефіс
    result = re.sub(r'[\s_()]+', '-', result)
    
    # Видалити послідовні дефіси
    result = re.sub(r'-+', '-', result)
    
    # Видалити дефіси на початку/кінці
    result = result.strip('-')
    
    return result

def main():
    root = Path(r"C:\Users\User\Desktop\семінар\img")
    
    if not root.exists():
        print(f"❌ Папка не знайдена: {root}")
        return
    
    print("🔍 Сканування файлів...")
    
    rename_log = []
    renamed_count = 0
    
    # Отримати всі файли рекурсивно
    for file_path in root.rglob("*"):
        if not file_path.is_file():
            continue
        
        old_name = file_path.name
        base_name = file_path.stem
        extension = file_path.suffix
        
        new_base_name = normalize_filename(base_name)
        new_name = f"{new_base_name}{extension}"
        
        if old_name != new_name:
            new_path = file_path.parent / new_name
            
            # Перевірка на конфлікт імен
            counter = 1
            while new_path.exists():
                new_name = f"{new_base_name}-{counter}{extension}"
                new_path = file_path.parent / new_name
                counter += 1
            
            # Перейменування
            try:
                file_path.rename(new_path)
                rename_log.append({
                    'folder': file_path.parent.name,
                    'old': old_name,
                    'new': new_name
                })
                renamed_count += 1
            except Exception as e:
                print(f"⚠️  Помилка: {old_name} → {e}")
    
    print(f"\n✅ ПЕРЕЙМЕНОВАНО: {renamed_count} файлів")
    
    # Показати приклади
    if rename_log:
        print("\n📋 Приклади перейменувань (перші 30):")
        for entry in rename_log[:30]:
            print(f"  {entry['folder']:10} | {entry['old']} → {entry['new']}")
    
    # Збереження звіту
    log_path = Path(r"C:\Users\User\Desktop\семінар\rename_log.txt")
    with open(log_path, 'w', encoding='utf-8') as f:
        f.write(f"Перейменовано {renamed_count} файлів\n\n")
        for entry in rename_log:
            f.write(f"{entry['folder']} | {entry['old']} → {entry['new']}\n")
    
    print(f"\n📄 Повний звіт збережено: {log_path}")
    
    # Перевірка після
    print("\n=== ПЕРЕВІРКА ПІСЛЯ ===")
    for folder in ['hero', 'ability', 'res']:
        folder_path = root / folder
        if folder_path.exists():
            count = len(list(folder_path.glob("*")))
            print(f"  {folder}: {count} файлів")
    
    # Перевірка на проблемні імена
    bad_files = []
    for file_path in root.rglob("*"):
        if file_path.is_file():
            # Перевірка: чи є ще URL-кодування або кирилиця
            if '%' in file_path.name or re.search(r'[А-Яа-яЁёІіЇїЄєҐґ]', file_path.name):
                bad_files.append(file_path.name)
    
    if bad_files:
        print(f"\n⚠️  Залишилось проблемних файлів: {len(bad_files)}")
        for name in bad_files[:10]:
            print(f"  - {name}")
    else:
        print("\n🎉 Всі файли мають коректні імена!")

if __name__ == '__main__':
    main()
