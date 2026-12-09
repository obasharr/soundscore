import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

import SearchBar from "../components/SearchBar";
import MusicCard from "../components/MusicCard";

import api from "../services/api";

function Search() {
    const [searchParams] = useSearchParams();

    const [type, setType] = useState("all");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const query = searchParams.get("q") || "";

    useEffect(() => {
        const controller = new AbortController();

        const searchMusic = async () => {
            if (!query.trim()) {
                setResults([]);
                setError("");
                setLoading(false);
                return;
            }

            setLoading(true);
            setError("");
            setResults([]);

            try {
                const response = await api.get(
                    "/music/search",
                    {
                        params: {
                            q: query,
                            type
                        },
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setResults(response.data.results);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to search music."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        searchMusic();

        return () => controller.abort();
    }, [query, type]);

    return (
        <div className="search-page">
            <h1>Search Music</h1>

            <SearchBar
                key={query}
                initialQuery={query}
            />

            <div className="search-filters">
                {["all", "song", "album"].map((option) => (
                    <button
                        key={option}
                        className={
                            type === option ? "active" : ""
                        }
                        onClick={() => setType(option)}
                    >
                        {option === "all"
                            ? "All"
                            : option === "song"
                                ? "Songs"
                                : "Albums"}
                    </button>
                ))}
            </div>

            {query ? (
                <h2>Results for "{query}"</h2>
            ) : (
                <p>
                    Search for a song, album, or artist
                    to get started.
                </p>
            )}

            {loading && <p>Searching music...</p>}

            {error && (
                <p className="error-message">{error}</p>
            )}

            {!loading && !error && query && (
                <>
                    <p>{results.length} results found</p>

                    {results.length === 0 ? (
                        <p>No matching music found.</p>
                    ) : (
                        <div className="music-grid">
                            {results.map((music) => (
                                <MusicCard
                                    key={`${music.type}-${music.externalId}`}
                                    music={music}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default Search;