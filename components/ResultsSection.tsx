"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CleanedDevice } from "@/lib/phoneData";
import { motion } from "framer-motion";

interface ResultsSectionProps {
  isLoading: boolean;
  results: CleanedDevice[];
  hasSearched: boolean;
}

export function ResultsSection({ isLoading, results, hasSearched }: ResultsSectionProps) {
  if (isLoading) {
    return <div className="text-center mt-12">Loading results...</div>;
  }

  if (hasSearched && results.length === 0) {
    return <div className="text-center mt-12">No matching phones found. Try a different search!</div>;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
      {results.map((phone, index) => (
        <motion.div
          key={`${phone.brand_name}-${phone.model_name}`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.05 }}
        >
          <Card className="overflow-hidden h-full flex flex-col">
            <CardHeader>
              <img 
                src={phone.imageUrl} 
                alt={phone.model_name}
                className="w-full h-48 object-contain"
              />
              <CardTitle className="pt-4">{phone.model_name}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
              <p className="font-semibold">{phone.brand_name}</p>
              <ul className="list-disc list-inside text-muted-foreground mt-2 space-y-1">
                {phone.price_usd && <li>Approx. ${phone.price_usd}</li>}
                {phone.release_year && <li>Released: {phone.release_year}</li>}
                {phone.battery_mah && <li>{phone.battery_mah} mAh Battery</li>}
                {phone.performance_tier && <li className="capitalize">{phone.performance_tier} Performance</li>}
              </ul>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}