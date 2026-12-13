import {useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Link, Outlet} from 'react-router';

import logo from '../assets/zentask-logo.svg';
import {useAuth} from '../auth/AuthProvider';
import {Alert} from '../design_components/Alert';
import {Dropdown} from '../design_components/Dropdown';
import styles from './AppLayout.module.css';

/** Signed-in shell: header with the user menu (logout) around the todo pages. */
export function AppLayout() {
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
        <Link to="/app">
          <img className={styles.logo} src={logo} alt={t('app.title')} />
        </Link>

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
      <Outlet />
    </main>
  );
}
