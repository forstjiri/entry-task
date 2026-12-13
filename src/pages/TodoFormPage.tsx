import {Helmet} from 'react-helmet-async';
import {useTranslation} from 'react-i18next';
import {useNavigate, useParams} from 'react-router';

import {todosApi} from '../api/todos';
import {Card} from '../design_components/Card';
import {TodoForm} from '../todos/TodoForm';
import {TodoStatus} from '../todos/TodoStatus';
import {draftFromTodo, normalizeDraft} from '../todos/todoUtils';
import {useTodo} from '../todos/useTodoData';

export function NewTodoPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();

  return (
    <Card>
      <Helmet title={t('todoForm.newHeading')} />
      <TodoForm
        discardLabel={t('todoForm.cancel')}
        heading={t('todoForm.newHeading')}
        initial={{title: '', description: ''}}
        onDiscard={() => void navigate('/app')}
        onSave={(draft) => todosApi.create(normalizeDraft(draft))}
        submitLabel={t('todoForm.create')}
      />
    </Card>
  );
}

export function EditTodoPage() {
  const {t} = useTranslation();
  const {key = ''} = useParams();
  const navigate = useNavigate();
  const {load, retry} = useTodo(key);

  if (load.status !== 'ready') {
    return <TodoStatus load={load} retry={retry} />;
  }
  const {todo} = load;
  const backToList = () => void navigate('/app');

  return (
    <Card>
      <Helmet title={todo.title} />
      <TodoForm
        discardLabel={t('todoForm.discard')}
        heading={todo.title}
        initial={draftFromTodo(todo)}
        key={todo.key}
        onDiscard={backToList}
        onSave={(draft) => todosApi.update(todo.key, normalizeDraft(draft))}
        submitLabel={t('todoForm.save')}
        todoKey={todo.key}
      />
    </Card>
  );
}
