import {useState} from 'react';
import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate, useParams} from 'react-router';

import {todosApi} from '../api/todos';
import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import {TodoStatus} from '../todos/TodoStatus';
import {todoPath} from '../todos/todoUtils';
import {useFailureMessage, useTodo} from '../todos/useTodoData';
import styles from './Todos.module.css';

export function TodoDetailPage() {
  const {t} = useTranslation();
  const {key = ''} = useParams();
  const navigate = useNavigate();
  const failureMessage = useFailureMessage();
  const {load, setTodo, retry} = useTodo(key);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (load.status !== 'ready') {
    return <TodoStatus load={load} retry={retry} />;
  }
  const {todo} = load;

  const run = async (action: () => Promise<void>) => {
    if (pending) {
      return;
    }
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      setError(failureMessage(cause));
    } finally {
      setPending(false);
    }
  };
  const toggle = () =>
    run(async () => setTodo(await todosApi.update(todo.key, {completed: !todo.completed})));
  const remove = () =>
    run(async () => {
      await todosApi.remove(todo.key);
      await navigate('/app');
    });

  return (
    <Card>
      <Helmet title={todo.title} />
      <div className={styles.formHead}>
        <Button
          aria-label={t('todos.back')}
          onClick={() => void navigate('/app')}
          type="button"
          variant="secondary"
        >
          ←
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
      <p className={styles.muted} data-testid="todo-status">
        {todo.completed ? t('todo.statusCompleted') : t('todo.statusOpen')}
      </p>
      <div className={styles.actions}>
        <Button onClick={() => void navigate(todoPath(todo.key, '/edit'))} type="button">
          {t('todos.edit')} →
        </Button>
        <Button disabled={pending} onClick={() => void toggle()} type="button" variant="secondary">
          {todo.completed ? t('todos.reopen') : t('todos.markComplete')}
        </Button>
        <Button disabled={pending} onClick={() => void remove()} type="button" variant="danger">
          {t('todos.delete')}
        </Button>
      </div>
    </Card>
  );
}
