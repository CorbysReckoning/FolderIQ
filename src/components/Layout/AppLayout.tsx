import type { ReactNode } from 'react'
import styles from './AppLayout.module.css'

interface AppLayoutProps {
  header: ReactNode
  sidebar: ReactNode
  content: ReactNode
}

export function AppLayout({ header, sidebar, content }: AppLayoutProps) {
  return (
    <div className={styles.root}>
      <div>{header}</div>
      <div className={styles.body}>
        <aside className={styles.sidebar}>{sidebar}</aside>
        <main className={styles.content}>{content}</main>
      </div>
      <footer className={styles.footer}>As imagined by CorbysReckoning</footer>
    </div>
  )
}
