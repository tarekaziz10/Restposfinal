import { NextRequest, NextResponse } from 'next/server';
import { getCosmosClient, COSMOS_DB_DATABASE_NAME, ORDERS_CONTAINER } from '@/lib/azure';
import { Order } from '@/app/lib/types';

export async function GET() {
    try {
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(ORDERS_CONTAINER);

        // Create database/container if they don't exist (Lazy init)
        await database.read(); // will throw if not exists? No, client.database just creates a reference.
        // Actually we should use createIfNotExists in a setup script or do it here once. 
        // Doing it here on every request is expensive if we check existence every time.
        // For now, let's assume existence or handle 404. 
        // Better: use createIfNotExists for the first time.

        // To keep it simple and robust for this "starter" phase, let's try to query. if it fails 'Not Found', we create.

        const { resources: orders } = await container.items
            .query("SELECT * FROM c ORDER BY c.timestamp DESC")
            .fetchAll();

        return NextResponse.json(orders);
    } catch (error: any) {
        if (error.code === 404) {
            // Resources might not exist
            try {
                const client = getCosmosClient();
                const { database } = await client.databases.createIfNotExists({ id: COSMOS_DB_DATABASE_NAME });
                await database.containers.createIfNotExists({ id: ORDERS_CONTAINER });
                return NextResponse.json([]);
            } catch (createError) {
                console.error("Error creating resources:", createError);
                return NextResponse.json({ error: 'Failed to initialize database' }, { status: 500 });
            }
        }
        console.error("Error fetching orders:", error);
        return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const order: Order = await req.json();
        const client = getCosmosClient();
        const database = client.database(COSMOS_DB_DATABASE_NAME);
        const container = database.container(ORDERS_CONTAINER);

        // Ensure resources exist
        try {
            await database.read();
        } catch (e: any) {
            if (e.code === 404) {
                const { database: db } = await client.databases.createIfNotExists({ id: COSMOS_DB_DATABASE_NAME });
                await db.containers.createIfNotExists({ id: ORDERS_CONTAINER });
            }
        }

        const { resource: createdOrder } = await container.items.create(order);
        return NextResponse.json(createdOrder);
    } catch (error) {
        console.error("Error creating order:", error);
        return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }
}
