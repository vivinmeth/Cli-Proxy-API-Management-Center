import { useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { maskEmailsInText } from '@/features/quota/emailMask';
import { useNotificationStore } from '@/stores/useNotificationStore';

/** Keep refresh failures private unless this surface explicitly shows emails. */
export function useQuotaRefreshFailure(showEmails = false) {
  const { t } = useTranslation();
  const showNotification = useNotificationStore((state) => state.showNotification);
  const showEmailsRef = useRef(showEmails);
  useEffect(() => {
    showEmailsRef.current = showEmails;
  }, [showEmails]);

  return useCallback(
    (name: string, message: string) => {
      // Read the current choice even if a request started before emails were hidden.
      const displayName = showEmailsRef.current ? name : maskEmailsInText(name);
      showNotification(t('auth_files.quota_refresh_failed', { name: displayName, message }), 'error');
    },
    [showNotification, t]
  );
}
