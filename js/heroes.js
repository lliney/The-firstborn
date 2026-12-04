/**
 * Модуль героїв та рас (js/heroes.js)
 */

function filterHeroes() {
    if (typeof HEROES_DATA === 'undefined') return;

    const query = document.getElementById('hero-search')?.value.toLowerCase().trim() || '';
    const raceFilter = document.getElementById('filter-race')?.value || 'all';
    const tierFilter = document.getElementById('filter-tier')?.value || 'all';
    const sourceFilter = document.getElementById('filter-source')?.value || 'all';
    const allianceFilter = document.getElementById('filter-alliance')?.value || 'all';

    const filtered = HEROES_DATA.filter(hero => {
        const matchQuery = !query || 
            hero.name.toLowerCase().includes(query) ||
            hero.race.toLowerCase().includes(query) ||
            hero.alliance.toLowerCase().includes(query) ||
            hero.source.toLowerCase().includes(query) ||
            (hero.skills && hero.skills.battle && hero.skills.battle.some(s => s.name.toLowerCase().includes(query) || s.description.toLowerCase().includes(query)));

        const matchRace = raceFilter === 'all' || hero.race === raceFilter;
        const matchTier = tierFilter === 'all' || String(hero.tier) === tierFilter;
        const matchSource = sourceFilter === 'all' || hero.source === sourceFilter;
        const matchAlliance = allianceFilter === 'all' || hero.alliance === allianceFilter;

        return matchQuery && matchRace && matchTier && matchSource && matchAlliance;
    });

    renderHeroes(filtered);
    renderRaces(raceFilter);
}

