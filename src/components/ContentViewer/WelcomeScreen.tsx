import {
  Button,
  Text,
  Title1,
  Title3,
  tokens,
} from '@fluentui/react-components'
import {
  FolderOpenRegular,
  BookRegular,
  SearchRegular,
  ShieldRegular,
} from '@fluentui/react-icons'

interface WelcomeScreenProps {
  onOpenFolder: () => void
  notice?: {
    tone: 'info' | 'error'
    message: string
  } | null
}

const steps = [
  {
    icon: <FolderOpenRegular style={{ fontSize: 20 }} />,
    text: 'Choose a local folder you want to explore',
  },
  {
    icon: <BookRegular style={{ fontSize: 20 }} />,
    text: 'Browse markdown, docs, PDFs, images, and supporting files in one place',
  },
  {
    icon: <SearchRegular style={{ fontSize: 20 }} />,
    text: 'Search across all files and content instantly',
  },
  {
    icon: <ShieldRegular style={{ fontSize: 20 }} />,
    text: 'Keep everything local in your browser with no uploads or cloud processing by FolderIQ',
  },
]

export function WelcomeScreen({ onOpenFolder, notice }: WelcomeScreenProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100%',
        padding: '48px 32px',
        maxWidth: 560,
        margin: '0 auto',
        gap: 32,
        textAlign: 'center',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <Title1>FolderIQ</Title1>
        <Text size={400} style={{ color: tokens.colorNeutralForeground2 }}>
          Open a local folder to start exploring. FolderIQ reads the folder you choose directly in your browser and keeps your files on your device.
        </Text>
      </div>

      {notice && (
        <div
          style={{
            width: '100%',
            padding: '14px 16px',
            borderRadius: 10,
            textAlign: 'left',
            background: notice.tone === 'error'
              ? tokens.colorPaletteRedBackground1
              : tokens.colorNeutralBackground2,
            color: notice.tone === 'error'
              ? tokens.colorPaletteRedForeground1
              : tokens.colorNeutralForeground2,
            border: `1px solid ${notice.tone === 'error'
              ? tokens.colorPaletteRedBorder1
              : tokens.colorNeutralStroke2}`,
          }}
        >
          <Text>{notice.message}</Text>
        </div>
      )}

      <div
        style={{
          width: '100%',
          padding: '14px 16px',
          borderRadius: 10,
          textAlign: 'left',
          background: tokens.colorNeutralBackground2,
          border: `1px solid ${tokens.colorNeutralStroke2}`,
        }}
      >
        <Text size={300} style={{ color: tokens.colorNeutralForeground1 }}>
          Your files stay local. FolderIQ only reads the folder you explicitly choose in your browser. Nothing is uploaded or synced by FolderIQ.
        </Text>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, width: '100%', textAlign: 'left' }}>
        <Title3>Getting started</Title3>
        {steps.map((step, i) => (
          <div
            key={i}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              padding: '12px 16px',
              borderRadius: 8,
              background: tokens.colorNeutralBackground2,
            }}
          >
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: '50%',
                background: tokens.colorBrandBackground2,
                color: tokens.colorBrandForeground1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              {i + 1}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {step.icon}
              <Text>{step.text}</Text>
            </div>
          </div>
        ))}
      </div>

      <Button
        appearance="primary"
        size="large"
        icon={<FolderOpenRegular />}
        onClick={onOpenFolder}
      >
        Open Folder
      </Button>

      <Text size={200} style={{ color: tokens.colorNeutralForeground3 }}>
        Best experienced in Chrome or Edge.
      </Text>
    </div>
  )
}
