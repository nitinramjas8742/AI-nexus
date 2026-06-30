import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import NewsGrid from './components/NewsGrid';
import { getAIMNetworkNews, getGeneralAINews, getMainstreamAINews } from './utils/youtubeApi';

function App() {
  const [allNews, setAllNews] = useState([]);
  const [tokens, setTokens] = useState({
    aim: null,
    general: [],
    mainstream: []
  });

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // Helper to sort mixed items by date
  const sortItemsByDate = (items) => {
    return [...items].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  };

  useEffect(() => {
    async function fetchNews() {
      try {
        setLoading(true);
        setError(null);
        
        const [aimResponse, generalResponse, mainstreamResponse] = await Promise.all([
          getAIMNetworkNews(),
          getGeneralAINews(),
          getMainstreamAINews()
        ]);
        
        const combined = [
          ...aimResponse.items,
          ...generalResponse.items,
          ...mainstreamResponse.items
        ];
        
        setAllNews(sortItemsByDate(combined));

        setTokens({
          aim: aimResponse.nextPageToken,
          general: generalResponse.nextTokens,
          mainstream: mainstreamResponse.nextTokens
        });

      } catch (err) {
        console.error(err);
        setError('Failed to fetch the latest AI news. Please try again later.');
      } finally {
        setLoading(false);
      }
    }
    
    fetchNews();
  }, []);

  const handleLoadMore = async () => {
    setLoadingMore(true);
    try {
      const promises = [];
      
      if (tokens.aim) {
        promises.push(getAIMNetworkNews(tokens.aim));
      } else {
        promises.push(Promise.resolve({ items: [], nextPageToken: null }));
      }
      
      const hasGeneral = tokens.general && tokens.general.some(t => t !== null);
      if (hasGeneral) {
        promises.push(getGeneralAINews(tokens.general));
      } else {
        promises.push(Promise.resolve({ items: [], nextTokens: [] }));
      }

      const hasMainstream = tokens.mainstream && tokens.mainstream.some(t => t !== null);
      if (hasMainstream) {
        promises.push(getMainstreamAINews(tokens.mainstream));
      } else {
        promises.push(Promise.resolve({ items: [], nextTokens: [] }));
      }

      const [aimRes, generalRes, mainstreamRes] = await Promise.all(promises);

      const newItems = [
        ...aimRes.items,
        ...generalRes.items,
        ...mainstreamRes.items
      ];

      setAllNews(prev => sortItemsByDate([...prev, ...newItems]));

      setTokens({
        aim: aimRes.nextPageToken !== undefined ? aimRes.nextPageToken : tokens.aim,
        general: generalRes.nextTokens !== undefined && generalRes.nextTokens.length ? generalRes.nextTokens : tokens.general,
        mainstream: mainstreamRes.nextTokens !== undefined && mainstreamRes.nextTokens.length ? mainstreamRes.nextTokens : tokens.mainstream
      });

    } catch (error) {
      console.error(error);
    } finally {
      setLoadingMore(false);
    }
  };

  const hasAnyTokens = 
    !!tokens.aim || 
    (tokens.general && tokens.general.some(t => t !== null)) || 
    (tokens.mainstream && tokens.mainstream.some(t => t !== null));

  return (
    <>
      <Header />
      <main>
        {loading ? (
          <div className="loading-container">
            <div className="loader"></div>
            <p>Fetching the latest AI updates...</p>
          </div>
        ) : error ? (
          <div className="error-message">
            <p>{error}</p>
          </div>
        ) : (
          <NewsGrid 
            title="Latest AI News Feed" 
            news={allNews} 
            hasMore={hasAnyTokens}
            isLoading={loadingMore}
            onLoadMore={handleLoadMore}
          />
        )}
      </main>
    </>
  );
}

export default App;
