import { Reader } from './components/Reader'
import { Library } from './components/Library'
import { useReaderStore } from './store/useReaderStore'

function App(): JSX.Element {
  const { view } = useReaderStore()

  return (
    <div className="w-screen h-screen bg-[#1C1C1E] overflow-hidden flex text-zinc-300">
      {view === 'library' ? <Library /> : <Reader />}
    </div>
  )
}

export default App
