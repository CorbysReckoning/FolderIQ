import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { AppLayout } from './components/Layout/AppLayout'
import { Header } from './components/Header/Header'
import { FileTree } from './components/FileTree/FileTree'

function App() {
  const handleOpenFolder = () => {
    console.log('open folder clicked')
  }

  return (
    <FluentProvider theme={webLightTheme}>
      <AppLayout
        header={<Header onOpenFolder={handleOpenFolder} />}
        sidebar={<FileTree />}
        content={<div style={{ padding: 32 }}>Content</div>}
      />
    </FluentProvider>
  )
}

export default App
