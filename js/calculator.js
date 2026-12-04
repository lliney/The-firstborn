/**
 * Калькулятор крафту (js/calculator.js)
 */

function initCalculator() {
    const container = document.getElementById('calculator-container');
    if (!container) return;

    // Створення інтерфейсу
    container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div class="md:col-span-1 space-y-4">
                <select id="calc-item-select" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
                    <option value="">Виберіть предмет...</option>
                </select>
                <input type="number" id="calc-qty" value="1" min="1" class="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 text-white">
                <button id="calc-btn" class="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 rounded-lg">Розрахувати</button>
            </div>
            <div class="md:col-span-2">
                <div id="calc-results" class="space-y-4">
                    <p class="text-slate-400">Результати розрахунку з'являться тут...</p>
                </div>
            </div>
        </div>
    `;

// Заповнення випадаючого списку з очікуванням даних
    const select = document.getElementById('calc-item-select');
    
    function populateSelect() {
        if (typeof RECIPES_DATA !== 'undefined' && RECIPES_DATA.length > 0) {
            const addedNames = new Set();
            RECIPES_DATA.forEach(recipe => {
                if (!recipe.output || !recipe.output.name) return;
                const name = recipe.output.name;
                if (!addedNames.has(name)) {
                    addedNames.add(name);
                    const option = document.createElement('option');
                    option.value = name;
                    option.textContent = name;
                    select.appendChild(option);
                }
            });
        } else {
            setTimeout(populateSelect, 100); // Очікуємо 100мс
        }
    }
    populateSelect();

    // Логіка розрахунку
    document.getElementById('calc-btn').addEventListener('click', () => {
        const itemName = select.value;
        const qty = parseInt(document.getElementById('calc-qty').value);
        if (!itemName || isNaN(qty)) return;

        const totals = {};
        
        // Массив для побудови дерева залежностей
        const treeNodes = [];

        function calculate(name, amount, depth = 0, path = []) {
            if (path.includes(name) || depth > 30) {
                // Захист від нескінченної рекурсії (циклічних залежностей)
                totals[name] = (totals[name] || 0) + amount;
                treeNodes.push({ name, amount, depth, hasRecipe: false, note: '(цикл)' });
                return;
            }

            const recipe = RECIPES_DATA.find(r => r.output && r.output.name === name);
            
            // Зберігаємо елемент дерева для візуалізації
            treeNodes.push({ name, amount, depth, hasRecipe: !!recipe });

            if (!recipe || !recipe.ingredients || recipe.ingredients.length === 0) {
                totals[name] = (totals[name] || 0) + amount;
                return;
            }
            const newPath = [...path, name];
            recipe.ingredients.forEach(ing => {
                if (!ing || !ing.name) return;
                const countStr = ing.count !== undefined && ing.count !== null ? String(ing.count) : '1';
                const cleanCount = countStr.replace(/[^\d]/g, '');
                const countVal = parseInt(cleanCount) || 1;
                const ingQty = countVal * amount;
                calculate(ing.name, ingQty, depth + 1, newPath);
            });
        }

        calculate(itemName, qty);

        // Побудова HTML для дерева залежностей
        let treeHTML = `<h4 class="text-md font-bold text-slate-300 mb-2">Дерево ресурсів:</h4>`;
        treeHTML += `<div class="bg-slate-900/50 p-4 border border-slate-700 rounded-lg font-mono text-sm space-y-1">`;
        
        treeNodes.forEach(node => {
            const prefix = depthToPrefix(node.depth);
            const styleClass = node.hasRecipe ? 'text-emerald-400' : 'text-slate-400';
            treeHTML += `<div class="whitespace-pre flex items-center gap-1">`;
            treeHTML += `<span class="text-slate-500">${prefix}</span>`;
            treeHTML += `<span class="${styleClass}">${node.name}</span>`;
            treeHTML += `<span class="text-slate-300 font-bold">(×${node.amount})</span>`;
            treeHTML += `</div>`;
        });
        treeHTML += `</div>`;

        function depthToPrefix(depth) {
            if (depth === 0) return '';
            return '│  '.repeat(depth - 1) + '└─ ';
        }

        // Відображення результатів
        const resultsDiv = document.getElementById('calc-results');
        resultsDiv.innerHTML = `
            <div class="space-y-4">
                <div>
                    <h3 class="text-xl font-bold text-white mb-2">Підсумок для ${qty} × ${itemName}:</h3>
                    <ul class="list-disc list-inside space-y-1 bg-slate-900/50 p-4 border border-slate-700 rounded-lg">
                        ${Object.entries(totals).map(([item, count]) => `
                            <li class="text-slate-200"><span class="font-bold text-emerald-400">×${count}</span> ${item}</li>
                        `).join('')}
                    </ul>
                </div>
                ${treeHTML}
            </div>
        `;
    });
}

// Ініціалізація або по події DOM, або при зміні вкладки
document.addEventListener('DOMContentLoaded', initCalculator);
if (document.readyState === 'interactive' || document.readyState === 'complete') {
    initCalculator();
}

