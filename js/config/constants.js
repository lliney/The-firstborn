/**
 * Конфігураційні константи гри Firstborn
 * js/config/constants.js
 */
(function() {
    'use strict';

    window.FIRSTBORN_CONFIG = {
        // Джерело істини рідкостей перенесено в js/data/rarities.js
        RARITIES: [
            { hex: '#FFFFFF', id: 'common', label: 'Звичайна', order: 1, cssClass: 'rarity-common' },
            { hex: '#03C20D', id: 'uncommon', label: 'Незвичайна', order: 2, cssClass: 'rarity-uncommon' },
            { hex: '#0080FF', id: 'rare', label: 'Рідкісна', order: 3, cssClass: 'rarity-rare' },
            { hex: '#9C27B0', id: 'epic', label: 'Епічна', order: 4, cssClass: 'rarity-epic' },
            { hex: '#FF0000', id: 'red', label: 'Червона', order: 5, cssClass: 'rarity-red' },
            { hex: '#00BCD4', id: 'cyan', label: 'Бірюзова', order: 6, cssClass: 'rarity-cyan' }
        ],
        TYPE_ALIASES: {
            'Матеріал': 'Ресурси',
            'Інгредієнт': 'Ресурси',
            'Скриня': 'Скрині'
        },
        TYPE_ORDER: [
            'Ресурси',
            'Підсилювачі',
            'Валюта',
            'Скрині',
            'Виклик'
        ],
        SOURCES: [
            { id: 'loot', label: 'Лут з біомів', order: 1 },
            { id: 'craft', label: 'Крафт', order: 2 },
            { id: 'both', label: 'Лут та крафт', order: 3 },
            { id: 'ingredient', label: 'Лише як інгредієнт', order: 4 },
            { id: 'none', label: 'Джерело невідоме', order: 5 }
        ]
    };
})();
