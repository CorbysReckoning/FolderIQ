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
  CloudSyncRegular,
} from '@fluentui/react-icons'

interface WelcomeScreenProps {
  onOpenFolder: () => void
}

const steps = [
  {
    icon: <CloudSyncRegular style={{ fontSize: 20 }} />,
    text: 'Sync your Teams/SharePoint folder via the OneDrive desktop app',
  },
  {
    icon: <FolderOpenRegular style={{ fontSize: 20 }} />,
    text: 'Click "Open Folder" above and select your synced Teams folder',
  },
  {
    icon: <BookRegular style={{ fontSize: 20 }} />,
    text: "Browse your team's knowledge base in the file tree",
  },
  {
    icon: <SearchRegular style={{ fontSize: 20 }} />,
    text: 'Search across all files and content instantly',
  },
]

export function WelcomeScreen({ onOpenFolder }: WelcomeScreenProps) {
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
          Your team&apos;s knowledge, beautifully organized.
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
        Requires Chrome or Microsoft Edge (File System Access API)
      </Text>
    </div>
  )
}
