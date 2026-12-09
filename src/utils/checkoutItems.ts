import type { TableCartItem } from './wokLogic';

export function sanitizeCartItems(rawItems: unknown): TableCartItem[] {
  if (!Array.isArray(rawItems)) return [];
  const valid: TableCartItem[] = [];
  for (const raw of rawItems.slice(0, 20)) {
    if (!raw || typeof raw !== 'object') continue;
    const item = raw as Record<string, unknown>;
    const dishId = typeof item.dishId === 'string' ? item.dishId.slice(0, 64) : '';
    const name = typeof item.name === 'string' ? item.name.slice(0, 80) : '';
    const price = Number(item.price);
    const quantity = Number(item.quantity);
    const slotIndex = Number(item.slotIndex || 0);
    const image = typeof item.image === 'string' ? item.image.slice(0, 200) : '';
    const category = typeof item.category === 'string' ? item.category.slice(0, 40) : 'Dim Sum';
    if (
      dishId &&
      name &&
      Number.isFinite(price) &&
      price > 0 &&
      price <= 20000 &&
      Number.isInteger(quantity) &&
      quantity >= 1 &&
      quantity <= 20
    ) {
      valid.push({
        dishId,
        name,
        price,
        quantity,
        slotIndex,
        image,
        category,
      });
    }
  }
  return valid;
}

