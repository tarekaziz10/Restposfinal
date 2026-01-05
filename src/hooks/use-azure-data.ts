'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Order, MenuItem, Settings, Category } from '@/app/lib/types';
import { menuItems as initialMenuItems, defaultCategories } from '@/app/lib/data';

function useData<T>(endpoint: string, initialData: T) {
    const [data, setData] = useState<T>(initialData);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<any>(null);

    const fetchData = useCallback(async () => {
        try {
            const res = await fetch(endpoint);
            if (res.ok) {
                const json = await res.json();
                // Ensure we don't overwrite with empty if it's the very first load and DB is empty, 
                // but actually if DB is empty we probably want empty. 
                // Except for Menu/Categories which have defaults.
                // For now, trust the API.
                setData(json);
            } else {
                if (res.status !== 404) {
                    console.error(`Failed to fetch ${endpoint}`);
                }
            }
        } catch (err) {
            setError(err);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [endpoint]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Generic update function (full replace or specific logic depends on usage)
    const updateData = async (newData: T) => {
        // Optimistic update
        setData(newData);

        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newData),
            });
            if (!res.ok) {
                // Revert on error? For now just log
                console.error("Failed to sync data");
            }
        } catch (e) {
            console.error("Error syncing data:", e);
        }
    };

    return { data, updateData, isLoading, error, refresh: fetchData };
}

export function useOrders() {
    const { data: orders, updateData: setOrders, isLoading, refresh } = useData<Order[]>('/api/orders', []);

    const addOrder = async (order: Order) => {
        // specific handler for adding one order used in page.tsx
        // Update local
        setOrders([...orders, order]);
        // API call is handled by updateData if we pass the whole array, 
        // BUT our API endpoint for POST /api/orders expects a Single Order object, not an array.
        // We need to fix this discrepancy.
        // The GENERIC useData POSTs the whole payload.
        // The /api/orders POST expects a single order.

        // Let's override the API call for orders.
        try {
            await fetch('/api/orders', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(order),
            });
            // No need to setOrders again if optimistic update was done, but maybe we want the ID from server? 
        } catch (e) {
            console.error("Failed to add order", e);
        }
    };

    return { orders, addOrder, isLoading, refresh };
}

export function useMenu() {
    // Menu API supports bulk update via array POST
    const { data: menuItems, updateData: setMenuItems, isLoading } = useData<MenuItem[]>('/api/menu', initialMenuItems);
    return { menuItems, setMenuItems, isLoading };
}

export function useCategories() {
    // Categories API supports bulk update via array POST
    const { data: categories, updateData: setCategories, isLoading } = useData<Omit<Category, 'icon'>[]>('/api/categories', defaultCategories.map(({ icon, ...rest }) => rest));
    return { categories, setCategories, isLoading };
}

export function useSettings() {
    // Settings API supports object POST
    const { data: settings, updateData: setSettings, isLoading } = useData<Settings>('/api/settings', {
        restaurantName: 'Restpos',
        logo: '',
        orderNumberFormat: 'swift-[seq]',
    });
    return { settings, setSettings, isLoading };
}
