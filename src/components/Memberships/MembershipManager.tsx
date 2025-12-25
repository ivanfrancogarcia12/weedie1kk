import { useState, useEffect } from 'react';
import { CreditCard, Plus, DollarSign, Calendar } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Database } from '../../lib/database.types';

type Member = Database['public']['Tables']['members']['Row'];
type MembershipType = Database['public']['Tables']['membership_types']['Row'];
type MemberMembership = Database['public']['Tables']['member_memberships']['Row'];
type Payment = Database['public']['Tables']['payments']['Row'];

interface MembershipWithDetails extends MemberMembership {
  membership_types: MembershipType;
  members: Member;
}

export default function MembershipManager() {
  const [memberships, setMemberships] = useState<MembershipWithDetails[]>([]);
  const [membershipTypes, setMembershipTypes] = useState<MembershipType[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewForm, setShowNewForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [showPaymentForm, setShowPaymentForm] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'transfer' | 'other'>('cash');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [membershipsRes, typesRes, membersRes] = await Promise.all([
        supabase
          .from('member_memberships')
          .select('*, membership_types(*), members(*)')
          .order('created_at', { ascending: false }),
        supabase
          .from('membership_types')
          .select('*')
          .eq('is_active', true),
        supabase
          .from('members')
          .select('*')
          .eq('status', 'active')
          .order('full_name'),
      ]);

      if (membershipsRes.data) setMemberships(membershipsRes.data as any);
      if (typesRes.data) setMembershipTypes(typesRes.data);
      if (membersRes.data) setMembers(membersRes.data);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMembership = async (e: React.FormEvent) => {
    e.preventDefault();

    const membershipType = membershipTypes.find(t => t.id === selectedType);
    if (!membershipType) return;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + membershipType.duration_months);

    try {
      const { error } = await supabase
        .from('member_memberships')
        .insert([{
          member_id: selectedMember,
          membership_type_id: selectedType,
          start_date: startDate.toISOString().split('T')[0],
          end_date: endDate.toISOString().split('T')[0],
          status: 'active',
        }]);

      if (error) throw error;

      setShowNewForm(false);
      setSelectedMember('');
      setSelectedType('');
      await loadData();
    } catch (error) {
      console.error('Error creating membership:', error);
    }
  };

  const handleRecordPayment = async (membershipId: string) => {
    try {
      const membership = memberships.find(m => m.id === membershipId);
      if (!membership) return;

      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase
        .from('payments')
        .insert([{
          member_id: membership.member_id,
          membership_id: membershipId,
          amount: parseFloat(paymentAmount),
          payment_method: paymentMethod,
          recorded_by: user?.id || null,
        }]);

      if (error) throw error;

      setShowPaymentForm(null);
      setPaymentAmount('');
      setPaymentMethod('cash');
      await loadData();
    } catch (error) {
      console.error('Error recording payment:', error);
    }
  };

  const getStatusBadge = (membership: MembershipWithDetails) => {
    const endDate = new Date(membership.end_date);
    const today = new Date();
    const daysRemaining = Math.ceil((endDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (membership.status === 'expired' || daysRemaining < 0) {
      return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-700 rounded-full">Vencida</span>;
    }
    if (daysRemaining <= 7) {
      return <span className="px-2 py-1 text-xs font-medium bg-yellow-100 text-yellow-700 rounded-full">Por vencer</span>;
    }
    return <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">Activa</span>;
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <CreditCard className="w-8 h-8 text-emerald-600" />
          <h1 className="text-2xl font-bold text-gray-900">Membresías y Pagos</h1>
        </div>
        <button
          onClick={() => setShowNewForm(!showNewForm)}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition"
        >
          <Plus className="w-5 h-5" />
          Nueva Membresía
        </button>
      </div>

      {showNewForm && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <h3 className="text-lg font-semibold mb-4">Asignar Nueva Membresía</h3>
          <form onSubmit={handleCreateMembership} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Socio</label>
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Seleccionar socio</option>
                {members.map(member => (
                  <option key={member.id} value={member.id}>{member.full_name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Membresía</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              >
                <option value="">Seleccionar tipo</option>
                {membershipTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name} - ${type.price}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-lg transition"
              >
                Crear
              </button>
              <button
                type="button"
                onClick={() => setShowNewForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Cargando membresías...</div>
        ) : memberships.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No hay membresías registradas</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Socio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Precio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inicio</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Vencimiento</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {memberships.map((membership) => (
                  <tr key={membership.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {membership.members.full_name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {membership.membership_types.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                      ${membership.membership_types.price}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(membership.start_date).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                      {new Date(membership.end_date).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(membership)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {showPaymentForm === membership.id ? (
                        <div className="flex gap-2">
                          <input
                            type="number"
                            placeholder="Monto"
                            value={paymentAmount}
                            onChange={(e) => setPaymentAmount(e.target.value)}
                            className="w-24 px-2 py-1 text-sm border border-gray-300 rounded"
                          />
                          <select
                            value={paymentMethod}
                            onChange={(e) => setPaymentMethod(e.target.value as any)}
                            className="px-2 py-1 text-sm border border-gray-300 rounded"
                          >
                            <option value="cash">Efectivo</option>
                            <option value="transfer">Transferencia</option>
                            <option value="other">Otro</option>
                          </select>
                          <button
                            onClick={() => handleRecordPayment(membership.id)}
                            className="px-3 py-1 bg-emerald-600 text-white text-sm rounded hover:bg-emerald-700"
                          >
                            Guardar
                          </button>
                          <button
                            onClick={() => setShowPaymentForm(null)}
                            className="px-3 py-1 border border-gray-300 text-sm rounded hover:bg-gray-50"
                          >
                            Cancelar
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setShowPaymentForm(membership.id);
                            setPaymentAmount(membership.membership_types.price.toString());
                          }}
                          className="flex items-center gap-1 text-emerald-600 hover:text-emerald-700 font-medium text-sm"
                        >
                          <DollarSign className="w-4 h-4" />
                          Registrar Pago
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
