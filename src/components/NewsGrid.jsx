import React from 'react';
import NewsCard from './NewsCard';

export default function NewsGrid({ news, title, hasMore, onLoadMore, isLoading }) {
  if (!news || news.length === 0) return null;

  return (
    <div style={{ marginBottom: '4rem' }}>
      <h2 className="section-title">{title}</h2>
      <div className="news-grid">
        {news.map((item, index) => (
          <NewsCard key={`${item.id}-${index}`} item={item} />
        ))}
      </div>
      {hasMore && (
        <div style={{ textAlign: 'center', marginTop: '2rem' }}>
          <button 
            className="load-more-btn" 
            onClick={onLoadMore} 
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Load More'}
          </button>
        </div>
      )}
    </div>
  );
}
