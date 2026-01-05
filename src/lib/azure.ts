import { CosmosClient } from '@azure/cosmos';
import { BlobServiceClient } from '@azure/storage-blob';

// Cosmos DB Client Singleton
let cosmosClient: CosmosClient | null = null;

export const getCosmosClient = () => {
    if (!process.env.COSMOS_DB_ENDPOINT || !process.env.COSMOS_DB_KEY) {
        throw new Error('COSMOS_DB_ENDPOINT and COSMOS_DB_KEY must be defined');
    }

    if (!cosmosClient) {
        cosmosClient = new CosmosClient({
            endpoint: process.env.COSMOS_DB_ENDPOINT,
            key: process.env.COSMOS_DB_KEY,
        });
    }
    return cosmosClient;
};

// Blob Storage Client Singleton
let blobServiceClient: BlobServiceClient | null = null;

export const getBlobServiceClient = () => {
    if (!process.env.AZURE_STORAGE_CONNECTION_STRING) {
        throw new Error('AZURE_STORAGE_CONNECTION_STRING must be defined');
    }

    if (!blobServiceClient) {
        blobServiceClient = BlobServiceClient.fromConnectionString(process.env.AZURE_STORAGE_CONNECTION_STRING);
    }
    return blobServiceClient;
};

export const COSMOS_DB_DATABASE_NAME = process.env.COSMOS_DB_DATABASE || 'FoodPOS';
export const ORDERS_CONTAINER = 'orders';
export const MENU_CONTAINER = 'menuItems';
export const SETTINGS_CONTAINER = 'settings';
export const BLOB_CONTAINER_NAME = process.env.AZURE_STORAGE_CONTAINER_NAME || 'uploads';
