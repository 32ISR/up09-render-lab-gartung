function formatPrice(price) {
  if (price === null || price === undefined) return 'Цена не указана';
  return price.toLocaleString('ru-RU') + ' ₽';
}

function formatBid(bid) {
  if (bid === null || bid === undefined) return 'нет';
  return bid.toLocaleString('ru-RU') + ' ₽';
}

function escapeHtml(str) {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function fetchAndRender() {
  const container = document.getElementById('items-container');
  if (!container) return;

  container.innerHTML = '<div class="no-items">Загрузка товаров...</div>';

  try {
    const response = await fetch('https://kitek.ktkv.dev/marketplace/api/items');
    if (!response.ok) throw new Error(`Ошибка HTTP: ${response.status}`);
    const items = await response.json();

    if (!items.length) {
      container.innerHTML = '<div class="no-items">Товары не найдены</div>';
      updateStats(items); 
      return;
    }

    updateStats(items);

    container.innerHTML = '';
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'item-card';

      let imgUrl = item.imageUrl;
      if (!imgUrl || imgUrl === 'null') {
        imgUrl = 'https://via.placeholder.com/300x200?text=Нет+изображения';
      }

      const title = escapeHtml(item.title) || 'Без названия';
      const description = escapeHtml(item.description) || 'Описание отсутствует';
      const seller = escapeHtml(item.username) || 'Неизвестно';
      const status = item.status === 'active' ? 'Активно' : 'Завершён';

      const price = formatPrice(item.price);
      const highestBid = formatBid(item.highestBid);
      const bidCount = item.bidCount ?? 0;

      card.innerHTML = `
        <img src="${imgUrl}" class="item-image" alt="${title}" loading="lazy">
        <div class="item-content">
          <span class="status-badge status-active">${status}</span>
          <h3 class="item-title">${title}</h3>
          <p class="item-description">${description}</p>
          <div class="item-footer">
            <div>
              <div class="item-price">${price}</div>
              <div class="bid-info">
                Текущая ставка: ${highestBid}
                <span class="bid-count">${bidCount}</span>
              </div>
            </div>
            <div class="item-meta">
              <span class="item-seller">Продавец: ${seller}</span>
            </div>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  } catch (error) {
    console.error('Ошибка загрузки:', error);
    container.innerHTML = `<div class="no-items">Не удалось загрузить товары: ${error.message}</div>`;
  }
}

function updateStats(items) {
  const totalItems = items.length;
  const totalBids = items.reduce((sum, item) => sum + (item.bidCount || 0), 0);
  const activeItems = items.filter(item => item.status === 'active').length;

  let validPrices = items
    .map(item => item.price)
    .filter(price => price !== null && price !== undefined && !isNaN(price));
  const avgPrice = validPrices.length
    ? (validPrices.reduce((a, b) => a + b, 0) / validPrices.length).toLocaleString('ru-RU') + ' ₽'
    : 'нет данных';

  const statValues = document.querySelectorAll('.stat-value');
  if (statValues.length >= 4) {
    statValues[0].textContent = totalItems;
    statValues[1].textContent = totalBids;
    statValues[2].textContent = activeItems;
    statValues[3].textContent = avgPrice;
  }
}

document.addEventListener('DOMContentLoaded', fetchAndRender);