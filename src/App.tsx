import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { AppLayout } from './components/Layout/AppLayout'
import { Header } from './components/Header/Header'
import { FileTree } from './components/FileTree/FileTree'
import { ContentViewer } from './components/ContentViewer/ContentViewer'

function App() {
  const handleOpenFolder = () => {
    console.log('open folder clicked')
  }

  return (
    <FluentProvider theme={webLightTheme}>
      <AppLayout
        header={<Header onOpenFolder={handleOpenFolder} />}
        sidebar={<FileTree />}
        content={<ContentViewer onOpenFolder={handleOpenFolder} />}
      />
    </FluentProvider>
  )
}

export default App
