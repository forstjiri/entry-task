import styles from './ContentWrap.module.css';

import type {ReactNode} from 'react';

type ContentWrapProps = {
  children: ReactNode;
};

export const ContentWrap = ({children}: ContentWrapProps) => (
  <div className={styles.wrap}>{children}</div>
);
