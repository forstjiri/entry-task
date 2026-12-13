import {type ComponentProps, createElement} from 'react';

import {type Alert} from './Alert';
import {Dropdown} from './Dropdown';
import {TextInput} from './TextInput';
import {TodoItem} from './TodoItem';

import type {Button} from './Button';
import type {Card} from './Card';
import type {Checkbox} from './Checkbox';
import type {FieldControlProps, FormField} from './FormField';
import type {PasswordInput} from './PasswordInput';
import type {Textarea} from './Textarea';
import type {TodoWrap} from './TodoWrap';

type ComponentDefaults = {
  Alert: ComponentProps<typeof Alert>;
  Button: ComponentProps<typeof Button>;
  Card: ComponentProps<typeof Card>;
  Checkbox: ComponentProps<typeof Checkbox>;
  Dropdown: ComponentProps<typeof Dropdown>;
  FormField: ComponentProps<typeof FormField>;
  PasswordInput: ComponentProps<typeof PasswordInput>;
  Textarea: ComponentProps<typeof Textarea>;
  TextInput: ComponentProps<typeof TextInput>;
  TodoItem: ComponentProps<typeof TodoItem>;
  TodoWrap: ComponentProps<typeof TodoWrap>;
};

const previewTodo = (completed: boolean, title: string, identifier: string) =>
  createElement(
    'li',
    {key: identifier},
    createElement(TodoItem, {
      rightSlotContent: createElement(Dropdown, {
        trigger: '⋮',
        triggerLabel: 'Todo actions',
        items: [
          {value: 'complete', label: 'Complete', onSelect: () => {}},
          {value: 'edit', label: 'Edit', onSelect: () => {}},
          {value: 'delete', label: 'Delete', onSelect: () => {}, variant: 'danger'},
        ],
      }),
      checkboxLabel: `Toggle ${title}`,
      completed,
      description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
      identifier,
      onCheckboxClick: () => {},
      onCenterContentClick: () => {},
      title,
    }),
  );

export const componentDefaults = {
  Alert: {children: 'Error message', type: 'error'},
  Button: {children: 'Button'},
  Card: {children: 'Card content'},
  Checkbox: {'aria-label': 'Checkbox preview', checked: true, onChange: () => {}},
  Dropdown: {
    trigger: '⋮',
    triggerLabel: 'Todo actions',
    items: [
      {value: 'complete', label: 'Complete', onSelect: () => {}},
      {value: 'edit', label: 'Edit', onSelect: () => {}},
      {value: 'delete', label: 'Delete', onSelect: () => {}, variant: 'danger'},
    ],
  },
  FormField: {
    label: 'Field label',
    children: (props: FieldControlProps) =>
      createElement(TextInput, {
        ...props,
        onChange: () => {},
        placeholder: 'Field control',
        value: '',
      }),
  },
  PasswordInput: {
    'aria-label': 'Password',
    hidePasswordLabel: 'Hide password',
    onChange: () => {},
    placeholder: 'Password',
    showPasswordLabel: 'Show password',
    value: '',
  },
  TextInput: {placeholder: 'Text input', value: '', onChange: () => {}},
  Textarea: {placeholder: 'Textarea', value: '', onChange: () => {}},
  TodoItem: {
    rightSlotContent: createElement(Dropdown, {
      trigger: '⋮',
      triggerLabel: 'Todo actions',
      items: [
        {value: 'complete', label: 'Complete', onSelect: () => {}},
        {value: 'edit', label: 'Edit', onSelect: () => {}},
        {value: 'delete', label: 'Delete', onSelect: () => {}, variant: 'danger'},
      ],
    }),
    checkboxLabel: 'Toggle todo',
    completed: false,
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    identifier: 'ZEN00001',
    onCheckboxClick: () => {},
    onCenterContentClick: () => {},
    title: 'Meeting with the contributors',
  },
  TodoWrap: {
    heading: 'Completed',
    children: [
      previewTodo(true, 'Work on the first book chapter', 'ZEN00002'),
      previewTodo(true, 'Meeting with Isabelle', 'ZEN00004'),
    ],
  },
} satisfies ComponentDefaults;
