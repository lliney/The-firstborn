import json

kargan = {
    "id": "kargan-guard",
    "name": "Карган Страж",
    "heroClass": "Спритність",
    "race": "Механізми",
    "alliance": "Альянс Лева",
    "tier": "Т5",
    "source": "Осколки героя",
    "image": "img/hero/mechanism-tank-01.png",
    "stars": 5,
    "maxLevel": 1000,
    "power": "728,8K",
    "stats": {"hp": "573,6K", "atk": "47K", "armor": "75,2K", "speed": "32,9K", "special": "0", "cooldown": "5%"},
    "activation": {"current": 101, "total": 20000},
    "skills": {
        "combat": [
            {
                "name": "Захисник",
                "levelReq": 1,
                "starsReq": 1,
                "type": "Активний",
                "chance": "70%",
                "description": "Накладає на себе ефект Захисник на 2 ходи. Захисник — персонаж першим отримує удар.",
                "icon": "img/ability/Tex_sk_(42).png"
            }
        ],
        "bonus": [
            {"name": "Очки в Контрактах IV", "levelReq": 625, "starsReq": 4, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує отримувані очки в Контрактах на 2%", "icon": "img/ability/tex-sk-1010.png"},
            {"name": "Очки в Контрактах III", "levelReq": 375, "starsReq": 3, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує отримувані очки в Контрактах на 2%", "icon": "img/ability/tex-sk-1010.png"},
            {"name": "Очки в Контрактах II", "levelReq": 125, "starsReq": 2, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує отримувані очки в Контрактах на 2%", "icon": "img/ability/tex-sk-1010.png"},
            {"name": "Очки в Контрактах I", "levelReq": 1, "starsReq": 1, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує отримувані очки в Контрактах на 2%", "icon": "img/ability/tex-sk-1010.png"}
        ],
        "innate": [
            {"name": "Імунітет до Сну", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Імунітет до Сну", "icon": "img/ability/race-1.png"},
            {"name": "Імунітет до Паралічу", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Імунітет до Паралічу", "icon": "img/ability/hum-paralyze.png"},
            {"name": "Подвійна дія", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Шанс повторити дію здібності в кінці раунду", "icon": "img/ability/tex-sk-1124.png"},
            {"name": "Перевага над Інтелектом", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Наносить на 50% більше і отримує на 50% менше шкоди від персонажів класу Інтелект.", "icon": "img/ability/Tex_sk_(13).png"}
        ]
    }
}

warden = {
    "id": "human-warden",
    "name": "Варден Душекрад",
    "heroClass": "Інтелект",
    "race": "Люди",
    "alliance": "Боєць",
    "tier": "Т2",
    "source": "Біоми",
    "image": "img/hero/human-debufer-01.png",
    "stars": 5,
    "maxLevel": 1000,
    "power": "420,5K",
    "stats": {"hp": "380K", "atk": "65K", "armor": "42K", "speed": "28K", "special": "0", "cooldown": "0%"},
    "activation": {"current": 50, "total": 5000},
    "skills": {
        "combat": [{"name": "Паралізуючий удар", "levelReq": 1, "starsReq": 1, "type": "Активний", "chance": "30%", "description": "Паралізує 1 випадкового противника на 1 хід. Броня знижується на 90% на 2 ходи.", "icon": "img/ability/hum-paralyze.png"}],
        "bonus": [{"name": "Бонус видобутку", "levelReq": 125, "starsReq": 2, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує швидкість видобутку ресурсів на 3%", "icon": "img/ability/tex-sk-1053.png"}],
        "innate": [{"name": "Стійкість розуму", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Знижує отриманий магічний урон на 20%", "icon": "img/ability/Tex_sk_(11).png"}]
    }
}

ardalir = {
    "id": "firstborn-ardalir",
    "name": "Ардалір",
    "heroClass": "Інтелект",
    "race": "Первонароджені",
    "alliance": "Боєць",
    "tier": "Т5",
    "source": "Осколки / Біоми",
    "image": "img/hero/firstborn-bufer-01.png",
    "stars": 5,
    "maxLevel": 1000,
    "power": "710K",
    "stats": {"hp": "510K", "atk": "55K", "armor": "68K", "speed": "35K", "special": "0", "cooldown": "5%"},
    "activation": {"current": 450, "total": 20000},
    "skills": {
        "combat": [{"name": "Зоряне благословення", "levelReq": 1, "starsReq": 1, "type": "Активна", "chance": "65%", "description": "Збільшує урон 1 випадковому союзнику раси Перворождений на 50%.", "icon": "img/ability/Tex_sk_(317).png"}],
        "bonus": [{"name": "Зоряний контракт", "levelReq": 625, "starsReq": 4, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує отримувані очки в Контрактах на 2%", "icon": "img/ability/tex-sk-1010.png"}],
        "innate": [{"name": "Первинне світло", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Імунітет до всіх ефектів контролю у перші 2 раунди бою", "icon": "img/ability/race-1.png"}]
    }
}

torvald = {
    "id": "human-torvald",
    "name": "Торвальд Буря",
    "heroClass": "Сила",
    "race": "Люди",
    "alliance": "Захисник",
    "tier": "Т2",
    "source": "Біоми",
    "image": "img/hero/human-tank-01.png",
    "stars": 5,
    "maxLevel": 1000,
    "power": "510K",
    "stats": {"hp": "620K", "atk": "35K", "armor": "85K", "speed": "22K", "special": "0", "cooldown": "0%"},
    "activation": {"current": 120, "total": 5000},
    "skills": {
        "combat": [{"name": "Захисник бурі", "levelReq": 1, "starsReq": 1, "type": "Активний", "chance": "30%", "description": "Накладає на себе ефект Захисника на 1 хід. Персонаж першим отримує шкоду.", "icon": "img/ability/Tex_sk_(42).png"}],
        "bonus": [{"name": "Бонус захисту", "levelReq": 1, "starsReq": 1, "type": "Бонусний", "condition": "Працює в бою", "description": "Збільшує броню союзників у загоні на 5%", "icon": "img/ability/tex-sk-1010.png"}],
        "innate": [{"name": "Кам'яна шкіра", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Імунітет до кровотечі", "icon": "img/ability/beast-bleed.png"}]
    }
}

droggard = {
    "id": "beast-droggard",
    "name": "Дроггард Лобогром",
    "heroClass": "Сила",
    "race": "Звірі",
    "alliance": "Боєць",
    "tier": "Т2",
    "source": "Біоми",
    "image": "img/hero/beast-tank-01.png",
    "stars": 5,
    "maxLevel": 1000,
    "power": "490K",
    "stats": {"hp": "580K", "atk": "40K", "armor": "70K", "speed": "26K", "special": "0", "cooldown": "0%"},
    "activation": {"current": 500, "total": 5000},
    "skills": {
        "combat": [{"name": "Міцна шкура", "levelReq": 1, "starsReq": 1, "type": "Активний", "chance": "30%", "description": "Накладає на себе ефект Захисника на 1 хід.", "icon": "img/ability/Tex_sk_(161).png"}],
        "bonus": [{"name": "Звіриний контракт", "levelReq": 125, "starsReq": 2, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує очки в Контрактах на 1.5%", "icon": "img/ability/tex-sk-1010.png"}],
        "innate": [{"name": "Дика лють", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "При падінні HP нижче 30% збільшує атаку на 25%", "icon": "img/ability/Tex_sk_(13).png"}]
    }
}

bordan = {
    "id": "dwarf-bordan",
    "name": "Бордан Крепкорук",
    "heroClass": "Сила",
    "race": "Гноми",
    "alliance": "Боєць",
    "tier": "Т2",
    "source": "Біоми",
    "image": "img/hero/dwarf-tank-01.png",
    "stars": 5,
    "maxLevel": 1000,
    "power": "475K",
    "stats": {"hp": "610K", "atk": "38K", "armor": "78K", "speed": "20K", "special": "0", "cooldown": "0%"},
    "activation": {"current": 800, "total": 5000},
    "skills": {
        "combat": [{"name": "Рунічний захист", "levelReq": 1, "starsReq": 1, "type": "Активна", "chance": "100%", "description": "За кожні 10% втраченого HP дає +30% до урону союзнику гному.", "icon": "img/ability/Tex_sk_(264).png"}],
        "bonus": [{"name": "Гномська кузня", "levelReq": 375, "starsReq": 3, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Знижує вартість крафту предметів на 5%", "icon": "img/ability/tex-sk-1053.png"}],
        "innate": [{"name": "Рунічна стійкість", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Імунітет до заморозки та оглушення", "icon": "img/ability/Tex_sk_(11).png"}]
    }
}

brannus = {
    "id": "ent-brannus",
    "name": "Браннус",
    "heroClass": "Інтелект",
    "race": "Енти",
    "alliance": "Захисник",
    "tier": "Т2",
    "source": "Біоми",
    "image": "img/hero/ent-tank-01.png",
    "stars": 5,
    "maxLevel": 1000,
    "power": "460K",
    "stats": {"hp": "650K", "atk": "30K", "armor": "80K", "speed": "18K", "special": "0", "cooldown": "0%"},
    "activation": {"current": 1200, "total": 5000},
    "skills": {
        "combat": [{"name": "Поклик коренів", "levelReq": 1, "starsReq": 1, "type": "Активна", "chance": "50%", "description": "Призиває 2 Корешки, які збільшують урон 5 ентам на 10%.", "icon": "img/ability/ent-bufer-05-mini.png"}],
        "bonus": [{"name": "Ріст рослинності", "levelReq": 1, "starsReq": 1, "type": "Бонусний", "condition": "Працює поза боєм", "description": "Збільшує збір трав у біомах на 5%", "icon": "img/ability/tex-sk-1010.png"}],
        "innate": [{"name": "Регенерація кори", "levelReq": 1, "starsReq": 1, "type": "Вроджений / Пасивний", "description": "Відновлює 3% макс. HP кожен раунд", "icon": "img/ability/Tex_sk_(11).png"}]
    }
}

heroes = [kargan, warden, ardalir, torvald, droggard, bordan, brannus]

js = "/**\n * База даних героїв гри The Firstborn (js/data/heroes.js)\n */\nconst HEROES_DATA = " + json.dumps(heroes, ensure_ascii=False, indent=4) + ";\nif (typeof module !== 'undefined' && module.exports) { module.exports = HEROES_DATA; }\n"

with open("js/data/heroes.js", "w", encoding="utf-8") as f:
    f.write(js)
print("Data saved successfully!")
