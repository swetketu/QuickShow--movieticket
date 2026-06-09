import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { dummyDateTimeData, dummyShowsData } from '../assets/assets'
import BlurCircle from '../components/BlurCircle'
import { Heart, PlayCircleIcon, StarsIcon } from 'lucide-react'
import DateSelect from '../components/DateSelect'
import MovieCard from '../components/MovieCard'
import Loading from '../components/Loading'
import TrailerPlayer from '../components/TrailerPlayer'
import toast from 'react-hot-toast'
import { useAppContext } from '../context/AppContext'
import timeFormat from '../lib/timeForamat'
import { getTrailerForMovie } from '../lib/trailers'

const MovieDetails = () => {

  const navigate = useNavigate()
  const {id} = useParams() 
  const [showData, setShowData] = useState(null) 

  const { axios, getToken, user, fetchFavouriteMovies, favouriteMovies, image_base_url, movies } = useAppContext()
  const getImageUrl = (path) => (path?.startsWith('http') ? path : `${image_base_url}${path ?? ''}`)

  const fallbackShowData =
    dummyShowsData.find((movie) => movie._id === id) &&
    {
      movie: dummyShowsData.find((movie) => movie._id === id),
      dateTime: dummyDateTimeData,
    }

  const getShow = async ()=> {
     try{
      const { data } = await axios.get(`/api/show/${id}`)
      if(data.success && data.movie) {
        setShowData(data)
        return
      }
      if (fallbackShowData) setShowData(fallbackShowData)
     } catch (error) {
      console.log(error)
      if (fallbackShowData) setShowData(fallbackShowData)
     }
  }

  const handleFavourite = async () => {
      try {
        if(!user) return toast.error("please login to proceed");

        const { data} = await axios.post('/api/user/update-favourite', {movieId: id}, {headers: {Authorization: `Bearer ${await getToken()}`}} )
        if(data.success) {
          await fetchFavouriteMovies()
          toast.success(data.message)
        }
      } catch (error) {
        console.error(error)
      }

  }

  useEffect(()=> {
    getShow()
  }, [id])

  const hasShowTimes = Object.keys(showData?.dateTime ?? {}).length > 0
  const relatedMovies = movies.filter((movie) => movie._id !== id).slice(0, 4)
  const movieTrailer = getTrailerForMovie(showData?.movie)
  const [isTrailerPlaying, setIsTrailerPlaying] = useState(false)

  const handleWatchTrailer = () => {
    if (!movieTrailer) {
      toast.error('Trailer is not available for this movie yet.')
      return
    }

    setIsTrailerPlaying(true)
    requestAnimationFrame(() => {
      document.getElementById('movie-trailer')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  return showData ? (
    <div className="page-shell pt-32 md:pt-40 pb-24">
      <div className = "section-shell relative mx-auto grid max-w-6xl gap-10 text-left lg:grid-cols-[minmax(260px,320px)_minmax(0,1fr)] lg:items-start">
        <BlurCircle top="-100px" left="-100px"/>

        <img
          src={getImageUrl(showData.movie.poster_path)}
          alt={showData.movie.title}
          className="mx-auto w-full max-w-sm rounded-2xl object-cover shadow-[0_24px_80px_rgba(0,0,0,0.45)] lg:mx-0"
        />

        <div className="flex flex-col gap-4">
          <p className="text-primary">{showData.movie.original_language?.toUpperCase() || 'ENGLISH'}</p>
          <h1 className="text-4xl font-semibold text-balance">{showData.movie.title}</h1>

          <div className="flex flex-wrap items-center gap-2 text-gray-300">
            <StarsIcon className="w-5 h-5 text-primary fill-primary"/> 
            <span>{showData.movie.vote_average.toFixed(1)} User Rating</span>
          </div>

          <p className="max-w-2xl text-sm leading-6 text-gray-400">{showData.movie.overview}</p>

          <p className="text-gray-300">
            {timeFormat(showData.movie.runtime)} . {showData.movie.genres.map(genre => genre.name).join(", ")} . 
            {' '}{showData.movie.release_date.split("-")[0]}
          </p>

          <div className='flex flex-wrap items-center gap-4 pt-2'>
            <button
              onClick={handleWatchTrailer}
              className = 'flex items-center gap-2 px-7 py-3 text-sm bg-gray-800 hover:bg-gray-900 transition rounded-md font-medium cursor-pointer active:scale-95'
            >
              <PlayCircleIcon className='w-5 h-5' />
              Watch Trailer
            </button>
            {hasShowTimes ? (
              <a href="#dateSelect" className="px-10 py-3 text-sm bg-primary hover:bg-primary-dull transition rounded-md font-medium cursor-pointer active:scale-95">Buy Tickets</a>
            ) : (
              <span className="px-10 py-3 text-sm bg-primary/20 text-gray-300 rounded-md font-medium">
                Showtimes Coming Soon
              </span>
            )}
            <button onClick= {handleFavourite} className = "rounded-full bg-white/10 p-2.5 transition cursor-pointer active:scale-95 hover:bg-white/15">
              <Heart className={`w-5 h-5 ${favouriteMovies.find(movie=>  movie._id === id) ? 'fill-primary text-primary' : ""}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="section-shell mt-16">
      <p className="text-lg font-medium">Your Favourite Cast</p>
      <div className="overflow-x-auto no-scrollbar mt-8 pb-4">
        <div className='flex w-max items-center gap-4 px-1'>
          {showData.movie.casts.slice(0,12).map((cast, index)=> (
            <div key={index} className="w-20 text-center">
              <img src={getImageUrl(cast.profile_path)} alt="" className="rounded-full h-20 md:h-20 aspect-square object-cover"/>
              <p className="font-medium text-xs mt-3">{cast.name}</p>
            </div>
          ))}
        </div>
      </div>
      </div>

      {movieTrailer && (
        <div id="movie-trailer" className="section-shell mt-16 scroll-mt-28">
          <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-lg font-medium">Trailer</p>
              <p className="text-sm text-gray-400">{movieTrailer.title}</p>
            </div>
            <p className="text-sm text-gray-400">{movieTrailer.subtitle}</p>
          </div>
          <TrailerPlayer
            trailer={movieTrailer}
            isPlaying={isTrailerPlaying}
            onPlay={() => setIsTrailerPlaying(true)}
            onPause={() => setIsTrailerPlaying(false)}
            onEnded={() => setIsTrailerPlaying(false)}
          />
        </div>
      )}

      <div className="section-shell">
        {hasShowTimes ? (
          <DateSelect dateTime={showData.dateTime} id={id}/>
        ) : (
          <div className="pt-20">
            <div className="rounded-lg border border-primary/20 bg-primary/10 p-8 text-center text-gray-300">
            No showtimes have been added for this movie yet.
            </div>
          </div>
        )}
      </div>

      <div className="section-shell mt-20">
      <p className ='text-lg font-medium mb-8'>You May Also Like</p>
      <div className='grid gap-8 sm:grid-cols-2 xl:grid-cols-4'>
        {relatedMovies.map((movie, index)=> (
          <MovieCard key={index} movie={movie}/>
        ))}
      </div>
      <div className ="flex justify-center mt-20">
        <button onClick={()=> {navigate('/movies'); scrollTo(0,0)}} className='px-10 py-3 text-sm bg-primary hover:bg-primary-dull transition rounded-md 
        font-medium cursor-pointer'>Show More</button>
      </div>
      </div>

    </div>
  ) : <Loading />
}

export default MovieDetails
