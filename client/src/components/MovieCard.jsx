import { StarIcon } from 'lucide-react'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import timeFormat from '../lib/timeForamat'
import { useAppContext } from '../context/AppContext'

const MovieCard = ({ movie }) => {

    const navigate = useNavigate()
    const { image_base_url } = useAppContext()
    const getImageUrl = (path) => (path?.startsWith('http') ? path : `${image_base_url}${path ?? ''}`)
    const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'TBA'
    const genreNames = Array.isArray(movie.genres)
        ? movie.genres.slice(0, 2).map((genre) => genre.name).join(" | ")
        : ''

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-3 transition duration-300 hover:-translate-y-1">
        <img onClick={()=> {navigate(`/movies/${movie._id}`); scrollTo(0, 0)}}
        src={getImageUrl(movie.backdrop_path)} alt="" className="rounded-lg h-52 w-full object-cover 
        object-right-bottom cursor-pointer"/>

        <p className="font-semibold mt-2 truncate">{movie.title}</p>
        <p className="text-sm text-gray-400 mt-2">
            {releaseYear} . {genreNames || 'Coming Soon'} . {timeFormat(movie.runtime ?? 0)}
        </p>

        <div className="mt-4 flex items-center justify-between gap-4 pb-3">
            <button onClick={()=> {navigate(`/movies/${movie._id}`); scrollTo(0, 0)}}
            className='px-4 py-2 text-xs bg-primary hover:bg-primary-dull 
            transition rounded-full font-medium cursor-pointer'>Buy Tickets</button>
            <p className="flex items-center gap-1 text-sm font-medium">
                <StarIcon className="w-4 h-4 text-primary fill-primary"/>
                {Number(movie.vote_average ?? 0).toFixed(1)}
            </p>
        </div>
    </div>
  )
}

export default MovieCard
