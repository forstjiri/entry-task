import {useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';

import logo from '../assets/zentask-logo.svg';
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
  const otherMode = mode === 'login' ? 'register' : 'login';
  const action = t(`auth.${mode}.action`);

  return (
    <main className={styles.page}>
      <Helmet title={action} />

      <img className={styles.logo} src={logo} alt={t('app.title')} />

      <Card className={styles.card}>
        <h1 className={styles.heading}>{t(`auth.${mode}.heading`)}</h1>
        <p className={styles.intro}>{t(`auth.${mode}.intro`)}</p>
        <form>
          <FormField label={t('auth.username')} required>
            {(controlProps) => (
              <TextInput
                {...controlProps}
                autoComplete="username"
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
                showPasswordLabel={t('auth.showPassword')}
                hidePasswordLabel={t('auth.hidePassword')}
                visibilityToggleDisabled
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            )}
          </FormField>

          <Button
            type="submit"
            disabled
            fullWidth
            endIcon={
              <span className={styles.arrow} aria-hidden="true">
                →
              </span>
            }
          >
            {action}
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
