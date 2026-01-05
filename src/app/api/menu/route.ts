import { NextRequest, NextResponse } from 'next/server';
import { getCosmosClient, COSMOS_DB_DATABASE_NAME, MENU_CONTAINER } from '@/lib/azure';
import { MenuItem } from '@/app/lib/types';

export async function GET() {
    try {
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(MENU_CONTAINER);

        const { resources: items } = await container.items
            .query("SELECT * FROM c")
            .fetchAll();

        return NextResponse.json(items);
    } catch (error: any) {
        if (error.code === 404) {
            // Initialize if missing
            try {
                const client = getCosmosClient();
                const { database } = await client.databases.createIfNotExists({ id: COSMOS_DB_DATABASE_NAME });
                await database.containers.createIfNotExists({ id: MENU_CONTAINER });
                return NextResponse.json([]);
            } catch (e) {
                return NextResponse.json({ error: 'Failed to init db' }, { status: 500 });
            }
        }
        console.error("Error fetching menu:", error);
        return NextResponse.json({ error: 'Failed to fetch menu' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const items: MenuItem[] = await req.json();
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(MENU_CONTAINER);

        // Ensure exists
        await client.databases.createIfNotExists({ id: COSMOS_DB_DATABASE_NAME });
        await database.containers.createIfNotExists({ id: MENU_CONTAINER });

        // This is a bulk update/replace for simplicity in this context, 
        // or individual upserts. The frontend sends the whole list currently?
        // Reviewing frontend: `setMenuItems([...menuItems, fullNewItem])`
        // The existing frontend replaces the whole array in local storage.
        // Ideally we should do individual CRUD, but to keep migration simple, we might receive one item to add/update?
        // Let's check `handleAddItem`. It updates the local state array.

        // If we want to support the current "save whole list" pattern (which uses useLocalStorage),
        // we might need to handle bulk upsert. 
        // BUT efficient API design would be to add one item.
        // However, `useLocalStorage` hook simply `setStoredValue(newValue)`.
        // So if we replace `useLocalStorage` with a hook that syncs with API, it might try to push the whole array.
        // Let's Support accepting an ARRAY of items and upserting them all.

        if (Array.isArray(items)) {
            for (const item of items) {
                await container.items.upsert(item);
            }
            return NextResponse.json({ success: true, count: items.length });
        } else {
            // Single item
            const { resource } = await container.items.upsert(items);
            return NextResponse.json(resource);
        }

    } catch (error) {
        console.error("Error updating menu:", error);
        return NextResponse.json({ error: 'Failed to update menu' }, { status: 500 });
    }
}
