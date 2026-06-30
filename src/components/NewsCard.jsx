import React from 'react';

export default function NewsCard({ item }) {
  return (
    <a href={item.url} target="_blank" rel="noopener noreferrer" className="news-card">
      <div style={{ overflow: 'hidden' }}>
        <img src={item.thumbnail} alt={item.title} className="news-card-image" loading="lazy" />
      </div>
      <div className="news-card-content">
        <h3 className="news-card-title" dangerouslySetInnerHTML={{ __html: item.title }} />
        <p className="news-card-desc" dangerouslySetInnerHTML={{ __html: item.description }} />
        <div className="news-card-meta">
          <span className="channel-name">{item.channelTitle}</span>
          <span className="publish-date">{item.publishedAt}</span>
        </div>
      </div>
    </a>
  );
}
