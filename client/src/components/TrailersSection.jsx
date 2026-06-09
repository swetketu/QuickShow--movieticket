import React, { useEffect, useMemo, useState } from 'react'
import { PlayCircleIcon } from 'lucide-react'
import BlurCircle from './BlurCircle'
import TrailerPlayer from './TrailerPlayer'
import { useAppContext } from '../context/AppContext'
import { getTrailerList, getTrailerPoster } from '../lib/trailers'

const TrailersSection = () => {
  const { movies } = useAppContext()

  const trailers = useMemo(() => getTrailerList(movies).slice(0, 4), [movies])
  const [currentTrailer, setCurrentTrailer] = useState(trailers[0] ?? null)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => {
    if (!trailers.length) {
      setCurrentTrailer(null)
      setIsPlaying(false)
      return
    }

    setCurrentTrailer((previousTrailer) => {
      const matchingTrailer = trailers.find((trailer) => trailer.videoUrl === previousTrailer?.videoUrl)
      return matchingTrailer ?? trailers[0]
    })
  }, [trailers])

  const selectTrailer = (trailer) => {
    setCurrentTrailer(trailer)
    setIsPlaying(true)
  }

  return (
    <section className="site-shell overflow-hidden py-20">
      <div className="section-shell flex flex-col gap-4 text-left md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-lg font-medium text-gray-200">Trailer List</p>
          <p className="mt-2 max-w-2xl text-sm text-gray-400">
            Browse the latest previews and start playback right from the list.
          </p>
        </div>
        {currentTrailer && (
          <div className="rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm text-primary">
            Playing now: {currentTrailer.title}
          </div>
        )}
      </div>

      <div className="section-shell relative mt-6">
        <BlurCircle top="-100px" right="-100px" />
        <TrailerPlayer
          trailer={currentTrailer}
          isPlaying={isPlaying}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
        />
      </div>

      <div className="section-shell mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {trailers.map((trailer) => {
          const isActive = trailer.videoUrl === currentTrailer?.videoUrl

          return (
            <button
              key={trailer.id}
              type="button"
              className={`group relative overflow-hidden rounded-2xl border text-left transition duration-300 ${
                isActive
                  ? 'border-primary bg-primary/10 shadow-[0_0_0_1px_rgba(248,69,101,0.35)]'
                  : 'border-white/10 bg-white/5 hover:-translate-y-1 hover:border-white/20'
              }`}
              onClick={() => selectTrailer(trailer)}
            >
              <img
                src={getTrailerPoster(trailer)}
                alt={trailer.title}
                className="aspect-video w-full object-cover brightness-75 transition duration-300 group-hover:scale-[1.02]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
              <div className="absolute inset-0 flex items-center justify-center">
                <PlayCircleIcon strokeWidth={1.2} className="h-10 w-10 text-white md:h-12 md:w-12" />
              </div>
              <div className="absolute inset-x-0 bottom-0 p-4 text-left">
                <p className="font-semibold text-white">{trailer.title}</p>
                <p className="mt-1 text-sm text-gray-300">{trailer.subtitle}</p>
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default TrailersSection
