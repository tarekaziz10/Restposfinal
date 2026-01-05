import { NextRequest, NextResponse } from 'next/server';
import { getBlobServiceClient, BLOB_CONTAINER_NAME } from '@/lib/azure';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as File | null;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        const blobServiceClient = getBlobServiceClient();
        const containerClient = blobServiceClient.getContainerClient(BLOB_CONTAINER_NAME);

        // Create container if not exists
        await containerClient.createIfNotExists({
            access: 'blob' // Public read access for images
        });

        const buffer = Buffer.from(await file.arrayBuffer());
        const filename = `${Date.now()}-${file.name.replace(/\s/g, '-')}`;
        const blockBlobClient = containerClient.getBlockBlobClient(filename);

        await blockBlobClient.uploadData(buffer, {
            blobHTTPHeaders: { blobContentType: file.type }
        });

        return NextResponse.json({ url: blockBlobClient.url });
    } catch (error) {
        console.error("Error uploading file:", error);
        return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
    }
}
