import { useRef, useState, useEffect } from 'react'
import { useReaderStore } from '../store/useReaderStore'
import { X, MoreHorizontal, Settings, Check, ChevronRight } from 'lucide-react'

type ReadingMode =
  | 'Standard'
  | 'Fill Screen'
  | 'Adjust to orientation'
  | 'Vertical scroll'
  | 'Page Curl'
  | 'Horizontal cont scroll'

export function Reader(): JSX.Element | null {
  const containerRef = useRef<HTMLDivElement>(null)
  const scrubberRef = useRef<HTMLDivElement>(null)
  const { currentArchive, closeArchive } = useReaderStore()

  const [mode, setMode] = useState<ReadingMode>('Standard')
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [readingTime, setReadingTime] = useState(0)

  const toggleFullscreen = (): void => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error(`Error enabling fullscreen: ${err.message}`)
      })
    } else if (document.exitFullscreen) {
      document.exitFullscreen()
    }
  }

  const handleNextPage = (): void => {
    if (currentArchive) {
      setCurrentPageIndex((p) => Math.min(p + 1, (currentArchive.pages.length || 1) - 1))
    }
  }

  const handlePrevPage = (): void => {
    setCurrentPageIndex((p) => Math.max(p - 1, 0))
  }

  // Timer for reading time
  useEffect(() => {
    const timer = setInterval(() => {
      setReadingTime((prev) => prev + 1)
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const formatTime = (seconds: number): string => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        if (document.fullscreenElement) {
          document.exitFullscreen()
        } else {
          closeArchive()
        }
      } else if (e.key === 'f' || e.key === 'F') {
        toggleFullscreen()
      } else if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') {
        handleNextPage()
      } else if (e.key === 'ArrowLeft' || e.key === 'h' || e.key === 'H') {
        handlePrevPage()
      } else if (e.key === 'm' || e.key === 'M') {
        setIsMenuOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentArchive, closeArchive])

  // Sync scrubber scroll to active page
  useEffect(() => {
    if (scrubberRef.current) {
      const activeThumbnail = scrubberRef.current.children[currentPageIndex] as HTMLElement
      if (activeThumbnail) {
        activeThumbnail.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
      }
    }
  }, [currentPageIndex])

  if (!currentArchive) return null

  const title = currentArchive.filePath.split('/').pop()?.split('\\').pop() || 'Unknown'

  return (
    <div className="flex flex-col w-full h-full bg-[#1C1C1E] text-white font-sans">
      {/* Top Bar */}
      <div className="h-[44px] shrink-0 px-4 flex items-center justify-between relative z-20">
        {/* Left */}
        <button
          onClick={closeArchive}
          className="w-[28px] h-[28px] rounded-full bg-[#3A3A3C] flex items-center justify-center hover:bg-[#4A4A4C] transition-colors"
        >
          <X size={14} className="text-white" />
        </button>

        {/* Center */}
        <div className="flex-1 px-4 text-center overflow-hidden">
          <span className="text-[15px] font-semibold text-white whitespace-nowrap overflow-hidden text-ellipsis block">
            {title}
          </span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-[8px] relative">
          <button className="w-[28px] h-[28px] flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors">
            <MoreHorizontal size={20} />
          </button>

          <div className="h-[22px] px-1.5 bg-[#3A3A3C] rounded-[4px] flex items-center justify-center text-[11px] font-mono text-white cursor-default">
            {mode === 'Standard' ? 'SP' : mode === 'Vertical scroll' ? 'VS' : 'PV'}
          </div>

          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="w-[28px] h-[28px] flex items-center justify-center text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <Settings size={20} />
          </button>

          {/* Reading Mode Dropdown */}
          {isMenuOpen && (
            <>
              {/* Backdrop */}
              <div className="fixed inset-0 z-40" onClick={() => setIsMenuOpen(false)} />
              {/* Dropdown Panel */}
              <div className="absolute top-[36px] right-0 w-[360px] bg-[#2C2C2E] rounded-[12px] shadow-2xl z-50 flex flex-col border border-transparent overflow-hidden">
                <div className="w-full text-[12px] text-[#8E8E93] px-[16px] pt-[12px] pb-[8px]">
                  Reading mode
                </div>
                <div className="flex w-full">
                  {/* Left Column */}
                  <div className="flex-1 flex flex-col border-r border-[#3A3A3C]">
                    {(
                      [
                        'Standard',
                        'Fill Screen',
                        'Adjust to orientation',
                        'Vertical scroll',
                        'Page Curl',
                        'Horizontal cont scroll'
                      ] as ReadingMode[]
                    ).map((m, i) => (
                      <button
                        key={m}
                        onClick={() => {
                          setMode(m)
                          setIsMenuOpen(false)
                        }}
                        className={`h-[40px] px-[16px] flex items-center text-[15px] text-white hover:bg-white/5 relative ${i > 0 ? 'border-t border-[#3A3A3C]' : ''}`}
                      >
                        {mode === m && (
                          <Check size={14} className="absolute left-[12px] text-white" />
                        )}
                        <span className="pl-[24px]">{m}</span>
                      </button>
                    ))}
                  </div>
                  {/* Right Column */}
                  <div className="flex-1 flex flex-col">
                    <button className="h-[40px] px-[16px] flex items-center justify-between text-[15px] text-white hover:bg-white/5">
                      <span>Presets</span>
                      <ChevronRight size={16} className="text-[#8E8E93]" />
                    </button>
                    <button className="h-[40px] px-[16px] flex items-center justify-between text-[15px] text-white hover:bg-white/5 border-t border-[#3A3A3C]">
                      <span>Configure Reader</span>
                      <ChevronRight size={16} className="text-[#8E8E93]" />
                    </button>
                    <button className="h-[40px] px-[16px] flex items-center justify-between text-[15px] text-white hover:bg-white/5 border-t border-[#3A3A3C]">
                      <span>Image Filters</span>
                      <ChevronRight size={16} className="text-[#8E8E93]" />
                    </button>
                    <button className="h-[40px] px-[16px] flex items-center justify-between text-[15px] text-white hover:bg-white/5 border-t border-[#3A3A3C]">
                      <span>Reader settings</span>
                      <Settings size={16} className="text-[#8E8E93]" />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Comic Content Area */}
      <div
        ref={containerRef}
        className={`flex-1 bg-[#000000] relative ${mode === 'Vertical scroll' ? 'overflow-y-auto' : 'overflow-hidden flex items-center justify-center'}`}
      >
        {mode === 'Vertical scroll' ? (
          <div className="flex flex-col items-center w-full">
            {currentArchive.pages.map((page) => (
              <img
                key={page.index}
                src={`comic://page?file=${encodeURIComponent(currentArchive.filePath)}&page=${page.index}`}
                alt={page.name}
                className="w-full max-w-4xl object-contain block"
                loading="lazy"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Click zones */}
            <div
              className="absolute left-0 top-0 bottom-0 w-[80px] z-10 cursor-pointer"
              onClick={handlePrevPage}
            />
            <div
              className="absolute right-0 top-0 bottom-0 w-[80px] z-10 cursor-pointer"
              onClick={handleNextPage}
            />

            <img
              key={currentArchive.pages[currentPageIndex].index}
              src={`comic://page?file=${encodeURIComponent(currentArchive.filePath)}&page=${currentArchive.pages[currentPageIndex].index}`}
              alt={currentArchive.pages[currentPageIndex].name}
              className={`object-contain max-w-full max-h-full ${mode === 'Fill Screen' ? 'w-full h-full object-cover' : ''}`}
            />
          </>
        )}
      </div>

      {/* Page Scrubber Strip */}
      <div
        ref={scrubberRef}
        className="h-[120px] bg-[#000000] shrink-0 flex items-center overflow-x-auto gap-[4px] px-4"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }} // Hide scrollbar for cleaner look
      >
        {currentArchive.pages.map((page, idx) => {
          const isActive = idx === currentPageIndex
          return (
            <button
              key={page.index}
              onClick={() => setCurrentPageIndex(idx)}
              className="flex flex-col items-center justify-center shrink-0 w-[80px] group focus:outline-none"
            >
              <div
                className={`h-[100px] w-full relative flex items-center justify-center overflow-hidden transition-opacity ${isActive ? 'border-[2px] border-white opacity-100' : 'opacity-85 group-hover:opacity-100'}`}
              >
                <img
                  src={`comic://page?file=${encodeURIComponent(currentArchive.filePath)}&page=${page.index}`}
                  alt={`Thumbnail ${idx + 1}`}
                  className="max-w-full max-h-full object-contain"
                  loading="lazy"
                />
              </div>
              <span
                className={`text-[11px] mt-[4px] transition-colors ${isActive ? 'text-white' : 'text-[#8E8E93] group-hover:text-white'}`}
              >
                {idx + 1}
              </span>
            </button>
          )
        })}
      </div>

      {/* Status Bar */}
      <div className="h-[28px] bg-[#000000] shrink-0 flex items-center justify-between px-4 text-[12px] text-[#8E8E93]">
        <span>Time reading: {formatTime(readingTime)}</span>
        <span>
          Page: {currentPageIndex + 1} of {currentArchive.pages.length}
        </span>
      </div>
    </div>
  )
}
