import {type FormEvent, useState} from 'react';
import {useTranslation} from 'react-i18next';

import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {FormField} from '../design_components/FormField';
import {Textarea} from '../design_components/Textarea';
import {TextInput} from '../design_components/TextInput';
import styles from '../pages/Todos.module.css';
import {type TodoDraft} from './todoUtils';

type TodoFormProps = {
  initial: TodoDraft;
  submitLabel: string;
  discardLabel: string;
  /** Rejects with the message to show; the form keeps the user's input. */
  onSubmit: (draft: TodoDraft) => Promise<void>;
  onDiscard: () => void;
};

export function TodoForm({discardLabel, initial, onDiscard, onSubmit, submitLabel}: TodoFormProps) {
  const {t} = useTranslation();
  const [title, setTitle] = useState(initial.title);
  const [description, setDescription] = useState(initial.description);
  const [titleMissing, setTitleMissing] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) {
      return;
    }
    if (!title.trim()) {
      setTitleMissing(true);
      return;
    }
    setPending(true);
    setError(null);
    try {
      await onSubmit({title, description});
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('todos.errors.server'));
      setPending(false);
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit}>
      {error && (
        <Alert className={styles.alert} type="error">
          {error}
        </Alert>
      )}
      <FormField
        error={titleMissing ? t('todoForm.required') : undefined}
        label={t('todoForm.name')}
        required
      >
        {(controlProps) => (
          <TextInput
            {...controlProps}
            disabled={pending}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setTitleMissing(false);
            }}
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
        <Button disabled={pending} onClick={onDiscard} type="button" variant="secondary">
          {discardLabel}
        </Button>
        <Button disabled={pending} type="submit">
          {pending ? t('todoForm.saving') : `${submitLabel} →`}
        </Button>
      </div>
    </form>
  );
}
