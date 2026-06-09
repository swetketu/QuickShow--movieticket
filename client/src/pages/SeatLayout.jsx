import React, {useEffect, useState} from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Loading from '../components/Loading'
import { ArrowRightIcon, ClockIcon } from 'lucide-react'
import isoTimeFormat from '../lib/isoTimeFormat'
import { useAppContext } from '../context/AppContext'
import { assets } from '../assets/assets'
import BlurCircle from '../components/BlurCircle'
import toast from 'react-hot-toast'

const SeatLayout = () => {

    const groupRows = [["A", "B"], ["C", "D"], ["E", "F"],["G", "H"], ["I", "J"]]


    const {id, date} = useParams()
    const [selectedSeats, setSelectedSeats] = useState([])
    const [selectedTime, setSelectedTime] = useState(null)
    const [show, setShow] = useState(null)
    const [occupiedSeats, setOccupiedSeats] = useState([])

    const navigate = useNavigate()

    const { axios, getToken, user} = useAppContext();

    const getShow = async () => {
        try {
            const { data } = await axios.get(`/api/show/${id}`)
            if(data.success) {
                setShow(data)
            }
        } catch (error) {
            console.error(error)
        }
    }

    const handleSeatClick = (seatId) => {
        if(!selectedTime) {
           return toast.error("Please select time first")
        }
        if(!selectedSeats.includes(seatId) && selectedSeats.length > 4) {
            return toast.error("You can only select 5 seats")
        }

        if(occupiedSeats.includes(seatId)) {
            return toast.error('This seat is already booked')
        }
        setSelectedSeats(prev =>
            prev.includes(seatId) ? prev.filter(seat => seat !== seatId) : [...prev, seatId]
        )

    }

    const renderSeats = (row, count=9)=> {
        return <div key={row} className='flex gap-2 mt-2'>
            <div className="flex flex-wrap items-center justify-center gap-2">
                {Array.from({length: count}, (_, i) => {
                    const seatId = `${row}${i+1}`;
                    return (
                        <button key={seatId} onClick={() => handleSeatClick(seatId)} 
                        className={`h-8 w-8 rounded border-primary/60 
                        cursor-pointer ${selectedSeats.includes(seatId) 
                        && "bg-primary text-white"} ${occupiedSeats.includes(seatId) && "opacity-50"}`}>
                            {seatId}
                        </button>
                    )
                })}
            </div>
        </div>
    }

    const getOccupiedSeats = async () => {
        try {
            const { data } = await axios.get(`/api/booking/occupied-seats/${selectedTime.showId}`) 
            if(data.success) {
                setOccupiedSeats(Object.keys(data.occupiedSeats || {}))
            } else {
                toast.error(data.message)
            }
        } catch (error) {
            console.error(error)
        }
    }

    const bookTickets = async ()=>{
        try {
            if(!user) return toast.error('Please login to proceed')
            if(!selectedTime || !selectedSeats.length) return toast.error('Please select a time and seats');

            const { data} = await axios.post('/api/booking/create', {
                showId: selectedTime.showId,
                seats: selectedSeats,
            }, {headers: { Authorization: `Bearer ${await getToken()}`}});
            if(data.success) {
                toast.success('Booking created successfully')
                navigate('/my-bookings')
            } else {
                toast.error(data.message)
            }
        } catch(error) {
            toast.error(error.message)
        }
    }

    useEffect(() => {
        getShow()
    }, [])

    useEffect(() => {
        if(selectedTime) {
            getOccupiedSeats()
        }
    }, [selectedTime])


  return show ? (
    <div className="page-shell pt-32 md:pt-40 pb-24">
        <div className="section-shell grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
        <div className="h-max w-full rounded-2xl border border-primary/20 bg-primary/10 py-8 text-left lg:sticky lg:top-28">
            <p className='text-lg font-semibold px-6'>Available Timings</p>
            <div className="mt-5 space-y-1">
                {(show.dateTime?.[date] || []).map((item) => (
                    <div
                        key={item.showId}
                        onClick={() => setSelectedTime(item)}
                        className={`flex w-full items-center gap-2 px-6 py-3 cursor-pointer transition ${
                            selectedTime?.showId === item.showId
                                ? "bg-primary text-white"
                                : "hover:bg-primary/20"
                        }`}
                    >
                        <ClockIcon className="w-4 h-4"/>
                        <p className='text-sm'>{isoTimeFormat(item.time)}</p>
                    </div>
                ))}
            </div>
        </div>

        <div className ='relative flex flex-col items-center rounded-[2rem] border border-white/10 bg-white/5 px-4 py-8 text-center md:px-8'>
                <BlurCircle top="-100px" left ="-100px"/>
                <BlurCircle top="0" left ="0"/>
                <h1 className='text-2xl font-semibold mb-4 text-center'>Select Your Seat</h1>
                <img src={assets.screenImage} alt="screen" className="w-full max-w-3xl" />
                <p className='text-gray-400 text-sm mb-6'>SCREEN SIDE</p>

                <div className='flex flex-col items-center mt-10 text-gray-300'>
                    <div className='grid grid-cols-2 md:grid-cols-1 gap-8 md:gap-2 mb-6'>
                        {groupRows[0].map(row => renderSeats(row))}
                    </div>
                    <div className ='grid grid-cols-2 gap-11'>
                    {groupRows.slice(1).map((group, idx) =>(
                        <div key={idx}>
                            {group.map(row => renderSeats(row))}
                        </div>
                    ))}

                </div>
                </div>
                <button onClick={bookTickets} className ='flex items-center gap-1 mt-20
                 px-10 py-3 text-sm bg-primary hover:bg-primary-dull transition
                 rounded-full font-medium cursor-pointer active:scale-95'>
                    Proceed To Checkout
                    <ArrowRightIcon strokeWidth={3} className ="w-4 h-4"/>
                </button>
        </div>
        </div>

    </div>
  ) : (
    <Loading />
  )
}

export default SeatLayout
