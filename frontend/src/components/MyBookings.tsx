import { useState } from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Booking, formatTime, LAB_ZONES, TIME_SLOTS } from '@/types/booking';
import { Clock, Edit, Trash2, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface MyBookingsProps {
  bookings: Booking[];
  loading: boolean;
  onRefetch: () => void;
  onNotification: (type: 'success' | 'error', message: string) => void;
}

export function MyBookings({ bookings, loading, onRefetch, onNotification }: MyBookingsProps) {
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [deletingBooking, setDeletingBooking] = useState<Booking | null>(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingBookings = bookings.filter((b) => new Date(b.booking_date) >= today);
  const pastBookings = bookings.filter((b) => new Date(b.booking_date) < today);

  const handleEdit = (booking: Booking) => {
    setEditingBooking(booking);
    setStartTime(booking.start_time);
    setEndTime(booking.end_time);
    setError('');
  };

  const handleSaveEdit = async () => {
    if (!editingBooking) return;
    setError('');

    if (startTime >= endTime) {
      setError('End time must be after start time');
      return;
    }

    // Check for overlap with other bookings on the same date/lab
    const dateStr = editingBooking.booking_date;
    const { data: existingBookings } = await supabase
      .from('bookings')
      .select('*')
      .eq('lab_zone', editingBooking.lab_zone)
      .eq('booking_date', dateStr)
      .neq('id', editingBooking.id);

    if (existingBookings) {
      for (const booking of existingBookings) {
        if (startTime < booking.end_time && endTime > booking.start_time) {
          setError(`This time conflicts with another booking (${formatTime(booking.start_time)} - ${formatTime(booking.end_time)})`);
          return;
        }
      }
    }

    setActionLoading(true);
    const { error: updateError } = await supabase
      .from('bookings')
      .update({ start_time: startTime, end_time: endTime })
      .eq('id', editingBooking.id);

    setActionLoading(false);

    if (updateError) {
      setError('Failed to update booking');
    } else {
      setEditingBooking(null);
      onRefetch();
      onNotification('success', 'Booking updated successfully');
    }
  };

  const handleDelete = async () => {
    if (!deletingBooking) return;

    setActionLoading(true);
    const { error: deleteError } = await supabase
      .from('bookings')
      .delete()
      .eq('id', deletingBooking.id);

    setActionLoading(false);

    if (deleteError) {
      onNotification('error', 'Failed to cancel booking');
    } else {
      setDeletingBooking(null);
      onRefetch();
      onNotification('success', 'Booking cancelled successfully');
    }
  };

  const availableEndTimes = TIME_SLOTS.filter((time) => time > startTime);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-muted-foreground">Loading your bookings...</div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Upcoming Bookings */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4">Upcoming Bookings</h2>
        {upcomingBookings.length === 0 ? (
          <div className="bg-card rounded-lg border border-border p-8 text-center">
            <p className="text-muted-foreground">You have no upcoming bookings.</p>
          </div>
        ) : (
          <div className="bg-card rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lab</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time Range</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upcomingBookings.map((booking) => {
                  const labInfo = LAB_ZONES.find((l) => l.id === booking.lab_zone);
                  return (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
                            booking.lab_zone === 'green'
                              ? 'bg-[hsl(var(--lab-green-bg))] text-[hsl(142,71%,30%)]'
                              : booking.lab_zone === 'yellow'
                              ? 'bg-[hsl(var(--lab-yellow-bg))] text-[hsl(45,93%,30%)]'
                              : 'bg-[hsl(var(--lab-red-bg))] text-[hsl(0,84%,40%)]'
                          }`}
                        >
                          {labInfo?.name}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium">
                        {format(new Date(booking.booking_date), 'EEE, MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>
                            {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleEdit(booking)}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => setDeletingBooking(booking)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Past Bookings */}
      {pastBookings.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-foreground mb-4">Past Bookings</h2>
          <div className="bg-card rounded-lg border border-border overflow-hidden opacity-75">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Lab</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Time Range</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pastBookings.map((booking) => {
                  const labInfo = LAB_ZONES.find((l) => l.id === booking.lab_zone);
                  return (
                    <TableRow key={booking.id}>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                          {labInfo?.name}
                        </span>
                      </TableCell>
                      <TableCell className="font-medium text-muted-foreground">
                        {format(new Date(booking.booking_date), 'EEE, MMM d, yyyy')}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          <span>
                            {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={!!editingBooking} onOpenChange={(open) => !open && setEditingBooking(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Booking</DialogTitle>
            <DialogDescription>
              Update the time range for your booking.
            </DialogDescription>
          </DialogHeader>
          {editingBooking && (
            <div className="space-y-4 py-4">
              <div className="text-sm text-muted-foreground">
                <strong>{LAB_ZONES.find((l) => l.id === editingBooking.lab_zone)?.name}</strong> on{' '}
                {format(new Date(editingBooking.booking_date), 'EEEE, MMMM d, yyyy')}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Time</Label>
                  <Select value={startTime} onValueChange={setStartTime}>
                    <SelectTrigger>
                      <SelectValue />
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
                  <Select value={endTime} onValueChange={setEndTime}>
                    <SelectTrigger>
                      <SelectValue />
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
          )}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setEditingBooking(null)}>
              Cancel
            </Button>
            <Button onClick={handleSaveEdit} disabled={actionLoading}>
              {actionLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingBooking} onOpenChange={(open) => !open && setDeletingBooking(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-destructive" />
              Cancel Booking
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this booking? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {deletingBooking && (
            <div className="py-4">
              <div className="bg-muted rounded-lg p-4">
                <p className="font-medium">
                  {LAB_ZONES.find((l) => l.id === deletingBooking.lab_zone)?.name}
                </p>
                <p className="text-sm text-muted-foreground">
                  {format(new Date(deletingBooking.booking_date), 'EEEE, MMMM d, yyyy')}
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatTime(deletingBooking.start_time)} - {formatTime(deletingBooking.end_time)}
                </p>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setDeletingBooking(null)}>
              Keep Booking
            </Button>
            <Button variant="destructive" onClick={handleDelete} disabled={actionLoading}>
              {actionLoading ? 'Cancelling...' : 'Cancel Booking'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
