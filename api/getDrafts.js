import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  
  try {
    // Get all drafts from the Hash
    const drafts = await redis.hgetall('epda_drafts');
    
    if (!drafts) {
      return res.status(200).json([]);
    }
    
    // Format into an array and sort by savedAt desc
    const draftList = Object.values(drafts).sort((a, b) => {
      return new Date(b.savedAt) - new Date(a.savedAt);
    });
    
    return res.status(200).json(draftList);
  } catch (error) {
    console.error('Error fetching drafts:', error);
    return res.status(500).json({ error: 'Lỗi máy chủ (Internal Server Error)' });
  }
}
