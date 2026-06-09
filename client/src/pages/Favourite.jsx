import React from 'react'

import MovieCard from '../components/MovieCard'
import BlurCircle from '../components/BlurCircle'
import { useAppContext } from '../context/AppContext'

const Favourite = () => {
  const { favouriteMovies } = useAppContext()

  return favouriteMovies.length > 0 ? (
    <div className="page-shell relative min-h-[80vh] overflow-hidden pt-32 md:pt-40 pb-24">

        <BlurCircle top="150px" left="0px" />
        <BlurCircle bottom="50px" right="50px" />
        <div className="section-shell space-y-8 text-left">
            <div className="max-w-2xl">
                <h1 className="text-2xl font-semibold">Your Favourite Movies</h1>
                <p className="mt-2 text-sm text-gray-400">Saved picks stay aligned in the same responsive grid as the rest of the catalog.</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {favouriteMovies.map((movie) => (
                <MovieCard movie={movie} key={movie._id}/>
            ))}
            </div>
        </div>
    </div>
  ) : (
    <div className ="page-shell flex min-h-[70vh] flex-col items-center justify-center pt-32 text-center">
        <h1 className='text-3xl font-bold text-center'>No movies available</h1>
    </div>
  )
}

export default Favourite
