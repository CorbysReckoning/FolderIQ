import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import { ClockRegular, CalendarRegular } from '@fluentui/react-icons'
import { calculateReadTime, slugify } from '../../utils/markdown'
import type { FileNode } from '../../types'
import styles from './ContentViewer.module.css'
import { useEffect, useState, type ComponentProps } from 'react'

interface MarkdownRendererProps {
  content: string
  file: FileNode
}

export function MarkdownRenderer({ content, file }: MarkdownRendererProps) {
  const [lastModified, setLastModified] = useState<string | null>(null)
  const readTime = calculateReadTime(content)

  useEffect(() => {
    if (file.kind === 'file') {
      ;(file.handle as FileSystemFileHandle)
        .getFile()
        .then((f) => {
          setLastModified(
            new Date(f.lastModified).toLocaleDateString(undefined, {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })
          )
        })
        .catch(() => null)
    }
  }, [file])

  const headingComponent = (level: 1 | 2 | 3 | 4 | 5 | 6) => {
    const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
    return function Heading({ children, ...props }: ComponentProps<typeof Tag>) {
      const text = typeof children === 'string' ? children : String(children)
      const id = slugify(text)
      const handleClick = () => {
        const url = `${window.location.href.split('#')[0]}#${id}`
        navigator.clipboard.writeText(url).catch(() => null)
      }
      return (
        <Tag id={id} {...props}>
          <a className={styles.headingAnchor} onClick={handleClick} href={`#${id}`}>
            {children}
          </a>
        </Tag>
      )
    }
  }

  return (
    <div className={styles.articleWrapper}>
      <div className={styles.meta}>
        <span className={styles.metaItem}>
          <ClockRegular />
          {readTime} min read
        </span>
        {lastModified && (
          <span className={styles.metaItem}>
            <CalendarRegular />
            {lastModified}
          </span>
        )}
      </div>

      <div className={styles.markdown}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight as never]}
          components={{
            h1: headingComponent(1),
            h2: headingComponent(2),
            h3: headingComponent(3),
            h4: headingComponent(4),
            h5: headingComponent(5),
            h6: headingComponent(6),
            a: ({ href, children, ...props }) => (
              <a
                href={href}
                target={href?.startsWith('http') ? '_blank' : undefined}
                rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                {...props}
              >
                {children}
              </a>
            ),
            img: ({ src, alt, ...props }: ComponentProps<'img'>) => (
              <img src={src} alt={alt} style={{ maxWidth: '100%' }} {...props} />
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    </div>
  )
}
