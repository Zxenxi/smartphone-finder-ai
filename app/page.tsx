// app/page.tsx
"use client";

import { useState } from "react";
import { SearchSection } from "@/components/SearchSection";
import { ResultsSection } from "@/components/ResultsSection";
import { CleanedDevice } from "@/lib/phoneData";

export default function Home() {
  const [results, setResults] = useState<CleanedDevice[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (searchQuery: string) => {
    if (!searchQuery) return;
    
    setIsLoading(true);
    setHasSearched(true);
    setResults([]); 

    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: searchQuery }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("API Error:", errorData.error);
        return; 
      }

      const data = await response.json();
      setResults(data);

    } catch (error) {
      console.error("Failed to fetch search results:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="container mx-auto px-4 py-12">
      <SearchSection onSearch={handleSearch} isLoading={isLoading} />
      <ResultsSection isLoading={isLoading} results={results} hasSearched={hasSearched} />
    </main>
  );
}