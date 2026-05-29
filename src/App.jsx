import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import sortBy from 'lodash/sortBy';
import './App.css';

// Single Intl.DateTimeFormat instance outside the component for maximum performance
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  minute: 'numeric',
  second: 'numeric',
});

// Reusable ArticleItem component, memoized to prevent unnecessary re-renders
const ArticleItem = React.memo(React.forwardRef(({ story, style }, ref) => {
  // Memoized expensive calculation per article item
  const formattedTime = useMemo(() => {
    let sum = 0;
    for (let i = 0; i < 50000; i++) {
      sum += Math.sqrt((story.time || 0) + i);
    }
    const date = new Date((story.time || 0) * 1000);
    return `${dateFormatter.format(date)} (comp: ${sum.toFixed(0)})`;
  }, [story.time]);

  return (
    <div 
      className="article-card" 
      data-testid="article-item"
      ref={ref}
      style={style}
    >
      <div className="article-score-badge">
        <span className="score-num">{story.score || 0}</span>
        <span className="score-lbl">pts</span>
      </div>
      <div className="article-content">
        <h3 className="article-title">
          {story.url ? (
            <a href={story.url} target="_blank" rel="noopener noreferrer">
              {story.title}
            </a>
          ) : (
            story.title
          )}
        </h3>
        <div className="article-meta">
          <span className="article-author">By: <strong>{story.by || 'unknown'}</strong></span>
          <span className="article-time">Published: {formattedTime}</span>
        </div>
      </div>
    </div>
  );
}));

ArticleItem.displayName = 'ArticleItem';

const AboutPanel = React.lazy(() => import('./components/AboutPanel'));

function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [filterText, setFilterText] = useState('');
  const [sortByScore, setSortByScore] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    const fetchAllStories = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
        const storyIds = await response.json();
        
        const targetIds = storyIds.slice(0, 500);
        
        // Optimized: Parallel data fetching with Promise.all
        setProgress(10);
        const storyPromises = targetIds.map(async (id, idx) => {
          try {
            const storyResp = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
            const storyData = await storyResp.json();
            if (idx % 50 === 0 || idx === targetIds.length - 1) {
              setProgress(Math.round((idx / targetIds.length) * 90) + 10);
            }
            return storyData;
          } catch (err) {
            console.error('Error fetching story detail:', id, err);
            return null;
          }
        });
        
        const fetchedStories = await Promise.all(storyPromises);
        const stories = fetchedStories.filter(story => story !== null);
        setArticles(stories);
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching story IDs:', err);
        setLoading(false);
      }
    };
    fetchAllStories();
  }, []);

  const handleFilterChange = (e) => {
    setFilterText(e.target.value);
  };

  const toggleSort = () => {
    setSortByScore(!sortByScore);
  };

  // Filter articles
  const filteredArticles = articles.filter(article => {
    if (!article || !article.title) return false;
    return article.title.toLowerCase().includes(filterText.toLowerCase());
  });

  // Optimized: Cherry-picked lodash sortBy import
  const sortedArticles = sortByScore 
    ? sortBy(filteredArticles, 'score').reverse() 
    : filteredArticles;

  const parentRef = useRef(null);

  const rowVirtualizer = useVirtualizer({
    count: sortedArticles.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 102,
    overscan: 5,
  });

  return (
    <div className="app-container">
      {/* Unoptimized Hero Image without width, height, srcset, or loading=lazy */}
      <div className="hero-banner">
        <img 
          src="/hero-medium.webp" 
          srcset="/hero-small.webp 600w, /hero-medium.webp 1200w, /hero-large.webp 2000w"
          sizes="(max-width: 600px) 600px, (max-width: 1200px) 1200px, 2000px"
          width="1200"
          height="400"
          data-testid="hero-image" 
          alt="Optimized News Hero" 
          className="hero-img"
        />
        <div className="hero-overlay">
          <h1>SnailNews Aggregator</h1>
          <p>Slowly fetching world updates, one millisecond at a time.</p>
        </div>
      </div>

      <div className="control-panel">
        <div className="input-group">
          <label htmlFor="filter-input">Search Articles</label>
          <input
            id="filter-input"
            type="text"
            placeholder="Type to filter by title..."
            value={filterText}
            onChange={handleFilterChange}
            className="search-input"
          />
        </div>

        <button 
          id="sort-btn" 
          onClick={toggleSort} 
          className={`sort-button ${sortByScore ? 'active' : ''}`}
        >
          {sortByScore ? 'Sorted by Score (High to Low)' : 'Sort by Score'}
        </button>
      </div>

      {loading && (
        <div className="loading-bar-container">
          <div className="loading-bar" style={{ width: `${progress}%` }}></div>
          <p className="loading-text">Fetching news waterfall: {progress}% completed ({articles.length} of 500 stories loaded)</p>
        </div>
      )}

      {/* Optimized: List Virtualization to maintain a tiny DOM size */}
      <div className="article-list-wrapper">
        <h2>Latest Stories ({sortedArticles.length})</h2>
        <div 
          ref={parentRef} 
          className="virtual-scroll-container"
          style={{
            height: '600px',
            overflowY: 'auto',
            borderRadius: '16px',
            background: 'rgba(255, 255, 255, 0.01)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
            padding: '10px',
          }}
        >
          <div 
            className="article-list" 
            data-testid="article-list"
            style={{
              height: `${rowVirtualizer.getTotalSize()}px`,
              width: '100%',
              position: 'relative',
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualItem) => {
              const story = sortedArticles[virtualItem.index];
              if (!story) return null;
              return (
                <ArticleItem 
                  key={story.id || virtualItem.key} 
                  story={story}
                  ref={rowVirtualizer.measureElement}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    transform: `translateY(${virtualItem.start}px)`,
                    boxSizing: 'border-box',
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      <div className="dashboard-toggle-container">
        <button 
          onClick={() => setShowAbout(!showAbout)} 
          className="toggle-dashboard-button"
        >
          {showAbout ? 'Hide Performance Diagnostics' : 'Show Performance Diagnostics'}
        </button>
      </div>

      {showAbout && (
        <React.Suspense fallback={<div className="loading-text">Loading Dashboard...</div>}>
          <AboutPanel />
        </React.Suspense>
      )}
    </div>
  );
}

export default App;
