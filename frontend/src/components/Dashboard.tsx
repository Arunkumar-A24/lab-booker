import { useState } from 'react';
import { format } from 'date-fns';
import { CalendarIcon, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { LabSelector } from '@/components/LabSelector';
import { BookingTimeline } from '@/components/BookingTimeline';
import { BookingList } from '@/components/BookingList';
import { NewBookingDialog } from '@/components/NewBookingDialog';
import { useBookings } from '@/hooks/useBookings';
import { LabZone } from '@/types/booking';
import { Profile } from '@/types/booking';

interface DashboardProps {
  profile: Profile;
  onNotification: (type: 'success' | 'error', message: string) => void;
}

export function Dashboard({ profile, onNotification }: DashboardProps) {
  const [selectedLab, setSelectedLab] = useState<LabZone | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);

  const { bookings, loading, checkOverlap, createBooking } = useBookings(selectedLab, selectedDate);

  const handleBook = async (labZone: LabZone, date: Date, startTime: string, endTime: string) => {
    const dateStr = date.toISOString().split('T')[0];
    const { error } = await createBooking(profile.id, labZone, dateStr, startTime, endTime);

    if (error) {
      return { success: false, error: error.message };
    }

    onNotification('success', `Successfully booked ${labZone.charAt(0).toUpperCase() + labZone.slice(1)} Lab for ${format(date, 'MMM d, yyyy')}`);
    return { success: true };
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Lab Booking Dashboard</h2>
          <p className="text-sm text-muted-foreground">Select a lab and date to view availability</p>
        </div>
        <Button onClick={() => setBookingDialogOpen(true)} size="lg" className="gap-2 w-full sm:w-auto">
          <Plus className="w-5 h-5" />
          New Booking
        </Button>
      </div>

      {/* Lab Selection */}
      <section>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Select Lab Zone</h3>
        <LabSelector selectedLab={selectedLab} onSelectLab={setSelectedLab} />
      </section>

      {/* Date Selection */}
      <section>
        <h3 className="text-sm font-medium text-muted-foreground mb-3">Select Date</h3>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full sm:w-[280px] justify-start text-left font-normal',
                !selectedDate && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, 'EEEE, MMMM d, yyyy') : 'Select date'}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate || undefined}
              onSelect={(date) => setSelectedDate(date || null)}
              initialFocus
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </section>

      {/* Availability View */}
      {selectedLab && selectedDate && (
        <section className="space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground">
            Availability for{' '}
            <span className="text-foreground font-semibold">
              {selectedLab.charAt(0).toUpperCase() + selectedLab.slice(1)} Lab
            </span>{' '}
            on{' '}
            <span className="text-foreground font-semibold">{format(selectedDate, 'MMMM d, yyyy')}</span>
          </h3>

          {loading ? (
            <div className="bg-card rounded-lg border border-border p-8 text-center">
              <p className="text-muted-foreground">Loading bookings...</p>
            </div>
          ) : (
            <>
              <BookingTimeline bookings={bookings} labZone={selectedLab} />
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-3">Booking Details</h4>
                <BookingList bookings={bookings} />
              </div>
            </>
          )}
        </section>
      )}

      {/* Prompt to select lab */}
      {!selectedLab && (
        <div className="bg-card rounded-lg border border-border p-12 text-center">
          <p className="text-muted-foreground">Please select a lab zone above to view availability.</p>
        </div>
      )}

      {/* New Booking Dialog */}
      <NewBookingDialog
        open={bookingDialogOpen}
        onOpenChange={setBookingDialogOpen}
        selectedLab={selectedLab}
        selectedDate={selectedDate}
        onBook={handleBook}
        checkOverlap={checkOverlap}
      />
    </div>
  );
}
