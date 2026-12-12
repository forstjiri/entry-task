import {Alert} from '../design_components/Alert';
import {Button} from '../design_components/Button';
import {Card} from '../design_components/Card';
import {Checkbox} from '../design_components/Checkbox';
import {componentDefaults} from '../design_components/componentDefaults';
import {Dropdown} from '../design_components/Dropdown';
import {FormField} from '../design_components/FormField';
import {PasswordInput} from '../design_components/PasswordInput';
import {Textarea} from '../design_components/Textarea';
import {TextInput} from '../design_components/TextInput';
import {TodoItem} from '../design_components/TodoItem';
import {TodoWrap} from '../design_components/TodoWrap';
import styles from './ComponentList.module.css';

import type {ComponentType} from 'react';

type PreviewProps = Record<string, unknown>;

const components = [
  {name: 'Alert', component: Alert},
  {name: 'Button', component: Button},
  {name: 'Card', component: Card},
  {name: 'Checkbox', component: Checkbox},
  {name: 'Dropdown', component: Dropdown},
  {name: 'FormField', component: FormField},
  {name: 'PasswordInput', component: PasswordInput},
  {name: 'Textarea', component: Textarea},
  {name: 'TextInput', component: TextInput},
  {name: 'TodoItem', component: TodoItem},
  {name: 'TodoWrap', component: TodoWrap},
] as const;

export const ComponentList = () => (
  <main>
    <h1 className={styles.heading}>Component preview</h1>
    <div className={styles.list}>
      {components.map(({component, name}) => {
        const PreviewComponent = component as ComponentType<PreviewProps>;

        return (
          <section key={name} className={styles.section}>
            <h2 className={styles.componentHeading}>{name}</h2>
            <PreviewComponent {...componentDefaults[name]} />
          </section>
        );
      })}
    </div>
  </main>
);
