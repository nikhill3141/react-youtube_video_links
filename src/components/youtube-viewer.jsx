import { useState, useEffect, useCallback } from "react";
import {API_BASE} from "./api.js";
// const API_BASE = "https://api.freeapi.app/api/v1/public/youtube/videos";

const SORT_OPTIONS = [
  { value: "viewCount", label: "Most Viewed" },
  { value: "like", label: "Most Liked" },
  { value: "publishedAt", label: "Newest" },
  { value: "title", label: "Title A–Z" },
];

function parseDuration(iso) {
  if (!iso) return "";
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return "";
  const h = parseInt(m[1] || 0);
  const min = parseInt(m[2] || 0);
  const sec = parseInt(m[3] || 0);
  if (h > 0)
    return `${h}:${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${min}:${String(sec).padStart(2, "0")}`;
}

function formatViews(n) {
  const num = parseInt(n);
  if (isNaN(num)) return n;
  if (num >= 1e9) return (num / 1e9).toFixed(1).replace(/\.0$/, "") + "B";
  if (num >= 1e6) return (num / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(1).replace(/\.0$/, "") + "K";
  return num.toString();
}

function timeAgo(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  if (diff < 31536000) return `${Math.floor(diff / 2592000)}mo ago`;
  return `${Math.floor(diff / 31536000)}y ago`;
}

function SkeletonCard() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div
        style={{
          width: "100%",
          paddingTop: "56.25%",
          borderRadius: 10,
          background: "#1f2937",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div className="shimmer" style={{ position: "absolute", inset: 0 }} />
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <div
          className="shimmer"
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            flexShrink: 0,
            background: "#1f2937",
          }}
        />
        <div
          style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}
        >
          <div
            className="shimmer"
            style={{
              height: 14,
              borderRadius: 6,
              background: "#1f2937",
              width: "90%",
            }}
          />
          <div
            className="shimmer"
            style={{
              height: 12,
              borderRadius: 6,
              background: "#1f2937",
              width: "55%",
            }}
          />
          <div
            className="shimmer"
            style={{
              height: 11,
              borderRadius: 6,
              background: "#1f2937",
              width: "40%",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function VideoCard({ video }) {
  const thumb =
    video.items.snippet.thumbnails?.medium?.url ||
    video.items.snippet.thumbnails?.high?.url ||
    video.items.snippet.thumbnails?.default?.url ||
    "";
  const duration = parseDuration(video.items.contentDetails?.duration);
  const views = formatViews(video.items.statistics?.viewCount);
  const ago = video.items.snippet.publishedAt ? timeAgo(video.items.snippet.publishedAt) : "";
  const ytUrl = `https://www.youtube.com/watch?v=${video.items.id}`;

  const [hovered, setHovered] = useState(false);
  // console.log(video);
  // console.log(duration, views, ago);
  // console.log(thumb);
  return (
    //channel avatar 
    <a
      href={ytUrl}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
        textDecoration: "none",
        cursor: "pointer",
        outline: "none",
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          paddingTop: "56.25%",
          borderRadius: 10,
          overflow: "hidden",
          background: "#0f172a",
        }}
      >
     
        {thumb && (
         
          <img
            src={thumb}
            alt={video.title}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: hovered ? "scale(1.04)" : "scale(1)",
              transition: "transform 0.35s ease",
            }}
          />
        )}
        {duration && (
          <span
            style={{
              position: "absolute",
              bottom: 6,
              right: 7,
              background: "rgba(0,0,0,0.82)",
              color: "#fff",
              fontSize: 11,
              fontWeight: 600,
              padding: "2px 6px",
              borderRadius: 4,
              letterSpacing: "0.02em",
            }}
          >
            {duration}
          </span>
        )}
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            background: `hsl(${((video.channelTitle || "A").charCodeAt(0) * 37) % 360}, 55%, 38%)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontSize: 14,
            fontWeight: 700,
            flexShrink: 0,
          }}
        >
          {(video.channelTitle ||"H")[0].toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontSize: 13.5,
              fontWeight: 600,
              color: hovered ? "#ef4444" : "#f1f5f9",
              lineHeight: 1.4,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              transition: "color 0.2s",
            }}
          >
            {video.items.snippet.title}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: 12, color: "#94a3b8" }}>
            {video.items.snippet.channelTitle}
          </p>
          <p style={{ margin: "2px 0 0", fontSize: 11.5, color: "#64748b" }}>
            {views && <span>{views} views</span>}
            {views && ago && <span style={{ margin: "0 4px" }}>·</span>}
            {ago && <span>{ago}</span>}
          </p>
        </div>
      </div>
    </a>
  );
}



export default function YoutubeViewer() {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("publishedAt");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const LIMIT = 12;

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);
    return () => clearTimeout(t);
  }, [search]);

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page, limit: LIMIT, sortBy });
      if (debouncedSearch) params.set("query", debouncedSearch);
      const res = await fetch(`${API_BASE}?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const d = json.data;
      setVideos(d.data || []);
      setTotalPages(d.totalPages || 1);
      setTotalItems(d.totalItems || 0);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, debouncedSearch]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const handleSortChange = (val) => {
    setSortBy(val);
    setPage(1);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0f1a",
        color: "#f1f5f9",
        fontFamily: "'Segoe UI', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(10,15,26,0.95)",
          backdropFilter: "blur(10px)",
          borderBottom: "1px solid #111827",
          padding: "14px 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              flexShrink: 0,
            }}
          >
            <svg width="28" height="20" viewBox="0 0 28 20" fill="none">
              <rect width="28" height="20" rx="5" fill="#ef4444" />
              <polygon points="11,5 21,10 11,15" fill="white" />
            </svg>
            <span
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: "#f1f5f9",
                letterSpacing: "-0.5px",
              }}
            >
              Tube<span style={{ color: "#ef4444" }}>View</span>
            </span>
          </div>

          <div style={{ flex: 1, minWidth: 200, position: "relative" }}>
            <svg
              style={{
                position: "absolute",
                left: 14,
                top: "50%",
                transform: "translateY(-50%)",
                color: "#6b7280",
              }}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <input
              className="search-input"
              placeholder="Search videos…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ fontSize: 12, color: "#475569", flexShrink: 0 }}>
            {!loading && totalItems > 0 && (
              <span>{totalItems.toLocaleString()} videos</span>
            )}
          </div>
        </div>
      </header>

      {/* Sort bar */}
      <div
        style={{
          background: "#050810",
          borderBottom: "1px solid #0f172a",
          padding: "10px 24px",
          overflowX: "auto",
        }}
      >
        <div
          style={{
            maxWidth: 1400,
            margin: "0 auto",
            display: "flex",
            gap: 8,
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: 11.5,
              color: "#475569",
              marginRight: 4,
              flexShrink: 0,
            }}
          >
            Sort by
          </span>
          {SORT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              className={`sort-pill${sortBy === opt.value ? " active" : ""}`}
              onClick={() => handleSortChange(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main */}
      <main
        style={{ maxWidth: 1400, margin: "0 auto", padding: "28px 24px 60px" }}
      >
        {error && (
          <div
            style={{
              background: "#1c0a0a",
              border: "1px solid #7f1d1d",
              borderRadius: 12,
              padding: "20px 24px",
              marginBottom: 24,
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <div>
              <p
                style={{
                  margin: 0,
                  color: "#fca5a5",
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                Failed to load videos
              </p>
              <p style={{ margin: "4px 0 0", color: "#f87171", fontSize: 13 }}>
                {error}
              </p>
            </div>
            <button
              onClick={fetchVideos}
              style={{
                marginLeft: "auto",
                background: "#ef4444",
                border: "none",
                color: "#fff",
                padding: "7px 16px",
                borderRadius: 8,
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              Retry
            </button>
          </div>
        )}

        {/* Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
            gap: "28px 20px",
          }}
        >
          {loading
            ? Array.from({ length: LIMIT }).map((_, i) => (
                <SkeletonCard key={i} />
              ))
            : videos.map((v) => (
                <VideoCard key={v._id || v.videoId} video={v} />
              ))}
        </div>

        {!loading && !error && videos.length === 0 && (
          <div
            style={{ textAlign: "center", padding: "80px 0", color: "#475569" }}
          >
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              style={{
                margin: "0 auto 16px",
                display: "block",
                color: "#334155",
              }}
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
            <p
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: "#64748b",
                margin: "0 0 6px",
              }}
            >
              No videos found
            </p>
            <p style={{ fontSize: 14, margin: 0 }}>
              Try a different search term or sort option
            </p>
          </div>
        )}

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
              marginTop: 48,
              flexWrap: "wrap",
            }}
          >
            <button
              className="page-btn"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              ← Prev
            </button>
            {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
              let p;
              if (totalPages <= 7) p = i + 1;
              else if (page <= 4) p = i + 1;
              else if (page >= totalPages - 3) p = totalPages - 6 + i;
              else p = page - 3 + i;
              return (
                <button
                  key={p}
                  className={`page-btn${page === p ? " active" : ""}`}
                  onClick={() => setPage(p)}
                >
                  {p}
                </button>
              );
            })}
            <button
              className="page-btn"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next →
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
