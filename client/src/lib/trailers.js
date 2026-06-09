import { dummyTrailers } from '../assets/assets'

const normalizeTitle = (value = '') =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const extractYouTubeId = (url = '') => {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  )

  return match?.[1] ?? ''
}

const toThumbnailUrl = (videoUrl, fallbackImage = '') => {
  const youtubeId = extractYouTubeId(videoUrl)
  return youtubeId ? `https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg` : fallbackImage
}

const fallbackTrailerTitles = [
  'Featured Trailer',
  'Action Spotlight',
  'Coming Soon Preview',
  'Editor Pick',
]

const buildFallbackTrailer = (trailer, index) => ({
  id: `featured-trailer-${index + 1}`,
  title: trailer.title ?? fallbackTrailerTitles[index] ?? `Featured Trailer ${index + 1}`,
  subtitle: 'Hand-picked trailer',
  image: trailer.image,
  videoUrl: trailer.videoUrl,
})

export const getTrailerForMovie = (movie) => {
  if (!movie) return null

  const videoUrl = movie.trailer_url ?? movie.trailerUrl ?? movie.videoUrl ?? ''
  if (!videoUrl) return null

  const posterImage =
    movie.trailer_thumbnail ?? movie.trailerThumbnail ?? movie.backdrop_path ?? movie.poster_path ?? ''
  const genres = Array.isArray(movie.genres)
    ? movie.genres.slice(0, 2).map((genre) => genre.name).join(' | ')
    : ''

  return {
    id: String(movie._id ?? movie.id ?? normalizeTitle(movie.title ?? 'trailer')),
    title: movie.trailer_name || `${movie.title ?? 'Movie'} Trailer`,
    subtitle: genres || movie.tagline || 'Now showing',
    image: posterImage,
    videoUrl,
  }
}

export const getTrailerList = (movies = []) => {
  const movieTrailers = movies
    .map((movie) => getTrailerForMovie(movie))
    .filter(Boolean)
    .filter(
      (trailer, index, allTrailers) =>
        allTrailers.findIndex((item) => item.videoUrl === trailer.videoUrl) === index,
    )

  if (movieTrailers.length > 0) {
    return movieTrailers
  }

  return dummyTrailers.map((trailer, index) => buildFallbackTrailer(trailer, index))
}

export const getTrailerPoster = (trailer) =>
  toThumbnailUrl(trailer?.videoUrl, trailer?.image ?? '')
