import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";

function SearchBar({ initialQuery = "" }) {
    const [query, setQuery] = useState(initialQuery);
    const navigate = useNavigate();

    const handleSubmit = (event) => {
        event.preventDefault();

        if (!query.trim()) {
            return;
        }

        navigate(
            `/search?q=${encodeURIComponent(query.trim())}`
        );
    };

    return (
        <form
            className="search-bar"
            onSubmit={handleSubmit}
        >
            <Search size={22} />

            <input
                type="search"
                aria-label="Search music"
                placeholder="Search songs, albums, or artists..."
                value={query}
                onChange={(event) =>
                    setQuery(event.target.value)
                }
                required
            />

            <button
                type="submit"
                className="primary-button"
            >
                Search
            </button>
        </form>
    );
}

export default SearchBar;