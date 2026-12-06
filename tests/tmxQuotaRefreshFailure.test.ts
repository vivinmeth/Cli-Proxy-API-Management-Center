import { afterEach, beforeAll, expect, mock, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import i18n from '@/i18n';
import { useQuotaActions } from '@/features/quota/hooks/useQuotaActions';
import { QUOTA_ADAPTERS } from '@/features/quota/providers';
import { useNotificationStore, useQuotaStore } from '@/stores';
import { useQuotaRefreshFailure } from '@/tmx/useQuotaRefreshFailure';

const initialNotifications = useNotificationStore.getState();
const initialQuota = useQuotaStore.getState();
const name = 'claude-vivian@example.net.json';
const maskedName = 'claude-v•••@e•••.net.json';
const message = 'Service unavailable';

beforeAll(async () => {
  await i18n.changeLanguage('en');
});

afterEach(() => {
  useNotificationStore.setState(initialNotifications);
  useQuotaStore.setState(initialQuota);
});

function renderHook<T>(useHook: () => T): T {
  let result!: T;
  function Harness() {
    result = useHook();
    return null;
  }
  renderToStaticMarkup(createElement(Harness));
  return result;
}

test.each([false, true])('quota refresh failure respects Show emails: %s', async (showEmails) => {
  const fetchQuota = mock(async () => {
    throw new Error(message);
  });
  const actions = renderHook(() => useQuotaActions(false, showEmails));
  await actions.refreshQuota({ name }, { ...QUOTA_ADAPTERS.claude, fetchQuota });

  expect(fetchQuota).toHaveBeenCalledTimes(1);
  expect(useNotificationStore.getState().notifications).toMatchObject([
    {
      type: 'error',
      message: i18n.t('auth_files.quota_refresh_failed', {
        name: showEmails ? name : maskedName,
        message,
      }),
    },
  ]);
  if (!showEmails) {
    expect(useNotificationStore.getState().notifications[0].message).not.toContain(name);
  }
});

test('Auth Files refresh failure masks emails by default', () => {
  const showRefreshFailure = renderHook(() => useQuotaRefreshFailure());
  showRefreshFailure(name, message);
  expect(useNotificationStore.getState().notifications).toMatchObject([
    {
      type: 'error',
      message: i18n.t('auth_files.quota_refresh_failed', { name: maskedName, message }),
    },
  ]);
});
