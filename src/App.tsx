import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FleetSection } from './components/FleetSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { BookingModal } from './components/BookingModal';
import { LookupModal } from './components/LookupModal';
import { OperationsDrawer } from './components/OperationsDrawer';
import type {
  AddonOption,
  BookingRecord,
  BranchOption,
  TripSearchState,
  Vehicle,
} from './types';
import { toLocalInputValue } from './utils/format';

function getInitialDates() {
  const pickup = new Date();
  pickup.setDate(pickup.getDate() + 1);
  pickup.setHours(10, 0, 0, 0);

  const ret = new Date(pickup);
  ret.setDate(ret.getDate() + 3);
  ret.setHours(10, 0, 0, 0);

  return {
    pickupAt: toLocalInputValue(pickup),
    returnAt: toLocalInputValue(ret),
  };
}

export function App() {
  const initialDates = getInitialDates();
  const [trip, setTrip] = useState<TripSearchState>({
    pickupBranch: 'thonglor',
    returnBranch: 'thonglor',
    sameReturnBranch: true,
    pickupAt: initialDates.pickupAt,
    returnAt: initialDates.returnAt,
  });

  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [addons, setAddons] = useState<AddonOption[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loadingFleet, setLoadingFleet] = useState(true);

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [lookupOpen, setLookupOpen] = useState(false);
  const [opsOpen, setOpsOpen] = useState(false);

  const loadMeta = useCallback(async () => {
    const res = await fetch('/api/meta');
    if (res.ok) {
      const data = await res.json();
      setBranches(data.branches);
      setAddons(data.addons);
    }
  }, []);

  const loadVehicles = useCallback(async (pickupAt: string, returnAt: string) => {
    setLoadingFleet(true);
    try {
      const params = new URLSearchParams();
      if (pickupAt && returnAt && returnAt > pickupAt) {
        params.set('pickup_at', pickupAt);
        params.set('return_at', returnAt);
      }
      const res = await fetch(`/api/vehicles?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setVehicles(data.vehicles);
      }
    } finally {
      setLoadingFleet(false);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    const res = await fetch('/api/bookings');
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings);
    }
  }, []);

  useEffect(() => {
    void loadMeta();
    void loadBookings();
  }, [loadMeta, loadBookings]);

  useEffect(() => {
    void loadVehicles(trip.pickupAt, trip.returnAt);
  }, [trip.pickupAt, trip.returnAt, loadVehicles]);

  const scrollToFleet = () => {
    document.getElementById('fleet')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleRefreshAll = () => {
    void loadBookings();
    void loadVehicles(trip.pickupAt, trip.returnAt);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141615]">
      <Navbar
        bookingsCount={bookings.length}
        onOpenLookup={() => setLookupOpen(true)}
        onOpenOperations={() => setOpsOpen(true)}
      />

      <main>
        <HeroSection
          branches={branches}
          trip={trip}
          onChangeTrip={setTrip}
          onExploreFleet={scrollToFleet}
        />

        <FleetSection
          vehicles={vehicles}
          loading={loadingFleet}
          pickupAt={trip.pickupAt}
          returnAt={trip.returnAt}
          onSelectVehicle={(vehicle) => setSelectedVehicle(vehicle)}
        />

        <HowItWorksSection />
      </main>

      <footer className="border-t border-[#E6E4DD] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-5 py-10 text-xs text-[#7A7872] sm:flex-row sm:items-center sm:px-8">
          <div>
            <span className="font-semibold tracking-[0.18em] text-[#141615]">ECOCAR</span>{' '}
            <span>· บริการเช่ารถยนต์ไฟฟ้าระดับพรีเมียม</span>
          </div>
          <div className="flex flex-wrap gap-6">
            <span>สาขาทองหล่อ · สุวรรณภูมิ · ดอนเมือง · เชียงใหม่ · ภูเก็ต</span>
            <span>สายด่วน 24 ชม. 02-098-7654</span>
          </div>
        </div>
      </footer>

      {selectedVehicle && (
        <BookingModal
          vehicle={selectedVehicle}
          trip={trip}
          branches={branches}
          addons={addons}
          onClose={() => setSelectedVehicle(null)}
          onBookingCreated={() => handleRefreshAll()}
        />
      )}

      {lookupOpen && (
        <LookupModal
          branches={branches}
          onClose={() => setLookupOpen(false)}
          onStatusChanged={handleRefreshAll}
        />
      )}

      {opsOpen && (
        <OperationsDrawer
          bookings={bookings}
          branches={branches}
          addons={addons}
          onClose={() => setOpsOpen(false)}
          onStatusUpdated={handleRefreshAll}
        />
      )}
    </div>
  );
}

export default App;
