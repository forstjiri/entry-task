import {type TFunction} from 'i18next';
import {type FormEvent, useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';

import {ApiError} from '../api/client';
import {type operations} from '../api/schema';
import logo from '../assets/zentask-logo.svg';
import {useAuth} from '../auth/AuthProvider';
import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import {FormField} from '../design_components/FormField';
import {PasswordInput} from '../design_components/PasswordInput';
import {TextInput} from '../design_components/TextInput';
import styles from './AuthPage.module.css';

type AuthErrorStatus = Exclude<
  | keyof operations['post_auth_login']['responses']
  | keyof operations['post_auth_register']['responses'],
  200 | 201
>;

const authErrorHandlers: Record<AuthErrorStatus, (cause: ApiError, t: TFunction) => string> = {
  400: (cause, t) => cause.message || t('auth.errors.server'),
  401: (_cause, t) => t('auth.errors.invalidCredentials'),
  403: (_cause, t) => t('auth.errors.server'),
  409: (_cause, t) => t('auth.errors.usernameTaken'),
  415: (_cause, t) => t('auth.errors.server'),
};

function isAuthErrorStatus(status: number): status is AuthErrorStatus {
  return Object.hasOwn(authErrorHandlers, status);
}

function authErrorMessage(cause: unknown, t: TFunction): string {
  if (!(cause instanceof ApiError)) {
    return t('auth.errors.server');
  }
  if (cause.status === null) {
    return t('auth.errors.network');
  }
  return isAuthErrorStatus(cause.status)
    ? authErrorHandlers[cause.status](cause, t)
    : t('auth.errors.server');
}

export function AuthPage({mode}: {mode: 'login' | 'register'}) {
  const {t} = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const otherMode = mode === 'login' ? 'register' : 'login';
  const action = t(`auth.${mode}.action`);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      await auth[mode]({username, password});
    } catch (cause) {
      setError(authErrorMessage(cause, t));
      setPending(false);
    }
  };

  return (
    <main className={styles.page}>
      <Helmet title={action} />

      <img className={styles.logo} src={logo} alt={t('app.title')} />

      <Card className={styles.card}>
        <h1 className={styles.heading}>{t(`auth.${mode}.heading`)}</h1>
        <p className={styles.intro}>{t(`auth.${mode}.intro`)}</p>
        <form onSubmit={handleSubmit}>
          {error && (
            <Alert className={styles.error} type="error">
              {error}
            </Alert>
          )}
          <FormField label={t('auth.username')} required>
            {(controlProps) => (
              <TextInput
                {...controlProps}
                autoComplete="username"
                disabled={pending}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
              />
            )}
          </FormField>

          <FormField label={t('auth.password')} required>
            {(controlProps) => (
              <PasswordInput
                {...controlProps}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                disabled={pending}
                showPasswordLabel={t('auth.showPassword')}
                hidePasswordLabel={t('auth.hidePassword')}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            )}
          </FormField>

          <Button
            type="submit"
            disabled={pending}
            fullWidth
            endIcon={
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
            }
          >
            {pending ? t('auth.pending') : action}
          </Button>
        </form>

        <p className={styles.switchPrompt}>
          {t(`auth.${mode}.switchPrompt`)}{' '}
          <Link className={styles.link} to={`/${otherMode}`}>
            {t(`auth.${otherMode}.action`)}
          </Link>
        </p>
      </Card>
    </main>
  );
}
