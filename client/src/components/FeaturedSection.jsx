import { ArrowRight } from 'lucide-react'
import React from 'react'
import { useNavigate } from 'react-router-dom'
import BlurCircle from './BlurCircle'
import MovieCard from './MovieCard'
import { useAppContext } from '../context/AppContext'


const FeaturedSection = () => {

    const navigate = useNavigate()
    const { movies } = useAppContext()
  return (
    <section className="site-shell overflow-hidden">
        <div className="section-shell relative flex flex-col items-start gap-3 pt-20 pb-10 md:flex-row md:items-center md:justify-between">
            <BlurCircle top='0' right='-80px' />
            <p className='text-gray-300 font-medium text-lg'>Now Showing</p>
            <button onClick={()=> navigate('/movies')} className='group flex items-center gap-2 text-sm text-gray-300'>View All 
                <ArrowRight className="group-hover:translate-x-0.5 transition w-4.5 h-4.5"></ArrowRight>
            </button>
        </div>
        <div className = 'section-shell mt-8 grid gap-8 sm:grid-cols-2 xl:grid-cols-4'> 
            {movies.slice(0,4).map((movie) => (
                <MovieCard key={movie._id} movie={movie} />
            ))}
        </div>

        <div className='section-shell flex justify-center mt-20'>
            <button onClick={()=> {navigate('/movies'); scrollTo(0, 0)}}
                className="px-10 py-3 text-sm bg-primary hover:bg-primary-dull transition 
                rounded-md font-medium cursor-pointer">Show More</button>

        </div>
    </section>
  )
}

export default FeaturedSection
