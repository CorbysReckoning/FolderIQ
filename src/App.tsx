import { FluentProvider, webLightTheme } from '@fluentui/react-components'
import { AppLayout } from './components/Layout/AppLayout'

function App() {
  return (
    <FluentProvider theme={webLightTheme}>
      <AppLayout
        header={<div style={{ padding: '12px 16px', borderBottom: '1px solid #eee' }}>Header</div>}
        sidebar={<div style={{ padding: 16 }}>Sidebar</div>}
        content={<div style={{ padding: 32 }}>Content</div>}
      />
    </FluentProvider>
  )
}

export default App
