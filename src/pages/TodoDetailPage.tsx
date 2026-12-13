import {useLayoutEffect, useRef, useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useLocation, useNavigate, useParams} from 'react-router';

import {todosApi} from '../api/todos';
import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import {TodoItem} from '../design_components/TodoItem';
import {TodoStatus} from '../todos/TodoStatus';
import {todoPath} from '../todos/todoUtils';
import {invalidateTodos, useFailureMessage, useTodo} from '../todos/useTodoData';
import styles from './Todos.module.css';

export function TodoDetailPage() {
  const {t} = useTranslation();
  const {key = ''} = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const failureMessage = useFailureMessage();
  const {load, retry, refreshing} = useTodo(key, {refreshOnMutation: true});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeLocation = useRef<string | null>(null);
  useLayoutEffect(() => {
    activeLocation.current = location.key;
    return () => {
      activeLocation.current = null;
    };
  }, [location.key]);

  if (load.status !== 'ready') {
    return <TodoStatus load={load} retry={retry} />;
  }
  const {todo} = load;
  const busy = pending || refreshing;

  const runTodoMutation = async (action: () => Promise<unknown>, onSuccess?: () => void) => {
    if (busy) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      await action();
      invalidateTodos(todo.key);
      if (activeLocation.current === location.key) {
        onSuccess?.();
      }
    } catch (cause) {
      setError(failureMessage(cause));
    } finally {
      setPending(false);
    }
  };
  const removeTodo = () =>
    runTodoMutation(
      () => todosApi.remove(todo.key),
      () => void navigate('/app'),
    );

  return (
    <Card>
      <Helmet title={todo.title} />
      <div className={styles.formHead}>
        <Button
          aria-label={t('todos.back')}
          onClick={() => void navigate('/app')}
          type="button"
          variant="icon"
        >
          <span aria-hidden="true">←</span>
        </Button>
        <h1 className={styles.heading}>{todo.title}</h1>
        <span className={styles.key} data-testid="todo-key">
          {todo.key}
        </span>
      </div>
      {error && (
        <Alert className={styles.alert} type="error">
          {error}
        </Alert>
      )}
      <p className={todo.description ? styles.full : `${styles.full} ${styles.muted}`}>
        {todo.description || t('todo.noDescription')}
      </p>
      <div className={styles.actions}>
        <Button onClick={() => void navigate(todoPath(todo.key, '/edit'))} type="button">
          {t('todos.edit')} →
        </Button>
        <TodoItem
          checkboxLabel={todo.completed ? t('todos.reopen') : t('todos.markComplete')}
          completed={todo.completed}
          onCheckboxClick={(completed) =>
            void runTodoMutation(() => todosApi.update(todo.key, {completed}))
          }
          title={todo.completed ? t('todos.reopen') : t('todos.markComplete')}
        />
        <Button disabled={busy} onClick={() => void removeTodo()} type="button" variant="danger">
          {t('todos.delete')}
        </Button>
      </div>
    </Card>
  );
}
