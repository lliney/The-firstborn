/**
 * Модуль луту (js/loot.js)
 * Опис: Рендеринг карток біомів та ресурсів.
 */

// Оновлений розширений мапінг рідкостей згідно з уточненою шкалою
const RARITY_COLORS = {
    1: '#FFFFFF', // Біла
    2: '#03c20d', // Зелена
    3: '#0080FF', // Блакитна (Синя)
    4: '#9C27B0', // Фіолетова
    5: '#FF8000', // Помаранчева
    6: '#FFD700', // Жовта (Золота)
    7: '#76FF03', // Салатова (світло-зелена)
    8: '#00BCD4', // Бірюзова
    9: '#ff007f', // Рожева
    10: '#FF0000' // Червона
};

// Функція для визначення кольору рамки за рідкістю чи назвою
function getRarityColor(type, name) {
    const lowerName = (name || '').toLowerCase();
    const lowerType = (type || '').toLowerCase();

    // Спеціальні чіткі
       item.type.toLowerCase().includes(query)
                    )
                })).filter(biome => biome.items.length > 0);
                renderLoot(filtered);
            });
        }
