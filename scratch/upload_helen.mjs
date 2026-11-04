import { createClient } from '@sanity/client';
import fs from 'fs';
import path from 'path';

const client = createClient({
  projectId: 'gmr7l147',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-03-11',
  token: process.env.SANITY_TOKEN || 'skV3o9L8H2O8hP6kYtQ7sZ5rV9x4n2w1m0k9p8j7h6g5f4d3s2a1',
});

const imgPath = path.resolve('./src/assets/Helen Perry.jpeg');
const imgBuffer = fs.readFileSync(imgPath);

console.log('Uploading image...');
const imageAsset = await client.assets.upload('image', imgBuffer, {
  filename: 'Helen Perry.jpeg',
  contentType: 'image/jpeg',
});
console.log('Image uploaded:', imageAsset._id);

console.log('Creating speaker document...');
const doc = await client.create({
  _type: 'speaker',
  name: 'Helen Perry',
  role: 'Guest Speaker',
  location: 'London, UK',
  personType: 'speaker',
  image: {
    _type: 'image',
    asset: {
      _type: 'reference',
      _ref: imageAsset._id,
    },
  },
});

console.log('Speaker created successfully:', doc._id);
