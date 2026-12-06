import styles from './LoginWordmark.module.scss';

/** Words of the login brand panel, top to bottom. Product name: never translated. */
export const LOGIN_WORDMARK_WORDS = ['TOKEN', 'MAXX', 'PROXY'] as const;

/**
 * TokenMAXX's login brand panel: the stacked wordmark on black. It fills the panel the
 * upstream login layout gives its hero, and stays hidden on mobile, where the form takes
 * the whole screen.
 */
export function LoginWordmark() {
  return (
    <div className={styles.wordmark} lang="en">
      <div className={styles.words}>
        {LOGIN_WORDMARK_WORDS.map((word) => (
          <span key={word} className={styles.word}>
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
