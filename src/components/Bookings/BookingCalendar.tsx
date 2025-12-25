import { useState, useEffect } from 'react';
import { Calendar, Clock, Users, Plus, X, Check } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Database } from '../../lib/database.types';

type BookingSlot = Database['public']['Tables']['booking_slots']['Row'];
type Booking = Database['public']['Tables']['bookings']['Row'];
type Member = Database['public']['Tables']['members']['Row'];

interface BookingWithMember extends Booking {
  members: Member;
}

interface SlotWithBookings extends BookingSlot {
  bookingCount: number;
  bookings: BookingWithMember[];
}

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export default function BookingCalendar() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [slots, setSlots] = useState<SlotWithBookings[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState('');

  useEffect(() => {
    loadData();
  }, [selectedDate]);

  const loadData = async () => {
    try {
      const dayOfWeek = selectedDate.getDay();
      const dateString = selectedDate.toISOString().split('T')[0];

      const [slotsRes, bookingsRes, membersRes] = await Promise.all([
        supabase
          .from('booking_slots')
          .select('*')
          .eq('day_of_week', dayOfWeek)
          .eq('is_active', true)
          .order('start_time'),
        supabase
          .from('bookings')
          .select('*, members(*)')
          .eq('booking_date', dateString)
          .in('status', ['confirmed', 'completed']),
        supabase
          .from('members')
          .select('*')
          .eq('status', 'active')
          .order('full_name'),
      ]);

      if (slotsRes.data && bookingsRes.data) {
        const slotsWithBookings: SlotWithBookings[] = slotsRes.data.map(slot => {
          const slotBookings = (bookingsRes.data as BookingWithMember[]).filter(
            b => b.slot_id === slot.id
          );
          return {
            ...slot,
            bookingCount: slotBookings.length,
            bookings: slotBookings,
          };
        });
        setSlots(slotsWithBookings);
      }

      if (membersRes.data) setMembers(membersRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBooking = async (slotId: string) => {
    if (!selectedMember) return;

    try {
      const { error } = await supabase
        .from('bookings')
        .insert([{
          member_id: selectedMember,
          slot_id: slotId,
          booking_date: selectedDate.toISOString().split('T')[0],
          status: 'confirmed',
        }]);

      if (error) throw error;

      setShowBookingForm(null);
      setSelectedMember('');
      await loadData();
    } catch (error) {
      console.error('Error creating booking:', error);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', bookingId);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error cancelling booking:', error);
    }
  };

  const handleMarkAttended = async (bookingId: string) => {
    try {
      const { error } = await supabase
        .from('bookings')
        .update({ attended: true, status: 'completed' })
        .eq('id', bookingId);

      if (error) throw error;
      await loadData();
    } catch (error) {
      console.error('Error marking attendance:', error);
    }
  };

  const changeDate = (days: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
  };

  const getSlotStatus = (slot: SlotWithBookings) => {
    const percentage = (slot.bookingCount / slot.max_capacity) * 100;
    if (percentage >= 100) return { color: 'bg-red-100 text-red-700', label: 'Completo' };
    if (percentage >= 80) return { color: 'bg-yellow-100 text-yellow-700', label: 'Casi lleno' };
    return { color: 'bg-green-100 text-green-700', label: 'Disponible' };
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Calendar className="w-8 h-8 text-emerald-600" />
          <h1 className="text-2xl font-bold text-gray-900">Reservas</h1>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => changeDate(-1)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Día Anterior
          </button>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">
              {selectedDate.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <div className="text-sm text-gray-600">{DAYS[selectedDate.getDay()]}</div>
          </div>
          <button
            onClick={() => changeDate(1)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Día Siguiente
          </button>
        </div>

        <button
          onClick={() => setSelectedDate(new Date())}
          className="w-full px-4 py-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition text-sm font-medium"
        >
          Ir a Hoy
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8 text-gray-500">Cargando horarios...</div>
      ) : slots.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center text-gray-500">
          No hay horarios disponibles para este día
        </div>
      ) : (
        <div className="grid gap-4">
          {slots.map((slot) => {
            const status = getSlotStatus(slot);
            const isFull = slot.bookingCount >= slot.max_capacity;

            return (
              <div key={slot.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                        <Clock className="w-5 h-5 text-emerald-600" />
                        {slot.start_time.substring(0, 5)} - {slot.end_time.substring(0, 5)}
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users className="w-5 h-5" />
                        <span className="font-medium">{slot.bookingCount}/{slot.max_capacity}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${status.color}`}>
                        {status.label}
                      </span>
                      {!isFull && showBookingForm !== slot.id && (
                        <button
                          onClick={() => setShowBookingForm(slot.id)}
                          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition"
                        >
                          <Plus className="w-4 h-4" />
                          Nueva Reserva
                        </button>
                      )}
                    </div>
                  </div>

                  {showBookingForm === slot.id && (
                    <div className="mb-4 p-4 bg-emerald-50 rounded-lg">
                      <div className="flex gap-3">
                        <select
                          value={selectedMember}
                          onChange={(e) => setSelectedMember(e.target.value)}
                          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                        >
                          <option value="">Seleccionar socio</option>
                          {members.map(member => (
                            <option key={member.id} value={member.id}>{member.full_name}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleCreateBooking(slot.id)}
                          disabled={!selectedMember}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-lg transition disabled:opacity-50"
                        >
                          Confirmar
                        </button>
                        <button
                          onClick={() => {
                            setShowBookingForm(null);
                            setSelectedMember('');
                          }}
                          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}

                  {slot.bookings.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-700 mb-2">Reservas confirmadas:</div>
                      {slot.bookings.map((booking) => (
                        <div
                          key={booking.id}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-gray-900">{booking.members.full_name}</span>
                            {booking.attended && (
                              <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded-full">
                                Asistió
                              </span>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {!booking.attended && (
                              <button
                                onClick={() => handleMarkAttended(booking.id)}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                                title="Marcar asistencia"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleCancelBooking(booking.id)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                              title="Cancelar reserva"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
