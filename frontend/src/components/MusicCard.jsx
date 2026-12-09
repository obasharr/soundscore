import { Link } from "react-router-dom";
import { Music, Star } from "lucide-react";

function MusicCard({ music }) {
    return (
        <Link
            to={`/music/${music.type}/${music.externalId}`}
            className="music-card"
        >
            {music.coverArtUrl ? (
                <img
                    src={music.coverArtUrl}
                    alt={`${music.title} cover`}
                    className="music-cover"
                    loading="lazy"
                />
            ) : (
                <div className="music-cover placeholder-cover">
                    <Music size={48} />
                </div>
            )}

            <div className="music-card-info">
                <h3>{music.title}</h3>
                <p>{music.artist}</p>

                <div className="music-card-bottom">
                    <span className="music-type">
                        {music.type}
                    </span>

                    {music.averageRating != null && (
                        <span className="music-rating">
                            <Star size={16} />
                            {music.averageRating.toFixed(1)}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
}

export default MusicCard;