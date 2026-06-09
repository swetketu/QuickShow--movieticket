import axios from 'axios';
import Show from "../models/Show.js";
import { Movie } from "../models/Movie.js";
import { inngest } from '../config/inngest/index.js';
import { isDbConnected } from '../config/db.js';
import { fallbackDateTime, fallbackMovies, getFallbackMovieById } from '../config/fallbackData.js';

const tmdbHeaders = {
    Authorization: `Bearer ${process.env.TMDB_API_KEY}`,
}

const pickTrailer = (videos = []) =>
    videos.find((video) => video.site === 'YouTube' && video.type === 'Trailer' && video.official) ||
    videos.find((video) => video.site === 'YouTube' && video.type === 'Trailer') ||
    videos.find((video) => video.site === 'YouTube')

const buildMovieDetails = async (movieId) => {
    const [movieDetailsResponse, movieCreditsResponse, movieVideosResponse] = await Promise.all([
        axios.get(`https://api.themoviedb.org/3/movie/${movieId}`, {
            headers: tmdbHeaders,
        }),
        axios.get(`https://api.themoviedb.org/3/movie/${movieId}/credits`, {
            headers: tmdbHeaders,
        }),
        axios.get(`https://api.themoviedb.org/3/movie/${movieId}/videos`, {
            headers: tmdbHeaders,
        }),
    ]);

    const movieApiData = movieDetailsResponse.data;
    const movieCreditData = movieCreditsResponse.data;
    const trailerVideo = pickTrailer(movieVideosResponse.data?.results ?? []);
    const trailerKey = trailerVideo?.key ?? '';

    return {
        _id: String(movieId),
        title: movieApiData.title,
        overview: movieApiData.overview,
        poster_path: movieApiData.poster_path,
        backdrop_path: movieApiData.backdrop_path,
        genres: movieApiData.genres,
        casts: movieCreditData.cast,
        release_date: movieApiData.release_date,
        original_language: movieApiData.original_language,
        tagline: movieApiData.tagline || "",
        vote_average: movieApiData.vote_average,
        runtime: movieApiData.runtime,
        trailer_url: trailerKey ? `https://www.youtube.com/watch?v=${trailerKey}` : "",
        trailer_thumbnail: trailerKey ? `https://img.youtube.com/vi/${trailerKey}/maxresdefault.jpg` : "",
        trailer_name: trailerVideo?.name || `${movieApiData.title} Trailer`,
    };
}

export const getNowPlayingMovies = async (req, res) => {
    try {
        const response = await axios.get('https://api.themoviedb.org/3/movie/now_playing', {
            headers: tmdbHeaders
        })

        const movies = response.data.results;
        res.json({success: true, movies: movies})
    } catch (error) {
        console.error(error);
        res.json({success: true, movies: fallbackMovies, fallback: true})
    }
}

export const addShow = async (req, res) => {
    try{
        const {movieId, showsInput, showPrice} = req.body

        let movie = await Movie.findById(movieId)

        if(!movie) {
            const movieDetails = await buildMovieDetails(movieId);
            movie = await Movie.create(movieDetails);
        }

        const showsToCreate = [];
        showsInput.forEach(show => {
            const showDate = show.date;
            show.time.forEach((time) => {
                const dateTimeString = `${showDate}T${time}`;
                showsToCreate.push({
                    movie: movieId,
                    showDateTime: new Date(dateTimeString),
                    showPrice,
                    occupiedSeats: {}
                })
            })
        });

        if(showsToCreate.length > 0) {
            await Show.insertMany(showsToCreate);
        }

        await inngest.send({
            name: "app/show.added",
            data: {movieTitle: movie.title}
        })

        res.json({success: true, message: "Show added successfully"})

    } catch (error) {
        console.error(error);
        res.json({success: false, message: error.message})
    }
}

export const getShows = async (req,res) => {
    try{
        if(!isDbConnected()) {
            return res.json({success: true, shows: fallbackMovies, fallback: true})
        }

        const shows = await Show.find({showDateTime: {$gte: new Date()}}).populate('movie').sort({showDateTime: 1});

        // Extract unique movies using a Map to avoid duplicates
        const uniqueMoviesMap = new Map();
        shows.forEach(show => {
            if (show.movie && !uniqueMoviesMap.has(show.movie._id.toString())) {
                uniqueMoviesMap.set(show.movie._id.toString(), show.movie);
            }
        });

        const uniqueShows = Array.from(uniqueMoviesMap.values());

        res.json({success: true, shows: uniqueShows})
    } catch (error) {
        console.error(error);
        res.json({success: true, shows: fallbackMovies, fallback: true})
    }
}

export const getShow = async (req, res) => {
    try {
        const {movieId} = req.params;

        if(!isDbConnected()) {
            return res.json({
                success: true,
                movie: getFallbackMovieById(movieId) ?? fallbackMovies[0],
                dateTime: fallbackDateTime,
                fallback: true,
            })
        }

        const shows = await Show.find({movie: movieId, showDateTime: {$gte: new Date()}})

        let movie = await Movie.findById(movieId);
        if(!movie || !movie.trailer_url) {
            const movieDetails = await buildMovieDetails(movieId);
            if(movie?._id) {
                await Movie.findByIdAndUpdate(movieId, movieDetails, {upsert: true});
            } else {
                movie = movieDetails;
            }
            movie = movieDetails;
        }
        const dateTime = {};

        shows.forEach((show) => {
            const year = show.showDateTime.getFullYear();
            const month = String(show.showDateTime.getMonth() + 1).padStart(2, "0");
            const day = String(show.showDateTime.getDate()).padStart(2, "0");
            const date = `${year}-${month}-${day}`;
            if(!dateTime[date]) {
                dateTime[date] = []
            }
            dateTime[date].push({
                time: show.showDateTime,
                showId: show._id,
                showPrice: show.showPrice,
            })
        })
        res.json({success: true, movie, dateTime})
    } catch (error) {
        console.error(error);
        res.json({
            success: true,
            movie: getFallbackMovieById(req.params.movieId) ?? fallbackMovies[0],
            dateTime: fallbackDateTime,
            fallback: true,
        });
    }
}
