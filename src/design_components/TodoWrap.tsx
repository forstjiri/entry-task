import styles from './TodoWrap.module.css';

import type {ReactNode} from 'react';

type TodoWrapProps = {
  heading: ReactNode;
  children: ReactNode;
};

export const TodoWrap = ({children, heading}: TodoWrapProps) => (
  <section className={styles.section} role="region">
    <h2 className={styles.heading}>{heading}</h2>
    <ul className={styles.list}>{children}</ul>
  </section>
);
