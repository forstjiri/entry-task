import {useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';

import logo from '../assets/zentask-logo.svg';
import {useAuth} from '../auth/AuthProvider';
import {Alert} from '../design_components/Alert';
import {Card} from '../design_components/Card';
import {Dropdown} from '../design_components/Dropdown';
import styles from './AppPage.module.css';

export function AppPage() {
  const {t} = useTranslation();
  const {state, logout} = useAuth();
  const [logoutStatus, setLogoutStatus] = useState<'idle' | 'pending' | 'failed'>('idle');

  if (state.status !== 'authenticated') {
    return null;
  }

  const handleLogout = async () => {
    if (logoutStatus === 'pending') {
      return;
    }
    setLogoutStatus('pending');
    try {
      await logout();
    } catch {
      setLogoutStatus('failed');
    }
  };

  const nameParts = state.user.username.trim().split(/\s+/);
  const initials = (
    nameParts.length === 1
      ? nameParts[0].slice(0, 2)
      : nameParts
          .slice(0, 2)
          .map((part) => part[0])
          .join('')
  ).toUpperCase();

  return (
    <main>
      <Helmet title={t('app.page')} />
      <header className={styles.top}>
        <img className={styles.logo} src={logo} alt={t('app.title')} />
        <Dropdown
          items={[
            {
              value: 'logout',
              label: t('app.logout'),
              onSelect: () => void handleLogout(),
              variant: 'danger',
              disabled: logoutStatus === 'pending',
            },
          ]}
          trigger={
            <span className={styles.user}>
              <span aria-hidden="true" className={styles.avatar}>
                {initials}
              </span>
              <span data-testid="current-user">{state.user.username}</span>
            </span>
          }
          triggerLabel={t('app.userMenu', {name: state.user.username})}
        />
      </header>
      {logoutStatus === 'failed' && (
        <Alert className={styles.error} type="error">
          {t('app.logoutFailed')}
        </Alert>
      )}
      <Card>
        <h1>{t('app.hello', {name: state.user.username})}</h1>
      </Card>
    </main>
  );
}
