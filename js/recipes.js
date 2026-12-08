/**
 * Модуль рецептів крафту (js/recipes.js)
 * Опис: Рендеринг 142 рецептів з точними інгредієнтами та шансами успіху.
 */

let allRecipesData = [];

function getChanceColor(chance) {
    const percent = parseInt(chance);
    if (percent >= 95) return 'text-green-400';
    if (percent >= 80) return 'text-yellow-400';
    return 'text-orange-400';
}

function renderRecipes(recipesToRender) {
    const container = document.getElementById('recipes-container');
    if (!container) return;

    if (!recipesToRender || recipesToRender.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center p-8 text-slate-400">Не знайдено жодного рецепта.</div>`;
        return;
    }

    container.innerHTML = recipesToRender.map(recipe => {
        // Кольори рамок залежно від рідкісності
        const outColor = (typeof getRarityColor === 'function') ? getRarityColor('', recipe.output.name) : '#475569';

        return `
        <div class="bg-slate-800 border border-slate-700 rounded-2xl p-5 shadow-lg flex flex-col justify-between hover:border-emerald-500/30 transition">
            <div>
                <!-- Шапка рецепта -->
                <div class="flex items-center space-x-3 mb-3 pb-3 border-b border-slate-700/60">
                    <div class="w-12 h-12 rounded-lg bg-slate-900 p-1 shadow flex-shrink-0" style="border: 3px solid ${outColor};">
                        <img src="${recipe.output.image}" class="w-full h-full rounded object-contain" onerror="this.src='img/res/anvil-1.png'">
                    </div>
                    <div class="flex-1">
                        <span class="text-[9px] uppercase px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-semibold border border-emerald-500/35">${recipe.category}</span>
                        <h3 class="text-base font-bold text-white mt-1">${recipe.name}</h3>
                        <div class="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                            <span>Вихід: <span class="text-emerald-400 font-semibold">${recipe.output.count}</span></span>
                            <span>•</span>
                            <span class="${getChanceColor(recipe.chance)}">Успіх: ${recipe.chance}</span>
                        </div>
                    </div>
                </div>

                <!-- Інгредієнти -->
                ${recipe.ingredients.length > 0 ? `
                <div class="space-y-2">
                    <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Інгредієнти:</div>
                    <div class="grid grid-cols-2 gap-1.5">
                        ${recipe.ingredients.map(ing => {
                            const ingColor = (typeof getRarityColor === 'function') ? getRarityColor('', ing.name) : '#475569';
                            return `
                            <div class="bg-slate-900/60 p-1.5 rounded border border-slate-700/60 flex items-center space-x-1.5">
                                <div class="w-7 h-7 rounded bg-slate-800 flex-shrink-0 flex items-center justify-center" style="border: 2px solid ${ingColor};">
                                    <img src="${ing.image}" class="w-full h-full rounded object-contain" onerror="this.src='img/res/anvil-1.png'">
                                </div>
                                <div class="text-[10px] flex-1 min-w-0">
                                    <div class="font-semibold text-slate-200 truncate">${ing.name}</div>
                                    <div class="text-emerald-400">${ing.count}</div>
                                </div>
                            </div>
                        `;
                        }).join('')}
                    </div>
                </div>
                ` : '<div class="text-xs text-slate-500 italic">Без інгредієнтів</div>'}
            </div>
        </div>
    `;
    }).join('');
}

function plural(n, one, few, many) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 14) return many;
    if (mod10 === 1) return one;
    if (mod10 >= 2 && mod10 <= 4) return few;
    return many;
}

function filterRecipes(category) {
    const filtered = category === 'all' 
        ? allRecipesData 
        : allRecipesData.filter(r => r.category === category);
    renderRecipes(filtered);
    
    // Update counts and subtitle
    const countEl = document.getElementById('recipe-count');
    const subtitleEl = document.getElementById('recipe-subtitle');
    
    if (countEl) {
        countEl.textContent = category === 'all'
            ? `${allRecipesData.length} ${plural(allRecipesData.length, 'рецепт', 'рецепти', 'рецептів')}`
            : `${filtered.length} з ${allRecipesData.length}`;
    }
    if (subtitleEl) {
        subtitleEl.textContent = category === 'all'
            ? `Офіційна база з ${allRecipesData.length} ${plural(allRecipesData.length, 'рецепт', 'рецепти', 'рецептів')} крафту та сундуків`
            : `Знайдено ${filtered.length} ${plural(filtered.length, 'рецепт', 'рецепти', 'рецептів')} у категорії "${category}"`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof RECIPES_DATA !== 'undefined') {
        allRecipesData = RECIPES_DATA;
        renderRecipes(allRecipesData);
        
        // Update total count and subtitle
        const countEl = document.getElementById('recipe-count');
        const subtitleEl = document.getElementById('recipe-subtitle');
        if (countEl) {
            countEl.textContent = `${allRecipesData.length} ${plural(allRecipesData.length, 'рецепт', 'рецепти', 'рецептів')}`;
        }
        if (subtitleEl) {
            subtitleEl.textContent = `Офіційна база з ${allRecipesData.length} ${plural(allRecipesData.length, 'рецепт', 'рецепти', 'рецептів')} крафту та сундуків`;
        }
        
        // Setup filter
        const filterEl = document.getElementById('filter-category');
        if (filterEl) {
            filterEl.addEventListener('change', (e) => filterRecipes(e.target.value));
        }
    }
});

