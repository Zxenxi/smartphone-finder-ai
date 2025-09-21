"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface SearchSectionProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

export function SearchSection({ onSearch, isLoading }: SearchSectionProps) {
  const [query, setQuery] = useState("");

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="text-center py-10"
    >
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
        Find Your Next Smartphone
      </h1>
      <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
        Describe what you're looking for, and let AI find the perfect match for you.
      </p>
      <form 
        onSubmit={handleFormSubmit}
        className="flex w-full max-w-lg mx-auto items-center space-x-2"
      >
        <Input
          type="search"
          placeholder="e.g., A powerful gaming phone with a great screen..."
          className="text-lg py-6"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={isLoading}
        />
        <Button type="submit" size="lg" className="text-lg py-6 px-8" disabled={isLoading}>
          {isLoading ? "Searching..." : "Search"}
        </Button>
      </form>
    </motion.div>
  );
}