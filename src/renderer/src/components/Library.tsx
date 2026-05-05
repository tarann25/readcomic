import { useEffect } from 'react'
import { Search, Filter, Plus, BookOpen } from 'lucide-react'
import { useReaderStore } from '../store/useReaderStore'

export function Library(): JSX.Element {
  const { library, loadLibrary, openArchive, openSpecificArchive } = useReaderStore()

  useEffect(() => {
    loadLibrary()
  }, [loadLibrary])

  return (
    <div className="flex flex-col flex-1 h-full bg-[#1C1C1E] text-white font-sans overflow-hidden">
      {/* Top Bar */}
      <div className="h-[44px] shrink-0 px-4 flex items-center justify-between z-10 relative">
        <div className="flex-1" /> {/* Spacer */}
        <div className="flex-1 text-center font-semibold text-[15px]">Library</div>
        <div className="flex-1 flex justify-end items-center gap-[8px]">
          <button className="w-[28px] h-[28px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
            <Search size={18} className="text-white" />
          </button>
          <button className="w-[28px] h-[28px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors">
            <Filter size={18} className="text-white" />
          </button>
          <button
            onClick={openArchive}
            className="w-[28px] h-[28px] flex items-center justify-center rounded-full hover:bg-white/10 transition-colors"
          >
            <Plus size={20} className="text-white" />
          </button>
        </div>
      </div>

      {library.comics.length === 0 ? (
        // Empty State
        <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
          <BookOpen size={48} className="text-[#8E8E93] mb-[16px]" strokeWidth={1.5} />
          <h2 className="text-[17px] font-semibold text-white mb-[8px]">No Comics Yet</h2>
          <p className="text-[14px] text-[#8E8E93] mb-[24px]">Import comics to start reading</p>
          <button
            onClick={openArchive}
            className="px-[16px] py-[8px] bg-blue-500 hover:bg-blue-600 text-white text-[14px] font-semibold rounded-[10px] transition-colors"
          >
            Add Comics
          </button>
        </div>
      ) : (
        // Comic Grid
        <div className="flex-1 overflow-y-auto p-[16px]">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(160px,1fr))] gap-[12px]">
            {library.comics.map((comic) => (
              <div
                key={comic.id}
                className="group cursor-pointer flex flex-col gap-[6px]"
                onClick={() => openSpecificArchive(comic.filePath)}
              >
                {/* Cover Card */}
                <div className="relative aspect-[2/3] w-full rounded-[8px] bg-[#2C2C2E] overflow-hidden shadow-sm">
                  <img
                    src={`comic://page?file=${encodeURIComponent(comic.filePath)}&page=${comic.coverPage}`}
                    alt={comic.title}
                    className="w-full h-full object-cover transition-all duration-200 group-hover:brightness-110"
                  />

                  {/* Unread Badge (Top Right) */}
                  {comic.progress === 0 && (
                    <div className="absolute top-[8px] right-[8px] w-[10px] h-[10px] rounded-full bg-blue-500 shadow-sm" />
                  )}

                  {/* Progress Bar (Bottom Edge) */}
                  {comic.progress > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-black/40 z-20">
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${(comic.progress / comic.totalPages) * 100}%` }}
                      />
                    </div>
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-[12px] z-10">
                    <span className="text-white text-[13px] font-semibold tracking-wide">Open</span>
                  </div>
                </div>

                {/* Title */}
                <span className="text-[12px] text-white truncate w-full" title={comic.title}>
                  {comic.title}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
