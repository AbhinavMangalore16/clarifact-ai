"use client";

import { useState } from "react";
import Link from "next/link";
import { Newspaper, ExternalLink, Loader2 } from "lucide-react";

export default function NewsCard({ item }: any) {
  const risk = item.risk_score ?? item.risk?.risk_score ?? 0;
  const [insightLoading, setInsightLoading] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);

  const color =
    risk > 0.75 ? "bg-red-500" :
    risk > 0.50 ? "bg-orange-500" :
    risk > 0.25 ? "bg-yellow-500" :
    "bg-green-500";

  const textColor =
    risk > 0.75 ? "text-red-500" :
    risk > 0.50 ? "text-orange-500" :
    risk > 0.25 ? "text-yellow-500" :
    "text-green-500";

  const hasImage = item.image || item.image_url;

  const getGeminiInsight = async () => {
    if (insightLoading || insight) return;
    
    setInsightLoading(true);
    try {
      const prompt = `Given this news article, provide a very brief (2-3 sentence) factual assessment:
Title: ${item.title}
Summary: ${item.text || item.summary}`;

      const response = await fetch("http://localhost:8000/gemini-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });

      if (response.ok) {
        const data = await response.json();
        setInsight(data.insight);
      }
    } catch (error) {
      console.error("Failed to fetch insight:", error);
      setInsight("Insight unavailable");
    } finally {
      setInsightLoading(false);
    }
  };

  return (
    <div className="p-4 border rounded-lg shadow-md mb-4 flex gap-4 bg-slate-900 border-slate-700 hover:border-slate-600 transition-colors">
      {/* Image or News Icon */}
      <div className="relative flex-shrink-0">
        {hasImage ? (
          <img 
            src={hasImage} 
            alt={item.title}
            className="w-32 h-24 object-cover rounded bg-slate-800"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
              const parent = (e.target as HTMLImageElement).parentElement;
              if (parent) {
                parent.innerHTML = '<div class="w-32 h-24 rounded bg-slate-800 flex items-center justify-center"><svg class="w-10 h-10 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v4m3-6h-6m0 0l3-3m-3 3l-3-3"></path></svg></div>';
              }
            }}
          />
        ) : (
          <div className="w-32 h-24 rounded bg-slate-800 flex items-center justify-center">
            <Newspaper className="w-10 h-10 text-slate-500" />
          </div>
        )}
      </div>

      <div className="flex flex-col w-full">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h2 className="font-semibold text-lg text-slate-100 flex-1">{item.title}</h2>
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 text-slate-400 hover:text-blue-500 transition-colors"
              title="Open original article"
            >
              <ExternalLink className="w-5 h-5" />
            </a>
          )}
        </div>

        <p className="text-sm text-gray-400">{(item.text || item.summary)?.slice(0, 120)}...</p>

        <div className="flex items-center mt-2 gap-2">
          <div className={`w-4 h-4 rounded-full ${color}`} />
          <span className={`text-sm font-medium ${textColor}`}>Risk: {(risk*100).toFixed(1)}%</span>
        </div>

        {/* AI Insight Section */}
        <div className="mt-3 pt-3 border-t border-slate-700">
          {insight ? (
            <p className="text-xs text-amber-200 italic">💡 AI Insight: {insight}</p>
          ) : (
            <button
              onClick={getGeminiInsight}
              disabled={insightLoading}
              className="text-xs text-slate-400 hover:text-amber-400 transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              {insightLoading ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Getting AI insight...
                </>
              ) : (
                <>
                  💡 Get AI insight
                </>
              )}
            </button>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between">
          <Link
            href={`/analyze?title=${encodeURIComponent(item.title)}&url=${encodeURIComponent(item.url || '')}&text=${encodeURIComponent(item.text || item.summary || '')}`}
            className="text-blue-500 text-sm hover:text-blue-400 underline transition-colors"
          >
            View full analysis →
          </Link>
          {item.source && (
            <span className="text-xs text-slate-500">{item.source}</span>
          )}
        </div>
      </div>
    </div>
  );
}
