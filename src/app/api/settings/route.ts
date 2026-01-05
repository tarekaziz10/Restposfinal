import { NextRequest, NextResponse } from 'next/server';
import { getCosmosClient, COSMOS_DB_DATABASE_NAME, SETTINGS_CONTAINER } from '@/lib/azure';
import { Settings } from '@/app/lib/types';

const SETTINGS_ID = 'general-settings';

export async function GET() {
    try {
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(SETTINGS_CONTAINER);

        try {
            const { resource } = await container.item(SETTINGS_ID, SETTINGS_ID).read();
            if (resource) {
                return NextResponse.json(resource);
            }
            return NextResponse.json(null); // Or default settings?
        } catch (e: any) {
            if (e.code === 404) {
                // Try creating containers if not exist
                try {
                    const { database } = await client.databases.createIfNotExists({ id: COSMOS_DB_DATABASE_NAME });
                    await database.containers.createIfNotExists({ id: SETTINGS_CONTAINER });
                } catch { }
                return NextResponse.json(null);
            }
            throw e;
        }
    } catch (error) {
        console.error("Error fetching settings:", error);
        return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const settings: Settings = await req.json();
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(SETTINGS_CONTAINER);

        // Ensure exists
        await client.databases.createIfNotExists({ id: COSMOS_DB_DATABASE_NAME });
        await database.containers.createIfNotExists({ id: SETTINGS_CONTAINER });

        const itemToSave = { ...settings, id: SETTINGS_ID };
        const { resource } = await container.items.upsert(itemToSave);
        return NextResponse.json(resource);
    } catch (error) {
        console.error("Error updating settings:", error);
        return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
    }
}
