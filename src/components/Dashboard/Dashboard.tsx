import { useState, useEffect } from 'react';
import { BarChart3, Users, DollarSign, Calendar, AlertTriangle, TrendingUp } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface DashboardStats {
  totalMembers: number;
  activeMembers: number;
  suspendedMembers: number;
  blockedMembers: number;
  todayBookings: number;
  totalCapacity: number;
  monthlyRevenue: number;
  pendingPayments: number;
  expiringMemberships: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalMembers: 0,
    activeMembers: 0,
    suspendedMembers: 0,
    blockedMembers: 0,
    todayBookings: 0,
    totalCapacity: 0,
    monthlyRevenue: 0,
    pendingPayments: 0,
    expiringMemberships: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0];
      const sevenDaysFromNow = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

      const [
        membersRes,
        todayBookingsRes,
        todaySlotsRes,
        paymentsRes,
        expiringRes,
      ] = await Promise.all([
        supabase.from('members').select('status'),
        supabase
          .from('bookings')
          .select('id', { count: 'exact' })
          .eq('booking_date', today)
          .in('status', ['confirmed', 'completed']),
        supabase
          .from('booking_slots')
          .select('max_capacity')
          .eq('day_of_week', new Date().getDay())
          .eq('is_active', true),
        supabase
          .from('payments')
          .select('amount')
          .gte('payment_date', firstDayOfMonth),
        supabase
          .from('member_memberships')
          .select('id', { count: 'exact' })
          .eq('status', 'active')
          .lte('end_date', sevenDaysFromNow)
          .gte('end_date', today),
      ]);

      const membersByStatus = {
        active: 0,
        suspended: 0,
        blocked: 0,
        inactive: 0,
      };

      membersRes.data?.forEach((member) => {
        membersByStatus[member.status]++;
      });

      const totalCapacity = todaySlotsRes.data?.reduce((sum, slot) => sum + slot.max_capacity, 0) || 0;
      const monthlyRevenue = paymentsRes.data?.reduce((sum, payment) => sum + Number(payment.amount), 0) || 0;

      setStats({
        totalMembers: membersRes.data?.length || 0,
        activeMembers: membersByStatus.active,
        suspendedMembers: membersByStatus.suspended,
        blockedMembers: membersByStatus.blocked,
        todayBookings: todayBookingsRes.count || 0,
        totalCapacity,
        monthlyRevenue,
        pendingPayments: membersByStatus.suspended + membersByStatus.blocked,
        expiringMemberships: expiringRes.count || 0,
      });
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({
    icon: Icon,
    label,
    value,
    color,
    subtitle
  }: {
    icon: any;
    label: string;
    value: string | number;
    color: string;
    subtitle?: string;
  }) => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-600">{label}</div>
      {subtitle && <div className="text-xs text-gray-500 mt-1">{subtitle}</div>}
    </div>
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12 text-gray-500">Cargando estadísticas...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <BarChart3 className="w-8 h-8 text-emerald-600" />
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <StatCard
          icon={Users}
          label="Socios Activos"
          value={stats.activeMembers}
          color="bg-emerald-600"
          subtitle={`${stats.totalMembers} socios totales`}
        />
        <StatCard
          icon={DollarSign}
          label="Ingresos del Mes"
          value={`$${stats.monthlyRevenue.toFixed(2)}`}
          color="bg-blue-600"
        />
        <StatCard
          icon={Calendar}
          label="Reservas Hoy"
          value={`${stats.todayBookings}/${stats.totalCapacity}`}
          color="bg-purple-600"
          subtitle="Ocupación del día"
        />
        <StatCard
          icon={TrendingUp}
          label="Membresías por Vencer"
          value={stats.expiringMemberships}
          color="bg-orange-600"
          subtitle="Próximos 7 días"
        />
      </div>

      {(stats.suspendedMembers > 0 || stats.blockedMembers > 0 || stats.expiringMemberships > 0) && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5 text-yellow-600" />
            <h2 className="text-lg font-semibold text-gray-900">Alertas y Acciones Requeridas</h2>
          </div>
          <div className="space-y-3">
            {stats.suspendedMembers > 0 && (
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-yellow-600 rounded-full"></div>
                  <span className="text-gray-900 font-medium">
                    {stats.suspendedMembers} socios suspendidos
                  </span>
                </div>
                <span className="text-sm text-gray-600">Pagos pendientes</span>
              </div>
            )}
            {stats.blockedMembers > 0 && (
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-red-600 rounded-full"></div>
                  <span className="text-gray-900 font-medium">
                    {stats.blockedMembers} socios bloqueados
                  </span>
                </div>
                <span className="text-sm text-gray-600">Requiere atención</span>
              </div>
            )}
            {stats.expiringMemberships > 0 && (
              <div className="flex items-center justify-between p-4 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-orange-600 rounded-full"></div>
                  <span className="text-gray-900 font-medium">
                    {stats.expiringMemberships} membresías por vencer
                  </span>
                </div>
                <span className="text-sm text-gray-600">Próximos 7 días</span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Estado de Socios</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Activos</span>
              <span className="text-2xl font-bold text-green-600">{stats.activeMembers}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Suspendidos</span>
              <span className="text-2xl font-bold text-yellow-600">{stats.suspendedMembers}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">Bloqueados</span>
              <span className="text-2xl font-bold text-red-600">{stats.blockedMembers}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Ocupación de Hoy</h3>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-600">Capacidad utilizada</span>
                <span className="text-sm font-medium text-gray-900">
                  {stats.totalCapacity > 0
                    ? `${Math.round((stats.todayBookings / stats.totalCapacity) * 100)}%`
                    : '0%'}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-emerald-600 h-3 rounded-full transition-all"
                  style={{
                    width: stats.totalCapacity > 0
                      ? `${Math.min((stats.todayBookings / stats.totalCapacity) * 100, 100)}%`
                      : '0%'
                  }}
                ></div>
              </div>
            </div>
            <div className="text-sm text-gray-600">
              {stats.todayBookings} reservas confirmadas de {stats.totalCapacity} cupos totales
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
