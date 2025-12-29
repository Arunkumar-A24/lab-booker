import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { LabZone, LAB_ZONES, TIME_SLOTS, formatTime, Booking } from '@/types/booking';

interface NewBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedLab: LabZone | null;
  selectedDate: Date | null;
  onBook: (labZone: LabZone, date: Date, startTime: string, endTime: string) => Promise<{ success: boolean; error?: string }>;
  checkOverlap: (startTime: string, endTime: string) => Booking | null;
}

export function NewBookingDialog({
  open,
  onOpenChange,
  selectedLab,
  selectedDate,
  onBook,
  checkOverlap,
}: NewBookingDialogProps) {
  const [labZone, setLabZone] = useState<LabZone | ''>('');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setLabZone(selectedLab || '');
      setDate(selectedDate || undefined);
      setStartTime('');
      setEndTime('');
      setError('');
    }
  }, [open, selectedLab, selectedDate]);

  const handleSubmit = async () => {
    setError('');

    if (!labZone) {
      setError('Please select a lab zone');
      return;
    }
    if (!date) {
      setError('Please select a date');
      return;
    }
    if (!startTime) {
      setError('Please select a start time');
      return;
    }
    if (!endTime) {
      setError('Please select an end time');
      return;
    }
    if (startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    // Check for overlap
    const overlap = checkOverlap(startTime, endTime);
    if (overlap) {
      setError(
        `This time slot conflicts with an existing booking by ${overlap.profiles?.username || 'another user'} (${formatTime(overlap.start_time)} - ${formatTime(overlap.end_time)})`
      );
      return;
    }

    setLoading(true);
    const result = await onBook(labZone, date, startTime, endTime);
    setLoading(false);

    if (result.success) {
      onOpenChange(false);
    } else {
      setError(result.error || 'Failed to create booking');
    }
  };

  const availableEndTimes = TIME_SLOTS.filter((time) => time > startTime);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New Booking</DialogTitle>
          <DialogDescription>
            Select a lab zone, date, and time range for your booking.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Lab Zone Selection */}
          <div className="space-y-2">
            <Label>Lab Zone</Label>
            <Select value={labZone} onValueChange={(v) => setLabZone(v as LabZone)}>
              <SelectTrigger>
                <SelectValue placeholder="Select lab zone" />
              </SelectTrigger>
              <SelectContent>
                {LAB_ZONES.map((lab) => (
                  <SelectItem key={lab.id} value={lab.id}>
                    {lab.name} - {lab.description}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date Selection */}
          <div className="space-y-2">
            <Label>Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn('w-full justify-start text-left font-normal', !date && 'text-muted-foreground')}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : 'Select date'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Time</Label>
              <Select value={startTime} onValueChange={setStartTime}>
                <SelectTrigger>
                  <SelectValue placeholder="Start" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.slice(0, -1).map((time) => (
                    <SelectItem key={time} value={time}>
                      {formatTime(time)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>End Time</Label>
              <Select value={endTime} onValueChange={setEndTime} disabled={!startTime}>
                <SelectTrigger>
                  <SelectValue placeholder="End" />
                </SelectTrigger>
                <SelectContent>
                  {availableEndTimes.map((time) => (
                    <SelectItem key={time} value={time}>
                      {formatTime(time)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {error && <div className="notification-banner notification-error text-sm">{error}</div>}
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Booking...' : 'Confirm Booking'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
