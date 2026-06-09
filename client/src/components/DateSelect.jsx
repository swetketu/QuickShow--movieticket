import React, { useState } from 'react'
import BlurCircle from './BlurCircle'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'

const DateSelect = ({dateTime, id}) => {
    const navigate = useNavigate();

    const [selected, setSelected] = useState(null)

    const onBookHandler = ()=> {
        if(!selected) {
            return toast('Please select a date')
        }
        navigate(`/movies/${id}/${selected}`)
        scrollTo(0,0)

    }
  return (
    <div id='dateSelect' className='pt-30'>
        <div className="relative flex flex-col gap-8 rounded-2xl border border-primary/20 bg-primary/10 p-6 md:flex-row md:items-center md:justify-between md:p-8">
            <BlurCircle top="-100px" left="-100px"/> 
            <BlurCircle top="-100px" right="0px"/>
            <div className="max-w-3xl">
                <p className="text-lg font-semibold">Choose Date</p>
                <div className="mt-5 flex items-start gap-4 text-sm">
                    <ChevronLeftIcon width={28} className="mt-3 hidden text-gray-400 md:block"/>
                    <div className='grid grid-cols-3 gap-3 sm:grid-cols-4 lg:flex lg:flex-wrap'>
                        {Object.keys(dateTime).map((date) => (
                            <button onClick={()=> setSelected(date)} key={date} className={`flex flex-col items-center justify-center h-14 w-14 
                            aspect-square rounded-full cursor-pointer transition ${selected === date ? "bg-primary text-white" : "border border-primary/40 text-gray-300 hover:border-primary hover:text-white"}`}>
                                <span>{new Date(date).getDate()}</span>
                                <span>{new Date(date).toLocaleDateString("en-US", {month:"short"})}</span>
                            </button>
                        ))}
                    </div>
                    <ChevronRightIcon width={28} className="mt-3 hidden text-gray-400 md:block"/>
                </div>
            </div>
            <button onClick={onBookHandler} className="self-start bg-primary text-white px-8 py-2 md:self-end
             rounded hover:bg-primary/90 transition-all cursor-pointer">Book Now</button>
        </div>
    </div>
  )
}

export default DateSelect
