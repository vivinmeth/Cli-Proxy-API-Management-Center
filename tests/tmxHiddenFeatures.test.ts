import { beforeAll, describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import i18n from '../src/i18n/index';
import {
  TMX_SHOW,
  tmxShowsProviderBrand,
  tmxShowsQuotaProvider,
  tmxVisibleOAuthProviders,
} from '../src/tmx/hiddenFeatures';
import { PROVIDER_BRAND_ORDER } from '../src/features/providers/descriptors';
import { OAUTH_PROVIDERS } from '../src/features/oauth/providers';
import { buildProviderGroups } from '../src/features/providers/useProviderWorkbench';
import { useCodexCreditOverage } from '../src/features/quota/providers/codex/useCodexCreditOverage';
import { codexCreditOverageKey } from '../src/features/quota/providers/codex/creditOverage';
import { normalizeAuthIndex } from '../src/utils/authIndex';
import type { AuthFileItem, CodexQuotaState, Config } from '../src/types';

// Upstream features TokenMAXX keeps hidden (FLT-432). Each test proves the feature is off on
// screen while upstream's own preconditions for showing it are met.

beforeAll(async () => {
  await i18n.changeLanguage('en');
});

describe('TokenMAXX hidden upstream features', () => {
  test('all three stay off until Vivin says otherwise', () => {
    expect(TMX_SHOW).toEqual({
      codexCreditOverage: false,
      copilotQuota: false,
      copilotLogin: false,
      aiCodeMirrorPartner: false,
    });
    expect(tmxShowsQuotaProvider('copilot')).toBe(false);
    expect(tmxShowsQuotaProvider('codex')).toBe(true);
    expect(tmxShowsProviderBrand('aiCodeMirror')).toBe(false);
    expect(tmxShowsProviderBrand('fennoAI')).toBe(true);
  });

  test('the Codex spend-credits-after-limit switch never becomes reachable', () => {
    const file = {
      name: 'codex-a.json',
      type: 'codex',
      auth_index: '1',
      chatgpt_account_id: 'acct-test',
    } as unknown as AuthFileItem;
    // Upstream would show the row for exactly this file and a loaded quota.
    expect(codexCreditOverageKey(file)).not.toBeNull();
    expect(normalizeAuthIndex(file['auth_index'])).not.toBeNull();

    let hook: ReturnType<typeof useCodexCreditOverage> | undefined;
    function Harness() {
      hook = useCodexCreditOverage(
        file,
        { status: 'success', windows: [], planType: 'plus' } as unknown as CodexQuotaState,
        false
      );
      return null;
    }
    renderToStaticMarkup(createElement(Harness));
    // QuotaCard mounts the row only when visible, and the dialog only after openDialog sets a
    // context; save() needs that context, so nothing can send the PATCH.
    expect(hook?.visible).toBe(false);
    expect(hook?.blocked).toBe(true);
    expect(hook?.writeDisabled).toBe(true);
    expect(hook?.context).toBeNull();
  });

  test('no AIcodemirror partner card; its connections stay plain native ones', () => {
    expect(PROVIDER_BRAND_ORDER).not.toContain('aiCodeMirror');
    const config = {
      codexApiKeys: [{ apiKey: 'test-codex', baseUrl: 'https://api.aicodemirror.ai/v1' }],
      claudeApiKeys: [{ apiKey: 'test-claude', baseUrl: 'https://api.claudecode.net.cn' }],
    } as unknown as Config;
    const groups = buildProviderGroups(config);
    expect(groups.map((group) => group.id)).not.toContain('aiCodeMirror');
    const count = (id: string) => groups.find((group) => group.id === id)?.resources.length ?? 0;
    expect(count('codex')).toBe(1);
    expect(count('claude')).toBe(1);
    expect(JSON.stringify(groups)).not.toContain('invitecode');
  });

  test('the OAuth page offers no GitHub Copilot sign-in tile', () => {
    // Upstream ships the tile; the page lists only what the fork filter lets through.
    expect(OAUTH_PROVIDERS.map((card) => card.id)).toContain('copilot');
    const visible = tmxVisibleOAuthProviders(OAUTH_PROVIDERS).map((card) => card.id);
    expect(visible).not.toContain('copilot');
    expect(visible).toContain('codex');
    expect(visible).toHaveLength(OAUTH_PROVIDERS.length - 1);
  });
});
