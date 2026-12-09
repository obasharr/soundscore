import { useState, useEffect } from "react";

import SearchBar from "../components/SearchBar";
import MusicCard from "../components/MusicCard";

import api from "../services/api";

function Home() {
    const [music, setMusic] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const controller = new AbortController();

        const loadTopRatedMusic = async () => {
            try {
                const response = await api.get(
                    "/music/top-rated",
                    { signal: controller.signal }
                );

                if (!controller.signal.aborted) {
                    setMusic(response.data.results);
                }
            } catch (error) {
                if (!controller.signal.aborted) {
                    setError(
                        error.response?.data?.message ||
                        "Unable to load top rated music."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadTopRatedMusic();

        return () => controller.abort();
    }, []);

    return (
        <div className="home-page">
            <section className="hero">
                <h1>Your Music. Your Opinion.</h1>

                <p>
                    Discover new music, rate your favorite
                    songs and albums, and share your
                    thoughts with other music fans.
                </p>

                <SearchBar />
            </section>

            <section>
                <h2>Top Rated Music</h2>

                {loading && <p>Loading music...</p>}

                {error && (
                    <p className="error-message">{error}</p>
                )}

                {!loading && !error && (
                    music.length === 0 ? (
                        <p>
                            No music has been reviewed yet.
                            Search for your favorite music
                            and be the first to leave a review!
                        </p>
                    ) : (
                        <div className="music-grid">
                            {music.map((item) => (
                                <MusicCard
                                    key={`${item.type}-${item.externalId}`}
                                    music={item}
                                />
                            ))}
                        </div>
                    )
                )}
            </section>
        </div>
    );
}

export default Home;