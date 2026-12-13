import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';

import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import styles from '../pages/Todos.module.css';
import {type DetailLoad} from './useTodoData';

/** Loading, unavailable and failed states shared by the detail and edit pages. */
export function TodoStatus({load, retry}: {load: DetailLoad; retry: () => void}) {
  const {t} = useTranslation();
  if (load.status === 'ready') {
    return null;
  }
  return (
    <Card>
      {load.status === 'loading' && <p role="status">{t('todo.loading')}</p>}
      {load.status === 'notFound' && (
        <>
          <h1 className={styles.heading}>{t('todo.notFound')}</h1>
          <p>
            <Link to="/app">{t('todo.backToList')}</Link>
          </p>
        </>
      )}
      {load.status === 'error' && (
        <>
          <Alert className={styles.alert} type="error">
            {t('todo.loadFailed')} {load.message}
          </Alert>
          <Button onClick={retry} type="button" variant="secondary">
            {t('todos.retry')}
          </Button>
        </>
      )}
    </Card>
  );
}
