import { create as IPFSHTTPClient } from 'ipfs-http-client';
import formidable from 'formidable';

export const config = {
  api: {
    bodyParser: false, // important for file uploads
  },
};

const projectId = process.env.NEXT_PUBLIC_IPFS_ID;
const projectSecret = process.env.NEXT_PUBLIC_IPFS_KEY;

const auth = 'Basic ' + Buffer.from(`${projectId}:${projectSecret}`).toString('base64');

const client = IPFSHTTPClient({
  host: 'ipfs.infura.io',
  port: 5001,
  protocol: 'https',
  headers: {
    authorization: auth,
  },
});

const parseForm = (req) =>
  new Promise((resolve, reject) => {
    const form = new formidable.IncomingForm();
    form.parse(req, (err, fields, files) => {
      if (err) reject(err);
      resolve({ fields, files });
    });
  });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { files } = await parseForm(req);
    
    if (!files || !files.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = files.file;
    const fileData = await new Promise((resolve, reject) => {
      const chunks = [];
      const stream = file.filepath ? require('fs').createReadStream(file.filepath) : file;
      
      stream.on('data', (chunk) => chunks.push(chunk));
      stream.on('error', reject);
      stream.on('end', () => resolve(Buffer.concat(chunks)));
    });

    const added = await client.add(fileData, {
      filename: file.originalFilename || 'file',
    });

    console.log('Successfully uploaded to IPFS:', added.path);
    return res.status(200).json({ path: added.path });
    
  } catch (error) {
    console.error('IPFS upload error:', error);
    return res.status(500).json({ error: error.message || 'IPFS upload failed' });
  }
}
