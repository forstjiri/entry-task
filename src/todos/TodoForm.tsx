import {type FormEvent, useLayoutEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {useOutletContext} from 'react-router';

import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {FormField} from '../design_components/FormField';
import {Textarea} from '../design_components/Textarea';
import {TextInput} from '../design_components/TextInput';
import styles from '../pages/Todos.module.css';
import {type TodoDraft} from './todoUtils';
import {invalidateTodos, useFailureMessage} from './useTodoData';

type TodoFormProps = {
  initial: TodoDraft;
  heading: string;
  todoKey?: string;
  submitLabel: string;
  discardLabel: string;
  onSave: (draft: TodoDraft) => Promise<unknown>;
  onExit: () => void;
};

export function TodoForm({
  discardLabel,
  heading,
  initial,
  onExit,
  onSave,
  submitLabel,
  todoKey,
}: TodoFormProps) {
  const {t} = useTranslation();
  const reportSavePending = useOutletContext<(pending: boolean) => void>();
  const failureMessage = useFailureMessage();
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hasChanges = title !== initial.title || description !== initial.description;
  const canSave = !pending && title.trim() !== '' && hasChanges;

  const mounted = useRef(false);

  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const discardChanges = () => {
    setTitle(initial.title);
    setDescription(initial.description);
    setError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSave) {
      return;
    }
    setPending(true);
    reportSavePending(true);
    setError(null);
    try {
      await onSave({title, description});
    } catch (cause) {
      if (mounted.current) {
        setError(failureMessage(cause));
        setPending(false);
      }
      return;
    } finally {
      reportSavePending(false);
    }
    invalidateTodos(todoKey);
    if (mounted.current) {
      onExit();
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      <div className={styles.formHead}>
        <Button
          aria-label={t('todos.back')}
          disabled={pending}
          onClick={onExit}
          type="button"
          variant="secondary"
        >
          ←
        </Button>
        <h1 className={styles.heading}>{heading}</h1>
        {todoKey && <span className={styles.key}>{todoKey}</span>}
      </div>
      {error && (
        <Alert className={styles.alert} type="error">
          {error}
        </Alert>
      )}
      <FormField label={t('todoForm.name')} required>
        {(controlProps) => (
          <TextInput
            {...controlProps}
            disabled={pending}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        )}
      </FormField>
      <FormField label={t('todoForm.description')}>
        {(controlProps) => (
          <Textarea
            {...controlProps}
            disabled={pending}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        )}
      </FormField>
      <div className={styles.formActions}>
        <Button
          disabled={pending}
          onClick={todoKey ? discardChanges : onExit}
          type="button"
          variant="secondary"
        >
          {discardLabel}
        </Button>
        <Button disabled={!canSave} type="submit">
          {pending ? t('todoForm.saving') : `${submitLabel} →`}
        </Button>
      </div>
    </form>
  );
}
