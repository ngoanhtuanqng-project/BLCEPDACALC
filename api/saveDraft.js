import { put } from '@vercel/blob';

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
    const safeVessel = (draftData.vesselName || 'Unnamed').replace(/[^a-z0-9]/gi, '-');
    const safePort = (draftData.port || 'Unknown').replace(/[^a-z0-9]/gi, '-');
    
    // Encode metadata into the filename for easy listing
    // Format: draft__[vessel]__[port]__[timestamp].json
    const draftId = `draft__${safeVessel}__${safePort}__${timestamp}.json`;
    
    draftData.id = draftId;
    draftData.savedAt = new Date().toISOString();
    
    // Save to Vercel Blob
    const blob = await put(draftId, JSON.stringify(draftData), { 
      access: 'public',
      addRandomSuffix: false // Use exact filename so we can parse it later
    });
    
    return res.status(200).json({ success: true, id: draftId, url: blob.url, message: 'Saved successfully' });
  } catch (error) {
    console.error('Error saving draft to blob:', error);
    return res.status(500).json({ error: 'Lỗi máy chủ (Internal Server Error)' });
  }
}
