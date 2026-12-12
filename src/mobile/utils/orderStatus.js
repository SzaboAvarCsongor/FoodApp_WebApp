import { colors } from '../theme';

// Rendelési státuszok: az API kódjaiból a mobil által használt kulcsok

const STATUS_KEYS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  PREPARING: 'in_preparation',
  READY: 'ready',
  DELIVERING: 'on_the_way',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

export const toStatusKey = (status) => STATUS_KEYS[status] || String(status).toLowerCase();

const WARNING = { bg: colors.warningSoft, fg: colors.warning };
const INFO = { bg: colors.infoSoft, fg: colors.info };
const VIOLET = { bg: colors.violetSoft, fg: colors.violet };
const SUCCESS = { bg: colors.successSoft, fg: colors.success };
const DANGER = { bg: colors.dangerSoft, fg: colors.danger };

// A feliratok és a színek megegyeznek a webes rendeléseknél használtakkal
// (src/web/src/data/orderStatus.js és OrdersPage.css). A step a 4 lépéses követő állapota.
export const ORDER_STATUSES = {
  pending: { label: 'Új rendelés', step: 1, pill: WARNING },
  accepted: { label: 'Elfogadva', step: 1, pill: INFO },
  in_preparation: { label: 'Készül', step: 2, pill: INFO },
  ready: { label: 'Elkészült', step: 2, pill: VIOLET },
  on_the_way: { label: 'Úton van', step: 3, pill: VIOLET },
  delivered: { label: 'Kiszállítva', step: 4, pill: SUCCESS },
  cancelled: { label: 'Lemondva', step: 0, pill: DANGER },
};
