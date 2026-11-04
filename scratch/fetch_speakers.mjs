import { createClient } from '@sanity/client';

const client = createClient({
  projectId: 'gmr7l147',
  dataset: 'production',
  useCdn: false,
  apiVersion: '2024-03-11',
});

const data = await client.fetch('*[_type == "speaker"]{name, personType}');
console.log(JSON.stringify(data, null, 2));
console.log('Total speakers:', data.length);