function initHeroFilters() {
    const searchInput = document.getElementById('hero-search');
    const raceSelect = document.getElementById('filter-race');
    const tierSelect = document.getElementById('filter-tier');
    const sourceSelect = document.getElementById('filter-source');
    const allianceSelect = document.getElementById('filter-alliance');
    const resetButton = document.getElementById('reset-filters');

    [searchInput, raceSelect, tierSelect, sourceSelect, allianceSelect].forEach(element => {
        if (!element) return;
        const eventType = element.tagName === 'INPUT' ? 'input' : 'change';
        element.addEventListener(eventType, filterHeroes);
    });

    if (resetButton) {
        resetButton.addEventListener('click', () => {
            if (searchInput) searchInput.value = '';
            if (raceSelect) raceSelect.value = 'all';
            if (tierSelect) tierSelect.value = 'all';
            if (sourceSelect) sourceSelect.value = 'all';
            if (allianceSelect) allianceSelect.value = 'all';
            renderHeroes(HEROES_DATA);
            renderRaces('all');
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (typeof HEROES_DATA !== 'undefined') {
        renderHeroesStats();
        const initialRace = document.getElementById('filter-race')?.value || 'all';
        renderRaces(initialRace);
        renderHeroes(HEROES_DATA);
        initHeroFilters();
    }
});
function renderHeroes(heroesToRender) {
    const container = document.getElementById('heroes-container');
    if (!container) return;

    if (heroesToRender.length === 0) {
        container.innerHTML = `<div class="bg-slate-800 border border-slate-700 rounded-xl p-8 text-center text-slate-400 col-span-full">Не знайдено жодного героя за вашими критеріями фільтрації.</div>`;
        return;
    }

    container.innerHTML = heroesToRender.map(hero => {
        const skills = hero.skills || {};
        const combat = skills.battle || [];
        const bonus = skills.bonus || [];
        const starsCount = hero.tier || 2;
        const starsText = '⭐'.repeat(starsCount);

        return `
            <div class="bg-slate-800 border border-slate-700 rounded-xl p-5 flex flex-col justify-between shadow-lg hover:border-emerald-500/50 transition">
                <div>
                    <div class="flex items-start justify-between mb-3">
                        <div class="flex items-center gap-3">
                            ${hero.img ? `<img src="${hero.img}" alt="${hero.name}" class="w-12 h-12 rounded-xl object-cover bg-slate-900 border border-slate-700 shadow" onerror="this.style.display='none'">` : ''}
                            <div>
                                <div class="flex gap-1 flex-wrap mb-1">
                                    <span class="text-[10px] uppercase px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 font-semibold border border-emerald-500/35">${hero.race}</span>
                                    <span class="text-[10px] uppercase px-2 py-0.5 rounded bg-blue-950 text-blue-300 font-semibold border border-blue-500/35">${hero.class}</span>
                                    <span class="text-[10px] uppercase px-2 py-0.5 rounded bg-purple-950 text-purple-300 font-semibold border border-purple-500/35">${hero.alliance}</span>
                                </div>
                                <h3 class="text-base font-bold text-white leading-tight">${hero.name}</h3>
                            </div>
                        </div>
                        <span class="text-xs text-amber-400 font-bold" title="Tier ${hero.tier}">${starsText}</span>
                    </div>

                    <p class="text-xs text-slate-400 mb-4 flex items-center gap-1.5">
                        <span>Джерело:</span> <strong class="text-slate-200">${hero.source}</strong>
                    </p>

                    <div class="space-y-3 mb-4">
                        ${combat.length > 0 ? `
                            <div>
                                <div class="text-[11px] font-bold text-emerald-400 uppercase tracking-wide mb-1.5">⚔️ Бойові навички:</div>
                                <div class="space-y-1.5">
                                    ${combat.map(s => `
                                        <div class="bg-slate-900/85 p-2 rounded-lg border border-emerald-500/20 text-xs">
                                            <div class="flex justify-between text-emerald-300 font-semibold mb-0.5">
                                                <span>${s.name}</span>
                                                ${s.chance ? `<span class="text-[10px] bg-emerald-950 px-1.5 rounded">${s.chance}%</span>` : ''}
                                            </div>
                                            <div class="text-slate-300 text-[11px] leading-tight">${s.description}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}

                        ${bonus.length > 0 ? `
                            <div>
                                <div class="text-[11px] font-bold text-amber-400 uppercase tracking-wide mb-1.5 mt-2">✨ Бонусні навички:</div>
                                <div class="space-y-1.5">
                                    ${bonus.map(b => `
                                        <div class="bg-slate-900/85 p-2 rounded-lg border border-amber-500/20 text-xs">
                                            <div class="text-amber-300 font-semibold mb-0.5">${b.name}</div>
                                            <div class="text-slate-300 text-[11px] leading-tight">${b.description}</div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>

                <div class="flex justify-end items-center text-[11px] text-slate-500 pt-3 border-t border-slate-700/50">
                    <span>Tier ${hero.tier}</span>
                </div>
            </div>
        `;
    }).join('');
}
function renderHeroesStats() {
    const container = document.getElementById('heroes-stats-container');
    if (!container || typeof HEROES_DATA === 'undefined') return;

    const totalHeroes = HEROES_DATA.length;
    
    let html = `
        <div class="bg-slate-800 border border-slate-700/80 rounded-xl p-4 shadow-md flex items-center justify-between">
            <div>
                <span class="text-xs text-slate-400 uppercase tracking-wider block">Загальна кількість</span>
                <span class="text-2xl font-extrabold text-white">${totalHeroes} героїв</span>
            </div>
            <span class="text-3xl">🛡️</span>
        </div>
    `;

    const raceColors = {
        'Люди': 'text-blue-400',
        'Звірі': 'text-amber-400',
        'Гноми': 'text-emerald-400',
        'Демони': 'text-red-400',
        'Нежить': 'text-purple-400',
        'Ельфи': 'text-teal-400',
        'Орки': 'text-orange-400',
        'Енти': 'text-green-500',
        'Механізми': 'text-cyan-400',
        'Первороджені': 'text-yellow-400'
    };

    const raceIcons = {
        'Люди': '👤',
        'Звірі': '🐺',
        'Гноми': '⛏️',
        'Демони': '🔥',
        'Нежить': '💀',
        'Ельфи': '🧝',
        'Орки': '👹',
        'Енти': '🌳',
        'Механізми': '⚙️',
        'Первороджені': '✨'
    };

    if (typeof RACES_DATA !== 'undefined') {
        RACES_DATA.forEach(race => {
            const count = HEROES_DATA.filter(h => h.race === race.name).length;
            const color = raceColors[race.name] || 'text-emerald-400';
            const icon = raceIcons[race.name] || '🧬';
            html += `
                <div class="bg-slate-800 border border-slate-700/80 rounded-xl p-4 shadow-md flex items-center justify-between">
                    <div>
                        <span class="text-xs text-slate-400 uppercase tracking-wider block">Раса: ${race.name}</span>
                        <span class="text-2xl font-extrabold ${color}">${count} героїв</span>
                    </div>
                    <span class="text-3xl">${icon}</span>
                </div>
            `;
        });
    }

    container.innerHTML = html;
}

function renderRaces(selectedRace = 'all') {
    const container = document.getElementById('races-container');
    if (!container || typeof RACES_DATA === 'undefined') return;

    const raceIcons = {
        'Люди': '👤',
        'Звірі': '🐺',
        'Гноми': '⛏️',
        'Демони': '🔥',
        'Нежить': '💀',
        'Ельфи': '🧝',
        'Орки': '👹',
        'Енти': '🌳',
        'Механізми': '⚙️',
        'Первороджені': '✨'
    };

    const racesToRender = selectedRace && selectedRace !== 'all'
        ? RACES_DATA.filter(r => r.name === selectedRace)
        : RACES_DATA;

    if (racesToRender.length === 0) {
        container.innerHTML = `<div class="bg-slate-900/80 border border-slate-700 rounded-lg p-4 text-center text-slate-400 col-span-full">Інформацію про расу не знайдено.</div>`;
        return;
    }

    container.innerHTML = racesToRender.map(race => {
        const innateList = race.innate_skills.map(s => `<li class="text-xs text-slate-300">• <strong class="text-emerald-300">${s.name}:</strong> ${s.effect}</li>`).join('');
        const raceIcon = raceIcons[race.name] || '🧬';
        return `
            <div class="bg-slate-900/80 border border-slate-700 rounded-lg p-3.5 flex flex-col justify-between">
                <div>
                    <div class="flex justify-between items-center mb-2">
                        <h4 class="text-sm font-bold text-white flex items-center gap-2">
                            <span>${raceIcon}</span> ${race.name}
                        </h4>
                        <span class="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-700">Клас: ${race.class}</span>
                    </div>
                    <div class="mb-2">
                        <span class="text-[11px] font-semibold text-slate-400 block mb-1">Вроджені навички раси:</span>
                        <ul class="space-y-1">${innateList}</ul>
                    </div>
                </div>
                <div class="text-[11px] text-slate-400 pt-2 border-t border-slate-800 flex justify-between">
                    <span>Перевага проти: <strong class="text-emerald-400">${race.advantage_against || 'Н/Д'}</strong></span>
                    <span>Бонус шкоди: <strong class="text-amber-400">${race.damage_bonus_percent !== undefined ? '+' + race.damage_bonus_percent + '%' : 'Н/Д'}</strong></span>
                </div>
            </div>
        `;
    }).join('');
}
