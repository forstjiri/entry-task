import {type FormEvent, useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';

import {ApiError} from '../api/client';
import logo from '../assets/zentask-logo.svg';
import {useAuth} from '../auth/AuthProvider';
import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import {FormField} from '../design_components/FormField';
import {PasswordInput} from '../design_components/PasswordInput';
import {TextInput} from '../design_components/TextInput';
import styles from './AuthPage.module.css';

export function AuthPage({mode}: {mode: 'login' | 'register'}) {
  const {t} = useTranslation();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const auth = useAuth();
  const otherMode = mode === 'login' ? 'register' : 'login';
  const action = t(`auth.${mode}.action`);

  const errorMessage = (cause: unknown) => {
    if (cause instanceof ApiError && cause.status !== null) {
      if (cause.status === 401) {
        return t('auth.errors.invalidCredentials');
      }
      if (cause.status === 409) {
        return t('auth.errors.usernameTaken');
      }
      if (cause.status === 400 && cause.message) {
        return cause.message;
      }
      return t('auth.errors.server');
    }
    return t(cause instanceof ApiError ? 'auth.errors.network' : 'auth.errors.server');
  }; // TODO GLM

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
      setError(errorMessage(cause));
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
