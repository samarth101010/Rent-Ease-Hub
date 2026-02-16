import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/listings?q=${encodeURIComponent(query)}`);
  };

  return (
    <form
      onSubmit={handleSearch}
      className="flex w-full max-w-2xl flex-col gap-2 rounded-2xl bg-card p-2 shadow-elevated sm:flex-row sm:items-center"
    >
      <div className="relative flex-1">
        <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by location, property, or vehicle..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border-0 bg-transparent pl-10 shadow-none focus-visible:ring-0"
        />
      </div>
      <Button type="submit" className="gap-2 rounded-xl px-6">
        <Search className="h-4 w-4" />
        Search
      </Button>
    </form>
  );
};

export default SearchBar;
