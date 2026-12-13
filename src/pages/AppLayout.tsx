import {useCallback, useState} from 'react';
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

  const [pendingSaves, setPendingSaves] = useState(0);
  const reportSavePending = useCallback((pending: boolean) => {
    setPendingSaves((count) => count + (pending ? 1 : -1));
  }, []); // TODO je to třeba?

  if (state.status !== 'authenticated') {
    return null;
  }

  const logoutDisabled = pendingSaves > 0 || logoutStatus === 'pending';

  const handleLogout = async () => {
    if (logoutDisabled) {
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
    <main className={styles.app}>
      <Helmet title={t('app.page')} />
      <header className={styles.top}>
        {pendingSaves > 0 ? (
          <img className={styles.logo} src={logo} alt={t('app.title')} />
        ) : (
          <Link to="/app">
            <img className={styles.logo} src={logo} alt={t('app.title')} />
          </Link>
        )}

        <div className={styles.userMenuWrap}>
          <Dropdown
            items={[
              {
                value: 'logout',
                label: t('app.logout'),
                onSelect: () => void handleLogout(),
                variant: 'danger',
                disabled: logoutDisabled,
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
        </div>
      </header>
      {logoutStatus === 'failed' && (
        <Alert className={styles.error} type="error">
          {t('app.logoutFailed')}
        </Alert>
      )}
      <Outlet context={reportSavePending} />
    </main>
  );
}
