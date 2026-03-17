/**
 * Postora design system – match web app at https://linkedinflow.duckdns.org
 * Brand: POSTORA. Font: Manrope (400, 500, 600, 700). Headings: letterSpacing -0.02em.
 */

import { Platform } from 'react-native';

// Manrope font family names (loaded via @expo-google-fonts/manrope)
export const fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semiBold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
} as const;

export const colors = {
  // Background & surface
  background: '#F6F8FC',
  surface: '#FFFFFF',
  surfaceAlt: '#F8FAFC',
  // Primary
  primary: '#6366F1',
  primaryLight: '#818CF8',
  primaryDark: '#1E4AD6',
  // Secondary action
  secondary: '#2D5AF6',
  secondaryHover: '#1E4AD6',
  // LinkedIn
  linkedin: '#0077B5',
  linkedinHover: '#006097',
  // Text
  textPrimary: '#10153E',
  textSecondary: '#6B7098',
  textMuted: '#9CA3AF',
  textPlaceholder: '#6B7098',
  // Borders
  border: '#E2E8F0',
  borderMuted: 'rgba(107, 112, 152, 0.15)',
  // States
  successBg: '#F0FDF4',
  successBorder: '#BBF7D0',
  successText: '#166534',
  infoBg: '#EFF6FF',
  infoBorder: '#BFDBFE',
  infoText: '#1E40AF',
  error: '#B91C1C',
  errorBg: '#FEE2E2',
  errorText: '#B91C1C',
  // UI
  white: '#FFFFFF',
  chipInactiveBg: '#F1F5F9',
  chipInactiveText: '#475569',
  inputFocusRing: 'rgba(99, 102, 241, 0.2)',
  avatarFallbackBg: 'rgba(99, 102, 241, 0.2)',
  card: '#FFFFFF',
};

export const spacing = {
  screenPadding: 24,
  screenPaddingCompact: 16,
  cardPadding: 20,
  cardPaddingCompact: 16,
  cardRadius: 20,
  cardRadiusSmall: 16,
  buttonRadius: 12,
  buttonRadiusPill: 9999,
  inputRadius: 12,
  minTouchTarget: 44,
};

export const shadows = {
  card: Platform.select({
    ios: {
      shadowColor: '#10153E',
      shadowOffset: { width: 0, height: 18 },
      shadowOpacity: 0.1,
      shadowRadius: 50,
      elevation: 0,
    },
    android: { elevation: 8 },
    default: {},
  }) as object,
  cardSmall: Platform.select({
    ios: {
      shadowColor: '#10153E',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.08,
      shadowRadius: 30,
      elevation: 0,
    },
    android: { elevation: 4 },
    default: {},
  }) as object,
};

const letterSpacingHeadings = -0.02;

export const typography = {
  title: {
    fontSize: 28,
    fontWeight: '700' as const,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
    letterSpacing: letterSpacingHeadings,
  },
  titleLarge: {
    fontSize: 32,
    fontWeight: '700' as const,
    fontFamily: fonts.bold,
    color: colors.textPrimary,
    letterSpacing: letterSpacingHeadings,
  },
  subtitle: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  subtitleSmall: {
    fontSize: 15,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  body: {
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.textPrimary,
  },
  bodySmall: {
    fontSize: 14,
    fontFamily: fonts.regular,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: 13,
    fontFamily: fonts.regular,
    color: colors.textMuted,
  },
  error: {
    fontSize: 14,
    fontFamily: fonts.medium,
    color: colors.errorText,
  },
  button: {
    fontSize: 17,
    fontWeight: '600' as const,
    fontFamily: fonts.semiBold,
  },
  label: {
    fontSize: 15,
    fontFamily: fonts.medium,
    color: colors.textPrimary,
  },
};

export const commonStyles = {
  screen: {
    flex: 1,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.screenPadding,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: spacing.cardRadius,
    padding: spacing.cardPadding,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  cardSmall: {
    backgroundColor: colors.surface,
    borderRadius: spacing.cardRadiusSmall,
    padding: spacing.cardPaddingCompact,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.cardSmall,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: spacing.buttonRadiusPill,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    minHeight: spacing.minTouchTarget,
  },
  primaryButtonText: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '600' as const,
    fontFamily: fonts.semiBold,
  },
  secondaryButton: {
    backgroundColor: colors.surface,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: spacing.buttonRadiusPill,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: spacing.minTouchTarget,
  },
  secondaryButtonText: {
    color: colors.textPrimary,
    fontSize: 17,
    fontWeight: '600' as const,
    fontFamily: fonts.semiBold,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: spacing.inputRadius,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: fonts.regular,
    color: colors.textPrimary,
    marginBottom: 16,
  },
  errorBox: {
    backgroundColor: colors.errorBg,
    padding: 12,
    borderRadius: spacing.inputRadius,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.error,
  },
  backLink: { marginBottom: 24 },
  backLinkText: {
    fontSize: 16,
    fontFamily: fonts.medium,
    color: colors.primary,
  },
  chip: {
    backgroundColor: colors.chipInactiveBg,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: spacing.buttonRadius,
  },
  chipActive: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: spacing.buttonRadius,
  },
};
