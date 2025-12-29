import { Booking, formatTime, LAB_ZONES } from '@/types/booking';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Clock, User } from 'lucide-react';

interface BookingListProps {
  bookings: Booking[];
  showLabColumn?: boolean;
}

export function BookingList({ bookings, showLabColumn = false }: BookingListProps) {
  if (bookings.length === 0) {
    return (
      <div className="bg-card rounded-lg border border-border p-8 text-center">
        <p className="text-muted-foreground">No bookings to display.</p>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-lg border border-border overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            {showLabColumn && <TableHead>Lab</TableHead>}
            <TableHead>Date</TableHead>
            <TableHead>Time Range</TableHead>
            <TableHead>Booked By</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {bookings.map((booking) => {
            const labInfo = LAB_ZONES.find((l) => l.id === booking.lab_zone);
            return (
              <TableRow key={booking.id}>
                {showLabColumn && (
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
                )}
                <TableCell className="font-medium">
                  {new Date(booking.booking_date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                  })}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5 text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>
                      {formatTime(booking.start_time)} - {formatTime(booking.end_time)}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-1.5">
                    <User className="w-4 h-4 text-muted-foreground" />
                    <span className="font-medium">{booking.profiles?.username || 'Unknown'}</span>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
