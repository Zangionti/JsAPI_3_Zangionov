// Локальный API. Не изменять!!!
(() => {
    const data = [
        {
            "id": 1,
            "title": "Замена масла",
            "minutes": 40,
            "price": 1800,
            "category": "Двигатель"
        },
        {
            "id": 2,
            "title": "Замена фильтра",
            "minutes": 20,
            "price": 600,
            "category": "Двигатель"
        },
        {
            "id": 3,
            "title": "Балансировка",
            "minutes": 30,
            "price": 1200,
            "category": "Колёса"
        },
        {
            "id": 4,
            "title": "Шиномонтаж",
            "minutes": 60,
            "price": 2500,
            "category": "Колёса"
        },
        {
            "id": 5,
            "title": "Диагностика",
            "minutes": 45,
            "price": 1500,
            "category": "Электрика"
        },
        {
            "id": 6,
            "title": "Замена лампы",
            "minutes": 15,
            "price": 500,
            "category": "Электрика"
        }
    ];
    const row = id => data.find(item => item.id === id);
    const nat = x => Number.isInteger(x) && x >= 0;
    const pos = x => nat(x) && x > 0;
    const money = x => Number.isFinite(x) && x >= 0;
    const positive = x => money(x) && x > 0;
    const bool = x => typeof x === 'boolean';
    const text = x => typeof x === 'string' && x.trim().length > 0;
    const ids = x => Array.isArray(x) && x.length > 0 && x.every(row) && new Set(x).size === x.length;
    const valid = x => ids(x.serviceIds) &&
        bool(x.urgent) &&
        pos(x.minutes) &&
        positive(x.totalPrice);

    function reply(status, body) {
        return new Response(JSON.stringify(body), {
            status, headers: { 'Content-Type': 'application/json' }
        });
    }

    window.apiFetch = async function (url, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const fail = method === 'POST' && window.apiFetch.failNextPost === true;
        if (fail) window.apiFetch.failNextPost = false;
        await new Promise(resolve => setTimeout(resolve, 600));
        if (fail) return reply(500, {error: 'Учебный сбой'});
        if (method === 'GET' && url === '/services') return reply(200, data);
        if (method !== 'POST' || url !== '/repairs') {
            return reply(404, {error: 'Проверьте метод и адрес'});
        }
        let x;
        try { x = JSON.parse(options.body); }
        catch { return reply(400, {error: 'Ожидается JSON'}); }
        if (!text(x?.createdAt) || !Number.isFinite(Date.parse(x.createdAt))) {
            return reply(400, {error: 'Укажите дату createdAt в формате ISO 8601'});
        }
        if (!valid(x)) return reply(400, {error: 'Проверьте поля и типы данных запроса: serviceIds, urgent, minutes, totalPrice, createdAt'});
        return reply(201, x);
    };
})();
