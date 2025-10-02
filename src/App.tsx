import { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { 
  Cog, 
  Zap, 
  Settings, 
  Wrench, 
  Calendar,
  Package,
  AlertTriangle,
  CheckCircle,
  Clock,
  Users,
  TrendingUp,
  Shield,
  Award,
  Gauge
} from 'lucide-react';
import { DashboardSection } from './components/DashboardSection';
import { useUrlParams } from './hooks/useUrlParams';
import { 
  machinesApi, 
  breakdownMaintenanceApi, 
  periodicMaintenanceApi, 
  sparePartsApi, 
  equipmentApi,
  machineCountsApi,
  maintenanceCountsApi,
  sparePartsCountsApi,
  equipmentCountsApi
} from './services/api';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      refetchOnWindowFocus: false,
    },
  },
});

function Dashboard() {
  const { unitId } = useUrlParams();

  // Create optimized tiles that use chart API for counts but original API for data
  const createOptimizedTile = (title: string, countFn: () => Promise<number>, dataFn: () => Promise<any>, icon: any, color: string, dataType: any) => ({
    title,
    queryKey: `${title.toLowerCase().replace(/\s+/g, '-')}-${unitId || 'all'}`,
    queryFn: countFn,
    dataFn, // Keep original data function for table view
    icon,
    color,
    dataType
  });

  const machinesTiles = [
    createOptimizedTile(
      'Total Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(undefined, unitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => machinesApi.getAll(undefined, {}, unitId),
      Cog,
      'border-l-blue-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Active Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(undefined, unitId);
        return counts['Active'] || 0;
      },
      () => machinesApi.getByStatus('Active', undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Under Service',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(undefined, unitId);
        return counts['Service'] || 0;
      },
      () => machinesApi.getByStatus('Service', undefined, unitId),
      Wrench,
      'border-l-yellow-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Idle Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(undefined, unitId);
        return counts['Idle'] || 0;
      },
      () => machinesApi.getByStatus('Idle', undefined, unitId),
      Clock,
      'border-l-gray-500',
      'machine' as const
    ),
    createOptimizedTile(
      'In Transit',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(undefined, unitId);
        return counts['Moving'] || 0;
      },
      () => machinesApi.getByStatus('Moving', undefined, unitId),
      TrendingUp,
      'border-l-purple-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Owned Machines',
      async () => {
        const counts = await machineCountsApi.getOwnershipCounts(undefined, unitId);
        return counts['Owned'] || 0;
      },
      () => machinesApi.getByOwnership('Owned', undefined, unitId),
      Users,
      'border-l-indigo-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Rented Machines',
      async () => {
        const counts = await machineCountsApi.getOwnershipCounts(undefined, unitId);
        return counts['Rented'] || 0;
      },
      () => machinesApi.getByOwnership('Rented', undefined, unitId),
      Package,
      'border-l-orange-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Demo Machines',
      async () => {
        const counts = await machineCountsApi.getOwnershipCounts(undefined, unitId);
        return counts['Demo'] || 0;
      },
      () => machinesApi.getByOwnership('Demo', undefined, unitId),
      Settings,
      'border-l-pink-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Broken Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(undefined, unitId);
        return counts['Breakdown'] || 0;
      },
      () => machinesApi.getByStatus('Breakdown', undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Stopped Machines',
      async () => {
        const counts = await machineCountsApi.getStatusCounts(undefined, unitId);
        return counts['Stopped'] || 0;
      },
      () => machinesApi.getByStatus('Stopped', undefined, unitId),
      Wrench,
      'border-l-yellow-500',
      'machine' as const
    ),
    createOptimizedTile(
      'AMC Expiring',
      async () => {
        const counts = await machineCountsApi.getAMCCounts(undefined, unitId);
        return counts['Expiring'] || 0;
      },
      () => machinesApi.getByAMC('Expiring', undefined, unitId),
      TrendingUp,
      'border-l-purple-500',
      'machine' as const
    )
  ];

  const amcWarrantyTiles = [
    createOptimizedTile(
      'AMC Active',
      async () => {
        const counts = await machineCountsApi.getAMCCounts(undefined, unitId);
        return counts['Yes'] || 0;
      },
      () => machinesApi.getByAMC('Yes', undefined, unitId),
      Shield,
      'border-l-green-500',
      'machine' as const
    ),
    createOptimizedTile(
      'No AMC',
      async () => {
        const counts = await machineCountsApi.getAMCCounts(undefined, unitId);
        return counts['No'] || 0;
      },
      () => machinesApi.getByAMC('No', undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Under Warranty',
      async () => {
        const counts = await machineCountsApi.getWarrantyCounts(undefined, unitId);
        return counts['Yes'] || 0;
      },
      () => machinesApi.getByWarranty('Yes', undefined, unitId),
      Award,
      'border-l-blue-500',
      'machine' as const
    ),
    createOptimizedTile(
      'No Warranty',
      async () => {
        const counts = await machineCountsApi.getWarrantyCounts(undefined, unitId);
        return counts['No'] || 0;
      },
      () => machinesApi.getByWarranty('No', undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'machine' as const
    )
  ];

  const calibrationTiles = [
    createOptimizedTile(
      'Calibration Required',
      async () => {
        const counts = await machineCountsApi.getCalibrationCounts(undefined, unitId);
        return counts['Yes'] || 0;
      },
      () => machinesApi.getByCalibration('Yes', undefined, unitId),
      Gauge,
      'border-l-yellow-500',
      'machine' as const
    ),
    createOptimizedTile(
      'No Calibration',
      async () => {
        const counts = await machineCountsApi.getCalibrationCounts(undefined, unitId);
        return counts['No'] || 0;
      },
      () => machinesApi.getByCalibration('No', undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'machine' as const
    ),
    createOptimizedTile(
      'Calibration Due',
      async () => {
        const counts = await machineCountsApi.getCalibrationCounts(undefined, unitId);
        return counts['Due'] || 0;
      },
      () => machinesApi.getByCalibration('Due', undefined, unitId),
      Gauge,
      'border-l-yellow-500',
      'machine' as const
    )
  ];

  const breakdownMaintenanceTiles = [
    createOptimizedTile(
      'Total Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => breakdownMaintenanceApi.getAll(undefined, {}, undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Assigned Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return counts['Assigned'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Assigned', undefined, undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Escalated Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return (counts['Escalated To Floor Manager'] || 0) + (counts['Escalated To Head Mech'] || 0) + (counts['Escalated To Unit Manager'] || 0);
      },
      () => breakdownMaintenanceApi.getByStatus('Escalated', undefined, undefined, unitId),
      TrendingUp,
      'border-l-orange-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Not Attended Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return counts['Not Attended'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Not Attended', undefined, undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Pending Approval',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return (counts['Pending Approval by Head Elec'] || 0) + (counts['Pending Approval by Head Mech'] || 0);
      },
      () => breakdownMaintenanceApi.getByStatus('Pending Approval', undefined, undefined, unitId),
      Clock,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Resolved Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return counts['Resolved'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Resolved', undefined, undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Electrical Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownCategoryCounts(undefined, unitId);
        return counts['Electrical Breakdown'] || 0;
      },
      () => breakdownMaintenanceApi.getByCategory('Electrical Breakdown', undefined, undefined, unitId),
      Zap,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Mechanical Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownCategoryCounts(undefined, unitId);
        return counts['Mechanical Breakdown'] || 0;
      },
      () => breakdownMaintenanceApi.getByCategory('Mechanical Breakdown', undefined, undefined, unitId),
      Cog,
      'border-l-orange-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Pending Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return counts['Pending'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Pending', undefined, undefined, unitId),
      Clock,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Completed Breakdown',
      async () => {
        const counts = await maintenanceCountsApi.getBreakdownStatusCounts(undefined, unitId);
        return counts['Completed'] || 0;
      },
      () => breakdownMaintenanceApi.getByStatus('Completed', undefined, undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    )
  ];

  const periodicMaintenanceTiles = [
    createOptimizedTile(
      'Total Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => periodicMaintenanceApi.getAll(undefined, {}, undefined, unitId),
      Calendar,
      'border-l-blue-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Assigned Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return counts['Assigned'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Assigned', undefined, undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Not Attended Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return counts['Not Attended'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Not Attended', undefined, undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Escalated Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return (counts['Escalated To Floor Manager'] || 0) + (counts['Escalated To Head Mech'] || 0) + (counts['Escalated To Unit Manager'] || 0);
      },
      () => periodicMaintenanceApi.getByStatus('Escalated', undefined, undefined, unitId),
      TrendingUp,
      'border-l-orange-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Pending Approval Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return (counts['Pending Approval by Floor Manager'] || 0) + (counts['Pending Approval by Head Mech'] || 0) + (counts['Pending Approval by Unit Manager'] || 0);
      },
      () => periodicMaintenanceApi.getByStatus('Pending Approval', undefined, undefined, unitId),
      Clock,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Resolved Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return counts['Resolved'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Resolved', undefined, undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Pending Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return counts['Pending'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Pending', undefined, undefined, unitId),
      Clock,
      'border-l-yellow-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Upcoming Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return counts['Upcoming'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Upcoming', undefined, undefined, unitId),
      Calendar,
      'border-l-purple-500',
      'maintenance' as const
    ),
    createOptimizedTile(
      'Completed Periodic',
      async () => {
        const counts = await maintenanceCountsApi.getPeriodicStatusCounts(undefined, unitId);
        return counts['Completed'] || 0;
      },
      () => periodicMaintenanceApi.getByStatus('Completed', undefined, undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'maintenance' as const
    )
  ];

  const sparePartsTiles = [
    createOptimizedTile(
      'Total Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(undefined, unitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => sparePartsApi.getAll(undefined, {}, unitId),
      Package,
      'border-l-blue-500',
      'sparepart' as const
    ),
    createOptimizedTile(
      'In Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(undefined, unitId);
        return counts['In Stock'] || 0;
      },
      () => sparePartsApi.getByStatus('In Stock', undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'sparepart' as const
    ),
    createOptimizedTile(
      'Critical Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(undefined, unitId);
        return counts['Critical'] || 0;
      },
      () => sparePartsApi.getByStatus('Critical', undefined, unitId),
      AlertTriangle,
      'border-l-yellow-500',
      'sparepart' as const
    ),
    createOptimizedTile(
      'Out of Stock',
      async () => {
        const counts = await sparePartsCountsApi.getStatusCounts(undefined, unitId);
        return counts['Out of Stock'] || 0;
      },
      () => sparePartsApi.getByStatus('Out of Stock', undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'sparepart' as const
    )
  ];

  const electricalUtilityTiles = [
    createOptimizedTile(
      'Total Equipment',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(undefined, unitId);
        return Object.values(counts).reduce((sum, count) => sum + count, 0);
      },
      () => equipmentApi.getAll(undefined, {}, unitId),
      Zap,
      'border-l-blue-500',
      'equipment' as const
    ),
    createOptimizedTile(
      'Active Equipment',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(undefined, unitId);
        return counts['Working'] || 0;
      },
      () => equipmentApi.getByStatus('Working', undefined, unitId),
      CheckCircle,
      'border-l-green-500',
      'equipment' as const
    ),
    createOptimizedTile(
      'Under Service',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(undefined, unitId);
        return counts['Repair'] || 0;
      },
      () => equipmentApi.getByStatus('Repair', undefined, unitId),
      Wrench,
      'border-l-yellow-500',
      'equipment' as const
    ),
    createOptimizedTile(
      'Not Working',
      async () => {
        const counts = await equipmentCountsApi.getStatusCounts(undefined, unitId);
        return counts['Not Working'] || 0;
      },
      () => equipmentApi.getByStatus('Not Working', undefined, unitId),
      AlertTriangle,
      'border-l-red-500',
      'equipment' as const
    )
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {!unitId ? (
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Unit Dashboard</h1>
            <p className="text-gray-600">Please select a unit from the URL (e.g., ?unit=u1)</p>
          </div>
        </div>
      ) : (
        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Unit Asset Management Dashboard</h1>
            <p className="text-gray-600 mt-2">Unit: {unitId}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <DashboardSection 
              title="Machines" 
              tiles={machinesTiles} 
              sectionIcon={Cog}
              sectionColor="border-l-blue-500"
            />
            <DashboardSection 
              title="AMC/Warranty Status" 
              tiles={amcWarrantyTiles}
              sectionIcon={Shield}
              sectionColor="border-l-green-500"
            />
            <DashboardSection 
              title="Calibration" 
              tiles={calibrationTiles}
              sectionIcon={Gauge}
              sectionColor="border-l-yellow-500"
            />
            <DashboardSection 
              title="Breakdown Maintenance" 
              tiles={breakdownMaintenanceTiles}
              sectionIcon={AlertTriangle}
              sectionColor="border-l-red-500"
            />
            <DashboardSection 
              title="Periodic Maintenance" 
              tiles={periodicMaintenanceTiles}
              sectionIcon={Calendar}
              sectionColor="border-l-blue-500"
            />
            <DashboardSection 
              title="Spare Parts" 
              tiles={sparePartsTiles}
              sectionIcon={Package}
              sectionColor="border-l-purple-500"
            />
            <DashboardSection 
              title="Electrical and Utility" 
              tiles={electricalUtilityTiles}
              sectionIcon={Zap}
              sectionColor="border-l-orange-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Dashboard />
    </QueryClientProvider>
  );
}

export default App;