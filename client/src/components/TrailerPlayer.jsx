import React from 'react'
import ReactPlayer from 'react-player'

const TrailerPlayer = ({ trailer, isPlaying, onPlay, onPause, onEnded }) => {
  if (!trailer?.videoUrl) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-3xl border border-white/10 bg-black/40 px-6 text-center text-sm text-gray-400">
        Trailer unavailable for this selection.
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-black/40 shadow-[0_24px_80px_rgba(0,0,0,0.45)]">
      <div className="aspect-video w-full bg-black">
        <ReactPlayer
          key={trailer.videoUrl}
          src={trailer.videoUrl}
          controls
          playing={isPlaying}
          playsInline
          onPlay={onPlay}
          onPause={onPause}
          onEnded={onEnded}
          width="100%"
          height="100%"
          style={{ width: '100%', height: '100%', aspectRatio: '16 / 9' }}
          className="react-player"
          config={{ youtube: { playerVars: { rel: 0, modestbranding: 1 } } }}
        />
      </div>
    </div>
  )
}

export default TrailerPlayer
