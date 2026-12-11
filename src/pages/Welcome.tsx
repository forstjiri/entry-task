import {useTranslation} from 'react-i18next';

import styles from './Welcome.module.css';

export function Welcome() {
  const {t} = useTranslation();

  return (
    <main className={styles.center}>
      <div className={styles.stack}>
        <p className={styles.message}>{t('welcome.message')}</p>
      </div>
    </main>
  );
}
