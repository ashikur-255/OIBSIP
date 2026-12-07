import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store';
import { fetchInventoryThunk } from '@/features/inventory/inventorySlice';

export function useInventoryAlerts(autoFetch = false) {
  const dispatch = useAppDispatch();
  const { items, alerts, loading } = useAppSelector((s) => s.inventory);

  useEffect(() => {
    if (autoFetch && items.length === 0) {
      dispatch(fetchInventoryThunk());
    }
  }, [autoFetch, items.length, dispatch]);

  return {
    items,
    alerts,
    loading,
    criticalCount: alerts.filter((a) => a.severity === 'CRITICAL').length,
    warningCount: alerts.filter((a) => a.severity === 'WARNING').length,
  };
}
