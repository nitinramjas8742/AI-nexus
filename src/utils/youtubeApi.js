const API_KEY = 'AIzaSyBM2syZ0PBGVpUz84APSvKgoCPYEIimiqI';
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

// Helper to fetch data from YouTube API
async function fetchYouTube(endpoint, params) {
  const query = new URLSearchParams({
    ...params,
    key: API_KEY,
  });
  const response = await fetch(`${BASE_URL}/${endpoint}?${query}`);
  if (!response.ok) {
    throw new Error('Failed to fetch from YouTube API');
  }
  return response.json();
}

// Fetch latest AI news from highly curated, legit AI channels
export async function getGeneralAINews(pageTokens = []) {
  try {
    const legitChannels = [
      'UC77P5rF4T1J40l95c5w_QnQ', // AI Explained
      'UCsZ132Bq5C9y1QG59dD4cHA', // Matt Wolfe
      'UCbfYPyITQ-7l4upoX8nvctg'  // Two Minute Papers
    ];

    const promises = legitChannels.map((channelId, index) => {
      const params = {
        part: 'snippet',
        channelId: channelId,
        type: 'video',
        order: 'date',
        maxResults: 4, // 4 from each to get 12 total
      };
      if (pageTokens[index]) {
        params.pageToken = pageTokens[index];
      }
      return fetchYouTube('search', params);
    });

    const results = await Promise.all(promises);
    
    // Combine and sort by date descending
    const combinedItems = results.flatMap(data => data.items || []);
    combinedItems.sort((a, b) => 
      new Date(b.snippet.publishedAt) - new Date(a.snippet.publishedAt)
    );
    
    const nextTokens = results.map(data => data.nextPageToken || null);

    return { 
      items: combinedItems.map(formatVideoData), 
      nextTokens 
    };
  } catch (error) {
    console.error('Error fetching general AI news:', error);
    return { items: [], nextTokens: [] };
  }
}

// Fetch news specifically related to AIM Network
export async function getAIMNetworkNews(pageToken = '') {
  try {
    // Searching for AIM network specific AI news
    const params = {
      part: 'snippet',
      q: 'AIM network AI news',
      type: 'video',
      order: 'date',
      maxResults: 6,
    };
    if (pageToken) {
      params.pageToken = pageToken;
    }
    
    const data = await fetchYouTube('search', params);
    return { 
      items: (data.items || []).map(formatVideoData), 
      nextPageToken: data.nextPageToken || null 
    };
  } catch (error) {
    console.error('Error fetching AIM Network news:', error);
    return { items: [], nextPageToken: null };
  }
}

// Fetch AI news specifically from mainstream networks (Firstpost, WION, BBC)
export async function getMainstreamAINews(pageTokens = []) {
  try {
    const mainstreamChannels = [
      'UCUSyUaR23D261mP_H_K7eNA', // Firstpost
      'UC_gUM8rL-Lrg6O3adPW9K1g', // WION
      'UC16niRr50-MSBwiO3YDb3RA'  // BBC News
    ];

    const promises = mainstreamChannels.map((channelId, index) => {
      const params = {
        part: 'snippet',
        q: 'Artificial Intelligence AI',
        channelId: channelId,
        type: 'video',
        order: 'date',
        maxResults: 4, // 4 from each to get 12 total
      };
      if (pageTokens[index]) {
        params.pageToken = pageTokens[index];
      }
      return fetchYouTube('search', params);
    });

    const results = await Promise.all(promises);
    
    // Combine and sort by date descending
    const combinedItems = results.flatMap(data => data.items || []);
    combinedItems.sort((a, b) => 
      new Date(b.snippet.publishedAt) - new Date(a.snippet.publishedAt)
    );
    
    const nextTokens = results.map(data => data.nextPageToken || null);

    return { 
      items: combinedItems.map(formatVideoData), 
      nextTokens 
    };
  } catch (error) {
    console.error('Error fetching mainstream AI news:', error);
    return { items: [], nextTokens: [] };
  }
}

// Format the raw API response into a cleaner object
function formatVideoData(item) {
  return {
    id: item.id.videoId,
    title: item.snippet.title,
    description: item.snippet.description,
    thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
    channelTitle: item.snippet.channelTitle,
    publishedAt: new Date(item.snippet.publishedAt).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }),
    url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
  };
}
