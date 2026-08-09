import { Redis } from '@upstash/redis';

const redis = new Redis({
  url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
});

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  
  try {
    const draftData = req.body;
    
    if (!draftData || !draftData.vesselName) {
      return res.status(400).json({ error: 'Tên tàu không được để trống (Vessel Name is required)' });
    }
    
    const timestamp = Date.now();
    const safeVessel = draftData.vesselName.replace(/[^a-z0-9]/gi, '_');
    const draftId = `draft_${safeVessel}_${timestamp}`;
    
    draftData.id = draftId;
    draftData.savedAt = new Date().toISOString();
    
    // Save into a Redis Hash map called 'epda_drafts'
    await redis.hset('epda_drafts', { [draftId]: draftData }); // Upstash hset serializes objects automatically
    
    return res.status(200).json({ success: true, id: draftId, message: 'Saved successfully' });
  } catch (error) {
    console.error('Error saving draft:', error);
    return res.status(500).json({ error: 'Lỗi máy chủ (Internal Server Error)' });
  }
}
