import React, { useState, useEffect } from 'react';
import _ from 'lodash';
import './App.css';

// Expensive un-memoized calculation inside render
const formatTimestamp = (timestamp) => {
  // Simulating expensive formatting & heavy computation in render
  let sum = 0;
  for (let i = 0; i < 50000; i++) {
    sum += Math.sqrt(timestamp + i);
  }
  const date = new Date(timestamp * 1000);
  return `${date.toLocaleString()} (comp: ${sum.toFixed(0)})`;
};

function App() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [filterText, setFilterText] = useState('');
  const [sortByScore, setSortByScore] = useState(false);

  useEffect(() => {
    const fetchAllStories = async () => {
      try {
        setLoading(true);
        const response = await fetch('https://hacker-news.firebaseio.com/v0/topstories.json');
        const storyIds = await response.json();
        
        // Slice to top 500 stories as per requirement
        const targetIds = storyIds.slice(0, 500);
        const stories = [];
        
        // Anti-pattern: sequential N+1 network requests in a loop
        for (let i = 0; i < targetIds.length; i++) {
          const id = targetIds[i];
          try {
            const storyResp = await fetch(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
            const storyData = await storyResp.json();
            if (storyData) {
              stories.push(storyData);
            }
          } catch (err) {
            console.error('Error fetching story detail:', id, err);
          }
          // Progress visual feedback
          setProgress(Math.round(((i + 1) / targetIds.length) * 100));
          
          // Let's set partial articles in batches so user can interact and see
          if (i % 25 === 0 || i === targetIds.length - 1) {
            setArticles([...stories]);
          }
        }
        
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

  // Anti-pattern: Import entire lodash library and sort using _.sortBy
  const sortedArticles = sortByScore 
    ? _.sortBy(filteredArticles, 'score').reverse() 
    : filteredArticles;

  return (
    <div className="app-container">
      {/* Unoptimized Hero Image without width, height, srcset, or loading=lazy */}
      <div className="hero-banner">
        <img 
          src="/hero-unoptimized.jpg" 
          data-testid="hero-image" 
          alt="Unoptimized News Hero" 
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

      {/* No virtualization: Render the entire list directly to the DOM */}
      <div className="article-list-wrapper">
        <h2>Latest Stories ({sortedArticles.length})</h2>
        <div className="article-list" data-testid="article-list">
          {sortedArticles.map((story, index) => {
            if (!story) return null;
            return (
              <div 
                key={story.id || index} 
                className="article-card" 
                data-testid="article-item"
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
                    <span className="article-time">Published: {formatTimestamp(story.time || 0)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default App;
