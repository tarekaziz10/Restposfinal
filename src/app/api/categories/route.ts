import { NextRequest, NextResponse } from 'next/server';
import { getCosmosClient, COSMOS_DB_DATABASE_NAME } from '@/lib/azure';
import { Category } from '@/app/lib/types';

const CATEGORIES_CONTAINER = 'categories';

export async function GET() {
    try {
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(CATEGORIES_CONTAINER);

        const { resources: items } = await container.items
            .query("SELECT * FROM c")
            .fetchAll();

        return NextResponse.json(items);
    } catch (error: any) {
        if (error.code === 404) {
            try {
                const client = getCosmosClient();
                const { database } = await client.databases.createIfNotExists({ id: COSMOS_DB_DATABASE_NAME });
                await database.containers.createIfNotExists({ id: CATEGORIES_CONTAINER });
                return NextResponse.json([]);
            } catch { }
        }
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const categories: Category[] = await req.json();
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(CATEGORIES_CONTAINER);

        await database.containers.createIfNotExists({ id: CATEGORIES_CONTAINER });

        if (Array.isArray(categories)) {
            for (const cat of categories) {
                await container.items.upsert(cat);
            }
        } else {
            await container.items.upsert(categories);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: 'Failed' }, { status: 500 });
    }
}
