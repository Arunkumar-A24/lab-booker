import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Booking, LabZone } from '@/types/booking';

export function useBookings(selectedLab: LabZone | null, selectedDate: Date | null) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchBookings = useCallback(async () => {
    if (!selectedLab || !selectedDate) {
      setBookings([]);
      return;
    }

    setLoading(true);
    const dateStr = selectedDate.toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        profiles (
          username,
          email
        )
      `)
      .eq('lab_zone', selectedLab)
      .eq('booking_date', dateStr)
      .order('start_time', { ascending: true });

    if (!error && data) {
      setBookings(data as unknown as Booking[]);
    }
    setLoading(false);
  }, [selectedLab, selectedDate]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('bookings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
        },
        () => {
          fetchBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchBookings]);

  const checkOverlap = (startTime: string, endTime: string, excludeId?: string): Booking | null => {
    for (const booking of bookings) {
      if (excludeId && booking.id === excludeId) continue;
      
      // Check if time ranges overlap
      if (startTime < booking.end_time && endTime > booking.start_time) {
        return booking;
      }
    }
    return null;
  };

  const createBooking = async (
    userId: string,
    labZone: LabZone,
    bookingDate: string,
    startTime: string,
    endTime: string
  ) => {
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        user_id: userId,
        lab_zone: labZone,
        booking_date: bookingDate,
        start_time: startTime,
        end_time: endTime,
      })
      .select()
      .single();

    return { data, error };
  };

  const updateBooking = async (
    bookingId: string,
    startTime: string,
    endTime: string
  ) => {
    const { data, error } = await supabase
      .from('bookings')
      .update({
        start_time: startTime,
        end_time: endTime,
      })
      .eq('id', bookingId)
      .select()
      .single();

    return { data, error };
  };

  const deleteBooking = async (bookingId: string) => {
    const { error } = await supabase
      .from('bookings')
      .delete()
      .eq('id', bookingId);

    return { error };
  };

  return {
    bookings,
    loading,
    checkOverlap,
    createBooking,
    updateBooking,
    deleteBooking,
    refetch: fetchBookings,
  };
}

export function useMyBookings(userId: string | undefined) {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMyBookings = useCallback(async () => {
    if (!userId) {
      setBookings([]);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        profiles (
          username,
          email
        )
      `)
      .eq('user_id', userId)
      .order('booking_date', { ascending: true })
      .order('start_time', { ascending: true });

    if (!error && data) {
      setBookings(data as unknown as Booking[]);
    }
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  // Real-time subscription
  useEffect(() => {
    const channel = supabase
      .channel('my-bookings-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings',
        },
        () => {
          fetchMyBookings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchMyBookings]);

  return {
    bookings,
    loading,
    refetch: fetchMyBookings,
  };
}
