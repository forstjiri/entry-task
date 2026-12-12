import {useTranslation} from 'react-i18next';
import {Navigate, Outlet} from 'react-router';

import {Alert} from '../design_components/Alert';
import {Card} from '../design_components/Card';
import {useAuth} from './AuthProvider';

function SessionStatus() {
  const {t} = useTranslation();
  const {state} = useAuth();

  if (state.status === 'error') {
    return (
      <Card>
        <Alert type="error">{t('session.error')}</Alert>
      </Card>
    );
  }
  return (
    <Card>
      <p role="status">{t('session.loading')}</p>
    </Card>
  );
}

/** Renders nested routes only for a signed-in user. */
export function RequireAuth() {
  const {state} = useAuth();
  if (state.status === 'authenticated') {
    return <Outlet />;
  }
  if (state.status === 'anonymous') {
    return <Navigate to="/login" replace />;
  }
  return <SessionStatus />;
}

/** Renders nested routes (login, register) only while signed out. */
export function GuestOnly() {
  const {state} = useAuth();
  if (state.status === 'authenticated') {
    return <Navigate to="/app" replace />;
  }
  if (state.status === 'anonymous') {
    return <Outlet />;
  }
  return <SessionStatus />;
}
