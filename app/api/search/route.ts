// app/api/search/route.ts

import { GoogleGenerativeAI } from "@google/generative-ai";
import { cleanPhoneData, CleanedDevice } from "@/lib/phoneData";
import { NextRequest, NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();

    if (!query) {
      return NextResponse.json({ error: "Query is required" }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-pro" });
    
    const prompt = `
      You are an expert smartphone database filter. Your task is to analyze a user's natural language query and convert it into a structured JSON object for filtering and sorting.

      Your response MUST be ONLY a valid JSON object.

      The JSON object can contain "filters" and "sort" keys.

      1. The "filters" object schema:
      - \`brand_name\`: An array of strings.
      - \`price_usd\`: An object with \`min\` and/or \`max\` numeric values.
      - \`camera_count\`: An object with an \`exact\` numeric value.
      - \`performance_tier\`: An array of strings. Can contain "budget", "mid-range", "flagship".
      - \`display_quality\`: An array of strings. Can contain "standard", "good", "premium".
      - \`size_category\`: An array of strings. Can contain "compact", "medium", "large".

      2. The "sort" object schema:
      - \`by\`: A string, one of ["price_usd", "release_year"].
      - \`order\`: A string, "asc" or "desc".

      ## Semantic Mapping Rules:
      - "for gaming", "powerful", "fast", "smooth" -> \`performance_tier\`: ["flagship"]
      - "for a student", "good value", "budget phone" -> \`price_usd.max\`: 600, \`performance_tier\`: ["mid-range", "budget"]
      - "for my parents", "simple phone" -> \`brand_name\`: ["Apple", "Samsung", "Google"], \`size_category\`: ["large", "medium"]
      - "premium feel", "high-end phone", "the best" -> \`performance_tier\`: ["flagship"], \`display_quality\`: ["premium"]
      - "nice screen", "good display" -> \`display_quality\`: ["good", "premium"]
      - "small phone", "compact" -> \`size_category\`: ["compact"]
      - "cheapest", "least expensive" -> \`sort\`: { "by": "price_usd", "order": "asc" }
      - "newest" -> \`sort\`: { "by": "release_year", "order": "desc" }

      ---
      ## Examples:

      User Query: "a powerful gaming phone with a great screen"
      Your JSON response:
      { "filters": { "performance_tier": ["flagship"], "display_quality": ["premium"] } }

      User Query: "the best iphone"
      Your JSON response:
      { "filters": { "brand_name": ["Apple"], "performance_tier": ["flagship"] }, "sort": { "by": "release_year", "order": "desc" } }
      ---

      Now, analyze the following user query.
    `;
    
    const fullPrompt = `${prompt}\nUser Query: "${query}"`;
    const result = await model.generateContent(fullPrompt);
    const responseText = result.response.text();
    const cleanedJson = responseText.replace(/```json|```/g, "").trim();
    
    const instructions = JSON.parse(cleanedJson);
    const filters = instructions.filters || {};
    const sort = instructions.sort;

    let filteredPhones = cleanPhoneData.filter(phone => {
      let matches = true;
      for (const key in filters) {
          const filterValue = filters[key];
          const phoneValue = phone[key as keyof CleanedDevice];

          if (key === 'brand_name' && !filterValue.some((brand: string) => phone.brand_name.toLowerCase() === brand.toLowerCase())) {
              matches = false;
          } else if (key === 'price_usd') {
              if (filterValue.min && (phone.price_usd ?? Infinity) < filterValue.min) matches = false;
              if (filterValue.max && (phone.price_usd ?? 0) > filterValue.max) matches = false;
          } else if (key === 'camera_count' && filterValue.exact && phone.camera_count !== filterValue.exact) {
              matches = false;
          } else if (['performance_tier', 'display_quality', 'size_category'].includes(key) && !filterValue.includes(phoneValue)) {
              matches = false;
          }
      }
      return matches;
    });

    if (sort?.by && sort?.order) {
      filteredPhones.sort((a, b) => {
        const valA = a[sort.by as keyof CleanedDevice] as number ?? 0;
        const valB = b[sort.by as keyof CleanedDevice] as number ?? 0;
        return sort.order === 'asc' ? valA - valB : valB - valA;
      });
    }

    return NextResponse.json(filteredPhones);

  } catch (error) {
    console.error("DETAILED API ERROR:", error);
    return NextResponse.json({ error: "An internal error occurred" }, { status: 500 });
  }
}