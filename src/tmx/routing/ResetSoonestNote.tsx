import { useTranslation } from 'react-i18next';
import styles from './ResetSoonestNote.module.scss';

/**
 * Shown under the routing board's strategy choice while reset-soonest is selected. The board
 * cannot see weekly reset times, so it previews no split for this strategy; this note says so
 * rather than showing upstream's equal shares.
 */
export function ResetSoonestNote() {
  const { t } = useTranslation();
  return (
    <p className={styles.note} data-tmx-reset-soonest-note="">
      {t('routing.strategy_reset_soonest_preview')}
    </p>
  );
}
