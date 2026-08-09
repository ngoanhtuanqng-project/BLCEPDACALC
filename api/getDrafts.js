import { list } from '@vercel/blob';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }
  
  try {
    const { blobs } = await list({ prefix: 'draft__' });
    
    const draftList = blobs.map(blob => {
      // Parse filename: draft__VESSEL__PORT__TIMESTAMP.json
      const filename = blob.pathname.replace('.json', '');
      const parts = filename.split('__');
      
      const vesselName = parts[1] || 'Unknown';
      const port = parts[2] || 'Unknown';
      const timestamp = parts[3] || Date.now();
      
      return {
        id: blob.pathname,
        url: blob.url,
        vesselName: vesselName.replace(/-/g, ' '),
        port: port.replace(/-/g, ' '),
        savedAt: new Date(Number(timestamp)).toISOString()
      };
    }).sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
    
    return res.status(200).json(draftList);
  } catch (error) {
    console.error('Error fetching blobs:', error);
    return res.status(500).json({ error: 'Lỗi máy chủ (Internal Server Error)' });
  }
}
