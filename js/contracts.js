/**
 * Модуль калькулятора контрактів (js/contracts.js)
 */

function initContractsCalculator() {
    const container = document.getElementById('contracts-container');
    if (!container) return;

    container.innerHTML = `
        <div class="bg-slate-800 border border-slate-700 rounded-2xl p-6 shadow-xl space-y-6">
            <div>
                <h3 class="text-xl font-bold text-white mb-2">Калькулятор очок контрактів</h3>
                <p class="text-sm text-slate-400">Розрахуйте загальну кількість очок у контрактах з урахуванням бонусів від героїв у вашому загоні.</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="space-y-4 bg-slate-900/60 p-4 rounded-xl border border-slate-700/60">
                    <div>
                        <label class="block text-xs font-semibold text-slate-300 mb-1">Базові очки контракту:</label>
                        <input type="number" id="base-points" value="1000" min="100" max="1000000" class="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-emerald-500">
                    </div>

                    <div>
                        <label class="block text-xs font-semibold text-slate-300 mb-2">Виберіть героїв у загоні для бонусів:</label>
                        <div class="space-y-2 max-h-60 overflow-y-auto pr-1">
                            <label class="flex items-center space-x-2 text-xs text-slate-300 bg-slate-800/80 p-2 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-800">
                                <input type="checkbox" class="contract-hero-cb rounded bg-slate-900 border-slate-700 text-emerald-600 focus:ring-0" value="8">
                                <img src="img/hero/mechanism-tank-01.png" class="w-8 h-8 rounded object-cover bg-slate-700">
                                <div class="flex-1">
                                    <div class="font-semibold text-white">Карган Страж</div>
                                    <div class="text-[10px] text-emerald-400">Бонус: +8% до контрактів</div>
                                </div>
                            </label>

                            <label class="flex items-center space-x-2 text-xs text-slate-300 bg-slate-800/80 p-2 rounded-lg border border-slate-700 cursor-pointer hover:bg-slate-800">
                                <input type="checkbox" class="contract-hero-cb rounded bg-slate-900 border-slate-700 text-emerald-600 focus:ring-0" value="1.5">
                                <img src="img/hero/beast-tank-01.png" class="w-8 h-8 rounded object-cover bg-slate-700">
                                <div class="flex-1">
                                    <div class="font-semibold text-white">Дроггард Лобогром</div>
                                    <div class="text-[10px] text-emerald-400">Бонус: +1.5% до контрактів</div>
                                </div>
                            </label>
                        </div>
                    </div>
                </div>

                <div class="bg-gradient-to-br from-slate-900 to-slate-850 p-6 rounded-xl border border-emerald-500/30 flex flex-col justify-between shadow-inner">
                    <div>
                        <h4 class="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-4">Результат розрахунку</h4>
                        
                        <div class="space-y-3">
                            <div class="flex justify-between text-sm text-slate-300">
                                <span>Базові очки:</span>
                                <span id="res-base" class="font-bold text-white">1000</span>
                            </div>
                            <div class="flex justify-between text-sm text-slate-300">
                                <span>Сумарний бонус героїв:</span>
                                <span id="res-bonus-pct" class="font-bold text-emerald-400">+0%</span>
                            </div>
                            <div class="border-t border-slate-700/80 pt-3 flex justify-between text-base font-bold text-white">
                                <span>Підсумкові очки:</span>
                                <span id="res-total" class="text-xl text-emerald-400">1000</span>
                            </div>
                        </div>
                    </div>

                    <div class="mt-6 text-center">
                        <div class="text-[11px] text-slate-400 bg-slate-800/80 p-3 rounded-lg border border-slate-700">
                            💡 Порада: Комбінуйте героїв із пасивними бонусами на контракти у загоні.
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    const baseInput = document.getElementById('base-points');
    const checkboxes = container.querySelectorAll('.contract-hero-cb');
    const resBase = document.getElementById('res-base');
    const resBonusPct = document.getElementById('res-bonus-pct');
    const resTotal = document.getElementById('res-total');

    function calculate() {
        const base = parseFloat(baseInput.value) || 0;
        let totalPct = 0;

        checkboxes.forEach(cb => {
            if (cb.checked) {
                totalPct += parseFloat(cb.value) || 0;
            }
        });

        const bonusVal = base * (totalPct / 100);
        const total = Math.round(base + bonusVal);

        resBase.textContent = base.toLocaleString();
        resBonusPct.textContent = `+${totalPct.toFixed(1)}%`;
        resTotal.textContent = total.toLocaleString();
    }

    baseInput.addEventListener('input', calculate);
    checkboxes.forEach(cb => cb.addEventListener('change', calculate));

    calculate();
}

document.addEventListener('DOMContentLoaded', () => {
    initContractsCalculator();
});
