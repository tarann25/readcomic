import {
  BookOpen,
  Library as LibraryIcon,
  CheckCircle2,
  Heart,
  Clock,
  Plus,
  Settings,
  Folder
} from 'lucide-react'
import clsx from 'clsx'
import { useReaderStore } from '../store/useReaderStore'

const NAV_ITEMS = [
  { label: 'All Comics', icon: BookOpen, active: true },
  { label: 'Reading', icon: LibraryIcon },
  { label: 'Completed', icon: CheckCircle2 },
  { label: 'Favorites', icon: Heart },
  { label: 'Recently Added', icon: Clock }
]

export function Sidebar() {
  const { library, addFolder } = useReaderStore()

  return (
    <div className="w-[220px] h-full bg-[#111111] border-r border-zinc-800/50 flex flex-col pt-6 pb-4">
      {/* App Branding */}
      <div className="px-6 mb-8 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center font-bold text-white shadow-lg shadow-primary/20">
          R
        </div>
        <span className="font-bold text-lg tracking-tight text-white">ReadComic</span>
      </div>

      {/* Main Nav */}
      <div className="px-3 flex flex-col gap-1 mb-8">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.label}
            className={clsx(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full',
              item.active
                ? 'bg-surface-hover text-white'
                : 'text-zinc-400 hover:text-zinc-200 hover:bg-surface-hover/50'
            )}
          >
            <item.icon
              size={18}
              strokeWidth={2.5}
              className={clsx(item.active ? 'text-primary' : '')}
            />
            {item.label}
          </button>
        ))}
      </div>

      {/* Libraries Section */}
      <div className="px-6 mb-3 flex items-center justify-between">
        <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Libraries</span>
      </div>
      <div className="px-3 flex flex-col gap-1 flex-1 overflow-y-auto">
        {library.directories.map((dir) => {
          const folderName = dir.split('/').pop()?.split('\\').pop() || dir
          return (
            <button
              key={dir}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-surface-hover/50 w-full truncate"
              title={dir}
            >
              <Folder size={18} className="flex-shrink-0" />
              <span className="truncate">{folderName}</span>
            </button>
          )
        })}

        <button
          onClick={addFolder}
          className="flex items-center gap-3 px-3 py-2 mt-2 rounded-lg text-sm font-medium text-primary hover:bg-primary/10 w-full transition-colors"
        >
          <Plus size={18} />
          Add Library
        </button>
      </div>

      {/* Footer */}
      <div className="px-3 mt-auto pt-4 border-t border-zinc-800/50">
        <button className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-zinc-200 hover:bg-surface-hover/50 w-full">
          <Settings size={18} />
          Settings
        </button>
      </div>
    </div>
  )
}
