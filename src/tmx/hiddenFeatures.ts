/**
 * Upstream features TokenMAXX keeps hidden (FLT-432, Vivin 2026-12-06). Each flag guards the one
 * list or hook that would put the feature on screen, so upstream's files stay untouched and later
 * syncs merge cleanly. Turn one on only with Vivin's go.
 *
 * - codexCreditOverage: the Codex "spend credits after limit" switch. Its write changes a real
 *   account's permission to spend personal credits; with this off no row, dialog or save path
 *   can send that PATCH.
 * - copilotQuota: the Copilot quota panel (Quota page tab and credential-card section). It needs
 *   backend support we have not shipped and reads the credential's token into the browser.
 * - copilotLogin: the GitHub Copilot sign-in tile on the OAuth page. FLT-430 keeps the Copilot
 *   paths off; existing Copilot credentials still list and edit normally.
 * - aiCodeMirrorPartner: the AIcodemirror partner card, its affiliate link and its
 *   aicodemirror.ai / claudecode.net.cn presets. Connections at those hosts still show and edit
 *   as plain native connections.
 */
export const TMX_SHOW = {
  codexCreditOverage: false,
  copilotQuota: false,
  copilotLogin: false,
  aiCodeMirrorPartner: false,
} as const;

/** Quota provider types the Quota page and credential cards may show. */
export const tmxShowsQuotaProvider = (type: string): boolean =>
  type !== 'copilot' || TMX_SHOW.copilotQuota;

/** Built-in OAuth sign-in tiles the OAuth page may show. */
export const tmxVisibleOAuthProviders = <T extends { id: string }>(cards: readonly T[]): T[] =>
  cards.filter((card) => card.id !== 'copilot' || TMX_SHOW.copilotLogin);

/** Provider brands the AI Providers workbench may show. */
export const tmxShowsProviderBrand = (brand: string): boolean =>
  brand !== 'aiCodeMirror' || TMX_SHOW.aiCodeMirrorPartner;
