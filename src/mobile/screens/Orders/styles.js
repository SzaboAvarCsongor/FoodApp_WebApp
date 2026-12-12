import { StyleSheet } from 'react-native';
import { colors, radius } from '../../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bg,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.muted,
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 16,
  },
  scroll: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  section: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: colors.text,
    marginBottom: 14,
  },

  // ---- közös kártya (aktív és korábbi rendelés), a web .order-card mintájára
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.card,
    padding: 18,
    borderWidth: 2,
    borderColor: colors.borderStrong,
    marginBottom: 16,
  },
  cardActive: {
    borderColor: colors.primary,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  cardTopInfo: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
  },
  orderDate: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 4,
  },
  statusPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.pill,
  },
  statusPillText: {
    fontSize: 12,
    fontWeight: '700',
  },

  // ---- tételek
  itemsBlock: {
    marginVertical: 14,
    paddingVertical: 12,
    borderTopWidth: 1.5,
    borderBottomWidth: 1.5,
    borderColor: colors.border,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 3,
  },
  itemText: {
    flex: 1,
    paddingRight: 12,
    fontSize: 15,
    color: colors.text,
  },
  itemPrice: {
    fontSize: 15,
    color: colors.textSoft,
  },

  // ---- alsó sor: végösszeg + (újrarendelés)
  orderBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  orderTotal: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
  },
  orderFee: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  reorderBtn: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 18,
    height: 40,
    borderRadius: radius.pill,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reorderBtnText: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },

  // ---- értékelés
  reviewBlock: {
    marginTop: 16,
  },
  reviewDone: {
    marginTop: 16,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
  },
  reviewDoneText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.success,
  },

  // ---- aktív rendelés követője
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 18,
    marginBottom: 6,
  },
  stepWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: {
    backgroundColor: colors.primary,
  },
  stepDotText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.muted,
  },
  stepDotTextActive: {
    color: colors.white,
  },
  stepLine: {
    flex: 1,
    height: 3,
    backgroundColor: colors.border,
    marginHorizontal: 4,
  },
  stepLineActive: {
    backgroundColor: colors.primary,
  },
  stepLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
    paddingHorizontal: 2,
  },
  stepSubLabel: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '500',
  },
  liveMapWrapper: {
    marginTop: 14,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.primarySoftBorder,
    backgroundColor: colors.primarySoft,
  },
  liveMapHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  liveMapTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  liveMapSub: {
    fontSize: 11,
    color: colors.muted,
    fontWeight: '600',
  },
  liveMapBox: {
    height: 170,
    width: '100%',
    backgroundColor: colors.border,
  },

  // ---- üres állapot
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.border,
    borderRadius: radius.card,
  },
  emptyIcon: {
    fontSize: 44,
    marginBottom: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.text,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
  },
});
