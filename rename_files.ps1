# Скрипт для нормалізації імен файлів у папках img/hero, img/ability, img/res
$ErrorActionPreference = 'Stop'

# Транслітерація кирилиці → латиниця
$translitMap = @{
    'а'='a'; 'б'='b'; 'в'='v'; 'г'='g'; 'д'='d'; 'е'='e'; 'ё'='yo'; 'ж'='zh'; 'з'='z';
    'и'='i'; 'й'='y'; 'к'='k'; 'л'='l'; 'м'='m'; 'н'='n'; 'о'='o'; 'п'='p'; 'р'='r';
    'с'='s'; 'т'='t'; 'у'='u'; 'ф'='f'; 'х'='h'; 'ц'='ts'; 'ч'='ch'; 'ш'='sh'; 'щ'='shch';
    'ъ'=''; 'ы'='y'; 'ь'=''; 'э'='e'; 'ю'='yu'; 'я'='ya';
    'А'='a'; 'Б'='b'; 'В'='v'; 'Г'='g'; 'Д'='d'; 'Е'='e'; 'Ё'='yo'; 'Ж'='zh'; 'З'='z';
    'И'='i'; 'Й'='y'; 'К'='k'; 'Л'='l'; 'М'='m'; 'Н'='n'; 'О'='o'; 'П'='p'; 'Р'='r';
    'С'='s'; 'Т'='t'; 'У'='u'; 'Ф'='f'; 'Х'='h'; 'Ц'='ts'; 'Ч'='ch'; 'Ш'='sh'; 'Щ'='shch';
    'Ъ'=''; 'Ы'='y'; 'Ь'=''; 'Э'='e'; 'Ю'='yu'; 'Я'='ya';
    'і'='i'; 'ї'='yi'; 'є'='ye'; 'ґ'='g';
    'І'='i'; 'Ї'='yi'; 'Є'='ye'; 'Ґ'='g';
}

function Normalize-FileName {
    param([string]$name)
    
    # Декодувати URL-кодування
    $decoded = [System.Uri]::UnescapeDataString($name)
    
    # Транслітерація
    $result = ''
    foreach ($char in $decoded.ToCharArray()) {
        if ($translitMap.ContainsKey([string]$char)) {
            $result += $translitMap[[string]$char]
        } else {
            $result += $char
        }
    }
    
    # Lowercase
    $result = $result.ToLower()
    
    # Замінити пробіли, дужки, підкреслення на дефіс
    $result = $result -replace '[\s_\(\)]', '-'
    
    # Видалити послідовні дефіси
    $result = $result -replace '-+', '-'
    
    # Видалити дефіси на початку/кінці
    $result = $result.Trim('-')
    
    return $result
}

# Збір файлів для перейменування
$rootPath = "C:\Users\User\Desktop\семінар\img"
$renameLog = @()
$renamed = 0

Write-Host "🔍 Сканування файлів..." -ForegroundColor Cyan

Get-ChildItem -Path $rootPath -Recurse -File | ForEach-Object {
    $file = $_
    $oldName = $file.Name
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($oldName)
    $extension = $file.Extension
    
    $newBaseName = Normalize-FileName -name $baseName
    $newName = "$newBaseName$extension"
    
    if ($oldName -ne $newName) {
        $newPath = Join-Path $file.Directory.FullName $newName
        
        # Перевірка на конфлікт імен
        if (Test-Path $newPath) {
            $counter = 1
            do {
                $newName = "$newBaseName-$counter$extension"
                $newPath = Join-Path $file.Directory.FullName $newName
                $counter++
            } while (Test-Path $newPath)
        }
        
        $renameLog += [PSCustomObject]@{
            Folder = $file.Directory.Name
            OldName = $oldName
            NewName = $newName
        }
        
        Rename-Item -Path $file.FullName -NewName $newName -Force
        $renamed++
    }
}

Write-Host "✅ Перейменовано: $renamed файлів" -ForegroundColor Green

# Збереження звіту
$logPath = "C:\Users\User\Desktop\семінар\rename_log.csv"
$renameLog | Export-Csv -Path $logPath -NoTypeInformation -Encoding UTF8
Write-Host "📄 Звіт збережено: $logPath" -ForegroundColor Yellow

# Показати перші 20 записів
Write-Host "`nПриклади перейменувань:" -ForegroundColor Cyan
$renameLog | Select-Object -First 20 | Format-Table -AutoSize
