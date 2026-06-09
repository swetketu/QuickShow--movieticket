import axios from 'axios'
import { useAuth, useUser } from '@clerk/clerk-react'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { dummyShowsData } from '../assets/assets'

const baseURL = import.meta.env.VITE_BASE_URL || import.meta.env.VITE_bASE_URL || 'http://localhost:3000';
axios.defaults.baseURL = baseURL;

const tmdbGenreMap = {
  12: 'Adventure',
  14: 'Fantasy',
  16: 'Animation',
  18: 'Drama',
  27: 'Horror',
  28: 'Action',
  35: 'Comedy',
  36: 'History',
  37: 'Western',
  53: 'Thriller',
  80: 'Crime',
  99: 'Documentary',
  878: 'Science Fiction',
  9648: 'Mystery',
  10402: 'Music',
  10749: 'Romance',
  10751: 'Family',
  10752: 'War',
  10770: 'TV Movie',
}

const normalizeMovie = (movie) => ({
  _id: String(movie._id ?? movie.id),
  title: movie.title ?? '',
  overview: movie.overview ?? '',
  poster_path: movie.poster_path ?? '',
  backdrop_path: movie.backdrop_path ?? movie.poster_path ?? '',
  release_date: movie.release_date ?? '',
  original_language: movie.original_language ?? '',
  tagline: movie.tagline ?? '',
  genres: Array.isArray(movie.genres)
    ? movie.genres
    : (movie.genre_ids ?? []).map((genreId) => ({
        id: genreId,
        name: tmdbGenreMap[genreId] ?? 'Unknown',
      })),
  casts: movie.casts ?? [],
  vote_average: Number(movie.vote_average ?? 0),
  runtime: Number(movie.runtime ?? 0),
  trailer_url: movie.trailer_url ?? movie.trailerUrl ?? '',
  trailer_thumbnail: movie.trailer_thumbnail ?? movie.trailerThumbnail ?? '',
  trailer_name: movie.trailer_name ?? '',
})

const fallbackMovies = dummyShowsData.map(normalizeMovie)

export const AppContext = createContext(null)

export const AppProvider = ({ children }) => {
  const [isAdmin, setIsAdmin] = useState(false)
  const [shows, setShows] = useState([])
  const [nowPlayingMovies, setNowPlayingMovies] = useState(fallbackMovies)
  const [favouriteMovies, setFavouriteMovies] = useState([])

  const image_base_url =
    import.meta.env.VITE_TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p/original'

  const { user } = useUser()
  const { getToken } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const fetchIsAdmin = async () => {
    try {
      const { data } = await axios.get('/api/admin/is-admin', {
        headers: { Authorization: `Bearer ${await getToken()}` },
      })

      setIsAdmin(Boolean(data?.isAdmin))
      if (!data?.isAdmin && location.pathname.startsWith('/admin')) {
        navigate('/')
        toast.error('You are not authorized to access this page')
      }
    } catch (error) {
      console.error(error)
      toast.error('Unable to verify admin access.')
    }
  }

  const fetchShows = async () => {
    try {
      const { data } = await axios.get('/api/show/all')
      if (data.success) {
        setShows((data.shows ?? []).map(normalizeMovie))
      } else {
        setShows([])
      }
    } catch (error) {
      console.error(error)
      setShows([])
    }
  }

  const fetchNowPlayingMovies = async () => {
    try {
      const { data } = await axios.get('/api/show/now-playing')
      if (data.success) {
        setNowPlayingMovies((data.movies ?? []).map(normalizeMovie))
      }
    } catch (error) {
      console.error(error)
      setNowPlayingMovies(fallbackMovies)
    }
  }

  const fetchFavouriteMovies = async () => {
    try {
      const { data } = await axios.get('/api/user/favourite', {
        headers: { Authorization: `Bearer ${await getToken()}` },
      })

      if (data.success) {
        setFavouriteMovies(data.movies ?? [])
      } else {
        toast.error(data.message)
      }
    } catch (error) {
      console.error(error)
      toast.error('Unable to load favourite movies.')
    }
  }

  useEffect(() => {
    fetchShows()
    fetchNowPlayingMovies()
  }, [])

  useEffect(() => {
    if (!user) return
    fetchIsAdmin()
    fetchFavouriteMovies()
  }, [user])

  const movies = useMemo(
    () => (shows.length > 0 ? shows : nowPlayingMovies),
    [shows, nowPlayingMovies],
  )

  const value = useMemo(
    () => ({
      axios,
      fetchIsAdmin,
      user,
      getToken,
      navigate,
      isAdmin,
      shows,
      movies,
      fetchShows,
      fetchNowPlayingMovies,
      favouriteMovies,
      fetchFavouriteMovies,
      image_base_url,
    }),
    [user, getToken, navigate, isAdmin, shows, movies, favouriteMovies, image_base_url],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useAppContext = () => useContext(AppContext)
