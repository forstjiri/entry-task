import {fireEvent, render, screen} from '@testing-library/react';

import {Alert} from './Alert';
import {Dropdown} from './Dropdown';
import {FormField} from './FormField';
import {PasswordInput} from './PasswordInput';
import {TodoItem} from './TodoItem';

jest.mock('../assets/icons/icon-hide.svg', () => 'hide.svg');
jest.mock('../assets/icons/icon-show.svg', () => 'show.svg');

test('Alert exposes error feedback with an alert role', () => {
  render(<Alert type="error">Something went wrong</Alert>);
  expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
});

test('Required field associates its label and error with the control', () => {
  render(
    <FormField error="Required" label="Email" required>
      {(p) => <input {...p} />}
    </FormField>,
  );
  const input = screen.getByRole('textbox', {name: 'Email'});
  const error = screen.getByText('Required');
  expect(input).toBeRequired();
  expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAttribute('aria-describedby', error.id);
  expect(input).toHaveAttribute('aria-errormessage', error.id);
});

test('Dropdown selects an action and returns focus to its trigger', () => {
  const onSelect = jest.fn();
  render(
    <Dropdown
      items={[{value: 'remove', label: 'Remove', onSelect}]}
      trigger="Actions"
      triggerLabel="Todo actions"
    />,
  );
  const trigger = screen.getByRole('button', {name: 'Todo actions'});
  const panel = document.getElementById(trigger.getAttribute('aria-controls')!)!;
  const item = screen.getByRole('button', {name: 'Remove'});
  Object.defineProperty(panel, 'hidePopover', {value: jest.fn()});
  expect(panel).toHaveAttribute('popover', 'auto');
  fireEvent.click(item);
  expect(onSelect).toHaveBeenCalled();
  expect(trigger).toHaveFocus();
});

test('PasswordInput toggles visibility and announces its state', () => {
  render(
    <PasswordInput
      aria-label="Password"
      hidePasswordLabel="Hide password"
      onChange={() => {}}
      showPasswordLabel="Show password"
      value=""
    />,
  );
  const input = screen.getByLabelText('Password');
  const toggle = screen.getByRole('button', {name: 'Show password'});
  expect(input).toHaveAttribute('type', 'password');
  fireEvent.click(toggle);
  expect(input).toHaveAttribute('type', 'text');
  expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(toggle).toHaveAccessibleName('Hide password');
});

test('TodoItem opens from the center content and keeps other controls separate', () => {
  const onCheckboxClick = jest.fn();
  const onCenterContentClick = jest.fn();
  render(
    <ul>
      <li>
        <TodoItem
          checkboxLabel="Complete task"
          completed
          description="Task description"
          onCheckboxClick={onCheckboxClick}
          onCenterContentClick={onCenterContentClick}
          rightSlotContent={<button type="button">Task actions</button>}
          title="Task"
        />
      </li>
    </ul>,
  );
  const checkbox = screen.getByRole('checkbox', {name: 'Complete task'});
  expect(checkbox).toBeChecked();
  fireEvent.click(checkbox);
  expect(onCheckboxClick).toHaveBeenCalledWith(false);
  fireEvent.click(screen.getByRole('button', {name: 'Task actions'}));
  expect(onCenterContentClick).not.toHaveBeenCalled();

  fireEvent.click(screen.getByText('Task description'));
  expect(onCenterContentClick).toHaveBeenCalledTimes(1);

  fireEvent.click(screen.getByText('Task'));
  expect(onCenterContentClick).toHaveBeenCalledTimes(2);
});
