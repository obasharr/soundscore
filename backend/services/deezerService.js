const axios = require("axios");

const makeRequest = async (endpoint, params = {}) => {
    const response = await axios.get(
        `${process.env.DEEZER_URL}/${endpoint}`,
        {
            params,
            timeout: 10000
        }
    );

    if (response.data.error) {
        const error = new Error(
            response.data.error.message || "Deezer API error"
        );

        error.deezerCode = response.data.error.code;

        throw error;
    }

    return response.data;
};

const formatSong = (song) => {
    return {
        externalId: String(song.id),
        title: song.title,
        artist: song.artist?.name || "Unknown Artist",
        type: "song",
        releaseDate: song.release_date || null,
        coverArtUrl:
            song.album?.cover_big ||
            song.album?.cover_medium ||
            null
    };
};

const formatAlbum = (album) => {
    return {
        externalId: String(album.id),
        title: album.title,
        artist: album.artist?.name || "Unknown Artist",
        type: "album",
        releaseDate: album.release_date || null,
        coverArtUrl:
            album.cover_big ||
            album.cover_medium ||
            null
    };
};

const searchSongs = async (query) => {
    const data = await makeRequest("search/track", {
        q: query,
        order: "RANKING",
        limit: 30
    });

    return (data.data || []).map(formatSong);
};

const searchAlbums = async (query) => {
    const data = await makeRequest("search/album", {
        q: query,
        limit: 50
    });

    return (data.data || [])
        .filter(album => album.record_type === "album")
        .slice(0, 30)
        .map(formatAlbum);
};

const getSongById = async (id) => {
    const data = await makeRequest(`track/${id}`);

    return formatSong(data);
};

const getAlbumById = async (id) => {
    const data = await makeRequest(`album/${id}`);

    return formatAlbum(data);
};

module.exports = {
    searchSongs,
    searchAlbums,
    getSongById,
    getAlbumById
};