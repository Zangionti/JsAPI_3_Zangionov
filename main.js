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

function create_service_item(service) {
    const item = document.createElement('li');
    item.className = 'service_card';

    const title = document.createElement('h3');
    title.textContent = service.title;

    const category = document.createElement('p');
    category.className = 'service_category';
    category.textContent = service.category;

    const details = document.createElement('div');
    details.className = 'service_details';

    const duration = document.createElement('span');
    duration.textContent = 'Время: ' + format_duration(service.minutes);

    const price = document.createElement('span');
    price.className = 'service_price';
    price.textContent = format_price(service.price);

    details.append(duration, price);
    item.append(title, category, details);

    return item;
}

function render_services(services) {
    const services_list = document.getElementById('services_list');
    services_list.innerHTML = '';

    for (const service of services) {
        services_list.append(create_service_item(service));
    }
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
        const services = await get_services();
        render_services(services);
        clear_status();
    } catch (error) {
        show_status('Не удалось получить список услуг: ' + error.message);
    }
}

document.addEventListener('DOMContentLoaded', load_services);
