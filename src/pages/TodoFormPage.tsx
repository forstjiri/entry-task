import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate, useParams} from 'react-router';

import {todosApi} from '../api/todos';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import {TodoForm} from '../todos/TodoForm';
import {TodoStatus} from '../todos/TodoStatus';
import {draftFromTodo, normalizeDraft, todoPath} from '../todos/todoUtils';
import {useFailureMessage, useTodo} from '../todos/useTodoData';
import styles from './Todos.module.css';

function Back({to}: {to: () => void}) {
  const {t} = useTranslation();
  return (
    <Button aria-label={t('todos.back')} onClick={to} type="button" variant="secondary">
      ←
    </Button>
  );
}

export function NewTodoPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const failureMessage = useFailureMessage();

  return (
    <Card>
      <Helmet title={t('todoForm.newHeading')} />
      <div className={styles.formHead}>
        <Back to={() => void navigate('/app')} />
        <h1 className={styles.heading}>{t('todoForm.newHeading')}</h1>
      </div>
      <TodoForm
        discardLabel={t('todoForm.cancel')}
        initial={{title: '', description: ''}}
        onDiscard={() => void navigate('/app')}
        onSubmit={async (draft) => {
          try {
            const created = await todosApi.create(normalizeDraft(draft));
            // The detail page shows the key the backend assigned.
            await navigate(todoPath(created.key));
          } catch (cause) {
            throw new Error(failureMessage(cause), {cause});
          }
        }}
        submitLabel={t('todoForm.create')}
      />
    </Card>
  );
}

export function EditTodoPage() {
  const {t} = useTranslation();
  const {key = ''} = useParams();
  const navigate = useNavigate();
  const failureMessage = useFailureMessage();
  const {load, retry} = useTodo(key);

  if (load.status !== 'ready') {
    return <TodoStatus load={load} retry={retry} />;
  }
  const {todo} = load;
  const detail = () => void navigate(todoPath(todo.key));

  return (
    <Card>
      <Helmet title={todo.title} />
      <div className={styles.formHead}>
        <Back to={detail} />
        <h1 className={styles.heading}>{todo.title}</h1>
        <span className={styles.key}>{todo.key}</span>
      </div>
      <TodoForm
        discardLabel={t('todoForm.discard')}
        initial={draftFromTodo(todo)}
        onDiscard={detail}
        onSubmit={async (draft) => {
          try {
            // Only title and description are sent, so completion is left untouched.
            await todosApi.update(todo.key, normalizeDraft(draft));
            await navigate(todoPath(todo.key));
          } catch (cause) {
            throw new Error(failureMessage(cause), {cause});
          }
        }}
        submitLabel={t('todoForm.save')}
      />
    </Card>
  );
}
