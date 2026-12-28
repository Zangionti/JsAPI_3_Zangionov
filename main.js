let all_services = [];
let collapsed_categories = [];

function format_duration(total_minutes) {
    const hours = Math.floor(total_minutes / 60);
    const minutes = total_minutes % 60;

    if (hours > 0 && minutes > 0) {
        return hours + ' ч ' + minutes + ' мин';
    }

    if (hours > 0) {
        return hours + ' ч';
    }

    return minutes + ' мин';
}

function format_price(price) {
    return Number(price).toFixed(2) + ' р';
}

function show_status(text) {
    const status_block = document.getElementById('status_block');
    status_block.textContent = text;
    status_block.classList.add('status_block_error');
}

function clear_status() {
    const status_block = document.getElementById('status_block');
    status_block.textContent = '';
    status_block.classList.remove('status_block_error');
}

function group_services(services) {
    const groups = [];

    for (const service of services) {
        let group = groups.find(item => item.category === service.category);

        if (!group) {
            group = { category: service.category, services: [] };
            groups.push(group);
        }

        group.services.push(service);
    }

    return groups;
}

function filter_services(services, query) {
    const search_text = query.trim().toLowerCase();

    if (search_text === '') {
        return services;
    }

    return services.filter(service => service.title.toLowerCase().includes(search_text));
}

function get_group_total(services) {
    let total = 0;

    for (const service of services) {
        total = total + service.price;
    }

    return total;
}

function toggle_category(category) {
    const index = collapsed_categories.indexOf(category);

    if (index === -1) {
        collapsed_categories.push(category);
    } else {
        collapsed_categories.splice(index, 1);
    }
}

function create_service_item(service) {
    const item = document.createElement('li');
    item.className = 'service_card';

    const title = document.createElement('h3');
    title.textContent = service.title;

    const details = document.createElement('div');
    details.className = 'service_details';

    const duration = document.createElement('span');
    duration.textContent = 'Время: ' + format_duration(service.minutes);

    const price = document.createElement('span');
    price.className = 'service_price';
    price.textContent = format_price(service.price);

    details.append(duration, price);
    item.append(title, details);

    return item;
}

function create_category_block(group) {
    const block = document.createElement('section');
    block.className = 'category_block';

    const is_collapsed = collapsed_categories.includes(group.category);

    const header = document.createElement('button');
    header.type = 'button';
    header.className = 'category_header';
    header.textContent = (is_collapsed ? '▸ ' : '▾ ') + group.category +
        ' — услуг: ' + group.services.length +
        ', сумма: ' + format_price(get_group_total(group.services));

    const list = document.createElement('ul');
    list.className = 'services_list';
    list.hidden = is_collapsed;

    for (const service of group.services) {
        list.append(create_service_item(service));
    }

    header.addEventListener('click', () => {
        toggle_category(group.category);
        list.hidden = collapsed_categories.includes(group.category);
        render_services(filter_services(all_services, get_search_query()));
    });

    block.append(header, list);

    return block;
}

function get_search_query() {
    return document.getElementById('search_input').value;
}

function render_services(services) {
    const categories_list = document.getElementById('categories_list');
    categories_list.innerHTML = '';

    const groups = group_services(services);

    if (groups.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty_text';
        empty.textContent = 'Услуги не найдены';
        categories_list.append(empty);
        return;
    }

    for (const group of groups) {
        categories_list.append(create_category_block(group));
    }
}

function handle_search() {
    const filtered = filter_services(all_services, get_search_query());
    render_services(filtered);
}

async function get_services() {
    const response = await window.apiFetch('/services');

    if (!response.ok) {
        throw new Error('Сервер вернул ошибку ' + response.status);
    }

    return await response.json();
}

async function load_services() {
    try {
        all_services = await get_services();
        render_services(all_services);
        clear_status();
    } catch (error) {
        show_status('Не удалось получить список услуг: ' + error.message);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('search_input').addEventListener('input', handle_search);
    load_services();
});
