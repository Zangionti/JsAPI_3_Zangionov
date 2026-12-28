let all_services = [];
let collapsed_categories = [];
let selected_ids = [];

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

function format_time(date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return hours + ':' + minutes;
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

function show_order_error(text) {
    document.getElementById('order_error').textContent = text;
}

function clear_order_error() {
    document.getElementById('order_error').textContent = '';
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

function get_selected_services() {
    return all_services.filter(service => selected_ids.includes(service.id));
}

function get_selected_duration() {
    let total = 0;

    for (const service of get_selected_services()) {
        total = total + service.minutes;
    }

    return total;
}

function is_urgent() {
    return document.getElementById('urgent_checkbox').checked;
}

function get_effective_duration() {
    const duration = get_selected_duration();

    if (is_urgent()) {
        return Math.ceil(duration * 0.8);
    }

    return duration;
}

function get_discount_percent(count) {
    if (count >= 5) {
        return 15;
    }

    if (count === 4) {
        return 10;
    }

    if (count === 3) {
        return 5;
    }

    return 0;
}

function get_totals() {
    const services = get_selected_services();
    const initial = get_group_total(services);
    const percent = get_discount_percent(services.length);
    const discount = initial * percent / 100;
    const after_discount = initial - discount;
    const markup = is_urgent() ? after_discount * 0.3 : 0;

    return {
        initial: initial,
        percent: percent,
        discount: discount,
        markup: markup,
        total: after_discount + markup
    };
}

function get_finish_time() {
    if (selected_ids.length === 0) {
        return '—';
    }

    const finish = new Date(Date.now() + get_effective_duration() * 60000);
    return format_time(finish);
}

function toggle_category(category) {
    const index = collapsed_categories.indexOf(category);

    if (index === -1) {
        collapsed_categories.push(category);
    } else {
        collapsed_categories.splice(index, 1);
    }
}

function toggle_service(service) {
    const index = selected_ids.indexOf(service.id);

    if (index !== -1) {
        selected_ids.splice(index, 1);
        clear_order_error();
    } else {
        if (get_selected_duration() + service.minutes > 180) {
            show_order_error('Общая продолжительность заказа не может быть больше 180 минут');
            return;
        }

        selected_ids.push(service.id);
        clear_order_error();
    }

    render_services(filter_services(all_services, get_search_query()));
    render_order();
    render_price();
}

function clear_order() {
    selected_ids = [];
    clear_order_error();
    document.getElementById('urgent_checkbox').checked = false;
    render_services(filter_services(all_services, get_search_query()));
    render_order();
    render_price();
}

function create_service_item(service) {
    const item = document.createElement('li');
    item.className = 'service_card';

    if (selected_ids.includes(service.id)) {
        item.classList.add('service_card_selected');
    }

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

    item.addEventListener('click', () => toggle_service(service));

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
        render_services(filter_services(all_services, get_search_query()));
    });

    block.append(header, list);

    return block;
}

function render_order() {
    const order_list = document.getElementById('order_list');
    order_list.innerHTML = '';

    const selected_services = get_selected_services();

    for (const service of selected_services) {
        const item = document.createElement('li');
        item.textContent = service.title;
        order_list.append(item);
    }

    const order_summary = document.getElementById('order_summary');

    if (selected_services.length === 0) {
        order_summary.textContent = 'Заказ пуст';
        return;
    }

    order_summary.textContent = 'Услуг: ' + selected_services.length +
        ', общее время: ' + format_duration(get_effective_duration());
}

function render_price() {
    const totals = get_totals();

    document.getElementById('price_initial').textContent = format_price(totals.initial);
    document.getElementById('discount_percent').textContent = totals.percent;
    document.getElementById('discount_value').textContent = format_price(totals.discount);
    document.getElementById('urgent_value').textContent = format_price(totals.markup);
    document.getElementById('total_price').textContent = format_price(totals.total);
    document.getElementById('finish_time').textContent = get_finish_time();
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

function handle_urgent_change() {
    render_order();
    render_price();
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
        render_order();
        render_price();
        clear_status();
    } catch (error) {
        show_status('Не удалось получить список услуг: ' + error.message);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('search_input').addEventListener('input', handle_search);
    document.getElementById('urgent_checkbox').addEventListener('change', handle_urgent_change);
    document.getElementById('clear_order_button').addEventListener('click', clear_order);
    load_services();
});
