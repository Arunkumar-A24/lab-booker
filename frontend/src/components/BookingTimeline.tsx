import { Booking, LabZone, formatTime } from '@/types/booking';

interface BookingTimelineProps {
  bookings: Booking[];
  labZone: LabZone;
}

export function BookingTimeline({ bookings, labZone }: BookingTimelineProps) {
  const startHour = 6;
  const endHour = 22;
  const totalHours = endHour - startHour;

  const getPositionPercent = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes;
    const startMinutes = startHour * 60;
    const endMinutes = endHour * 60;
    return ((totalMinutes - startMinutes) / (endMinutes - startMinutes)) * 100;
  };

  const getWidthPercent = (startTime: string, endTime: string): number => {
    return getPositionPercent(endTime) - getPositionPercent(startTime);
  };

  const hours = Array.from({ length: totalHours + 1 }, (_, i) => startHour + i);

  return (
    <div className="bg-card rounded-lg border border-border p-4">
      <h3 className="font-semibold text-foreground mb-4">Timeline View</h3>
      
      {/* Hour labels */}
      <div className="relative h-6 mb-2">
        {hours.map((hour, index) => (
          <div
            key={hour}
            className="absolute text-xs text-muted-foreground"
            style={{ left: `${(index / totalHours) * 100}%`, transform: 'translateX(-50%)' }}
          >
            {hour % 12 || 12}{hour >= 12 ? 'PM' : 'AM'}
          </div>
        ))}
      </div>

      {/* Timeline bar */}
      <div className="relative h-12 bg-muted rounded-lg overflow-hidden">
        {/* Hour markers */}
        {hours.map((hour, index) => (
          <div
            key={hour}
            className="absolute top-0 bottom-0 border-l border-border"
            style={{ left: `${(index / totalHours) * 100}%` }}
          />
        ))}

        {/* Bookings */}
        {bookings.map((booking) => (
          <div
            key={booking.id}
            className={`timeline-slot timeline-slot-${labZone}`}
            style={{
              left: `${getPositionPercent(booking.start_time)}%`,
              width: `${getWidthPercent(booking.start_time, booking.end_time)}%`,
            }}
            title={`${booking.profiles?.username || 'Unknown'}: ${formatTime(booking.start_time)} - ${formatTime(booking.end_time)}`}
          >
            {booking.profiles?.username}
          </div>
        ))}
      </div>

      {bookings.length === 0 && (
        <p className="text-sm text-muted-foreground mt-3 text-center">
          No bookings for this date. All time slots are available.
        </p>
      )}
    </div>
  );
}
