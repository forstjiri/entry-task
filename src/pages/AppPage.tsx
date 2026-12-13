import {useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate} from 'react-router';

import {type Todo, todosApi} from '../api/todos';
import emptyTodos from '../assets/empty-todos.svg';
import {useAuth} from '../auth/AuthProvider';
import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import {Dropdown} from '../design_components/Dropdown';
import {TodoItem} from '../design_components/TodoItem';
import {TodoWrap} from '../design_components/TodoWrap';
import {splitTodos, todoPath} from '../todos/todoUtils';
import {invalidateTodos, useFailureMessage, useTodoList} from '../todos/useTodoData';
import styles from './Todos.module.css';

export function AppPage() {
  const {t} = useTranslation();
  const {state} = useAuth();
  const navigate = useNavigate();
  const failureMessage = useFailureMessage();
  const {load, retry} = useTodoList();
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [mutationError, setMutationError] = useState<string | null>(null);

  if (state.status !== 'authenticated') {
    return null;
  }

  const runTodoMutation = async (todo: Todo, action: () => Promise<unknown>) => {
    if (busyKey !== null) {
      return;
    }
    setBusyKey(todo.key);
    setMutationError(null);
    try {
      await action();
      invalidateTodos(todo.key);
    } catch (cause) {
      setMutationError(failureMessage(cause));
    } finally {
      setBusyKey(null);
    }
  };

  const setCompleted = (todo: Todo, completed: boolean) =>
    runTodoMutation(todo, () => todosApi.update(todo.key, {completed}));
  const remove = (todo: Todo) => runTodoMutation(todo, () => todosApi.remove(todo.key));

  const renderList = (todos: readonly Todo[]) => {
    const {open, completed} = splitTodos(todos);
    const renderItem = (todo: Todo) => (
      <li key={todo.key}>
        <TodoItem
          rightSlotContent={
            <Dropdown
              trigger="⋮"
              triggerLabel={t('todos.actions', {title: todo.title})}
              items={[
                {
                  value: 'toggle',
                  label: todo.completed ? t('todos.reopen') : t('todos.complete'),
                  onSelect: () => void setCompleted(todo, !todo.completed),
                  disabled: busyKey !== null,
                },
                {
                  value: 'edit',
                  label: t('todos.edit'),
                  onSelect: () => void navigate(todoPath(todo.key, '/edit')),
                },
                {
                  value: 'delete',
                  label: t('todos.delete'),
                  onSelect: () => void remove(todo),
                  variant: 'danger',
                  disabled: busyKey !== null,
                },
              ]}
            />
          }
          checkboxLabel={t('todos.toggle', {title: todo.title})}
          completed={todo.completed}
          description={todo.description || undefined}
          identifier={todo.key}
          onCheckboxClick={(next) => void setCompleted(todo, next)}
          onCenterContentClick={() => void navigate(todoPath(todo.key))}
          title={todo.title}
        />
      </li>
    );

    return (
      <>
        {open.length > 0 ? (
          <div className={styles.section}>
            <TodoWrap heading={t('todos.open')}>{open.map(renderItem)}</TodoWrap>
          </div>
        ) : (
          <div className={styles.empty} data-testid="empty-list">
            <img src={emptyTodos} alt="" width={150} height={130} />
            <strong className={styles.emptyTitle}>{t('todos.empty.title')}</strong>
            <span className={styles.emptyText}>{t('todos.empty.text')}</span>
          </div>
        )}
        {completed.length > 0 && (
          <div className={styles.section}>
            <TodoWrap heading={t('todos.completed')}>{completed.map(renderItem)}</TodoWrap>
          </div>
        )}
      </>
    );
  };

  return (
    <Card className={styles.listCard}>
      <Helmet title={t('app.page')} />
      <div className={styles.head}>
        <div className={styles.headContent}>
          <h1 className={styles.heading}>{t('app.hello', {name: state.user.username})}</h1>
          <div className={styles.date}>
            {new Date().toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </div>
        </div>
        <div className={styles.headAction}>
          <Button onClick={() => void navigate('/app/new')} type="button">
            {t('todos.add')}
          </Button>
        </div>
      </div>
      {mutationError && (
        <Alert className={styles.alert} type="error">
          {mutationError}
        </Alert>
      )}
      {load.status === 'loading' && <p role="status">{t('todos.loading')}</p>}
      {load.status === 'error' && (
        <>
          <Alert className={styles.alert} type="error">
            {t('todos.loadFailed')} {load.message}
          </Alert>
          <Button onClick={retry} type="button" variant="secondary">
            {t('todos.retry')}
          </Button>
        </>
      )}
      {load.status === 'ready' && renderList(load.todos)}
    </Card>
  );
}
