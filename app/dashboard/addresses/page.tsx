'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Plus, Pencil, Trash2, MessageSquare, Home, Building2, Check } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import { MockAPI } from '@/lib/mockAPI';
import { toast } from 'react-hot-toast';
import type { Address } from '@/types';

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [form, setForm] = useState({ name: '', address: '', floor: '', entrance: '', intercom: '', comment: '' });

  useEffect(() => { loadAddresses(); }, []);

  const loadAddresses = async () => {
    try { setAddresses(await MockAPI.getAddresses()); }
    catch { toast.error('Ошибка загрузки'); }
    finally { setLoading(false); }
  };

  const handleOpenCreate = () => {
    if (addresses.length >= 3) { toast.error('Максимум 3 адреса'); return; }
    setEditingAddress(null);
    setForm({ name: '', address: '', floor: '', entrance: '', intercom: '', comment: '' });
    setShowModal(true);
  };

  const handleOpenEdit = (address: Address) => {
    setEditingAddress(address);
    setForm({ name: address.name, address: address.address, floor: address.floor || '', entrance: address.entrance || '', intercom: address.intercom || '', comment: address.comment || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name || !form.address) { toast.error('Заполните обязательные поля'); return; }
    setIsProcessing(true);
    try {
      if (editingAddress) { await MockAPI.updateAddress(editingAddress.id, form); toast.success('Адрес обновлён'); }
      else { const newAddr = await MockAPI.createAddress(form); setAddresses([...addresses, newAddr]); toast.success('Адрес добавлен'); }
      setShowModal(false); loadAddresses();
    } catch (error: any) { toast.error(error.message || 'Ошибка'); }
    finally { setIsProcessing(false); }
  };

  const handleDelete = async (id: string) => {
    try { await MockAPI.deleteAddress(id); setAddresses(addresses.filter(a => a.id !== id)); toast.success('Адрес удалён'); }
    catch { toast.error('Ошибка'); }
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center animate-pulse">
        <MapPin size={20} className="text-[var(--brand-600)]" />
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]">
            Адреса
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
            className="text-sm text-[var(--n-400)] mt-1">
            Управление адресами (до 3)
          </motion.p>
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
          <Button onClick={handleOpenCreate} disabled={addresses.length >= 3} leftIcon={<Plus size={16} />}>
            Добавить
          </Button>
        </motion.div>
      </div>

      {/* Address cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        <AnimatePresence>
          {addresses.map((address, i) => (
            <motion.div
              key={address.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.08 }}
              className="group rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] hover:shadow-[var(--sh-lg)] hover:-translate-y-0.5 transition-all duration-300 overflow-hidden"
            >
              <div className="p-5">
                {/* Top row */}
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-11 h-11 rounded-xl bg-[var(--brand-50)] flex items-center justify-center shrink-0">
                    <MapPin size={18} className="text-[var(--brand-600)]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[var(--n-900)] truncate">{address.name}</h3>
                    <p className="text-xs text-[var(--n-400)] mt-0.5">
                      {[address.floor && `Этаж ${address.floor}`, address.entrance && `подъезд ${address.entrance}`].filter(Boolean).join(', ') || 'Детали не указаны'}
                    </p>
                  </div>
                </div>

                {/* Address */}
                <p className="text-sm text-[var(--n-600)] mb-3">{address.address}</p>

                {address.intercom && (
                  <div className="text-xs text-[var(--n-500)] mb-2">Домофон: <span className="font-semibold text-[var(--n-700)]">{address.intercom}</span></div>
                )}

                {address.comment && (
                  <div className="p-3 rounded-xl bg-[var(--accent-50)] border border-[var(--accent-100)] text-xs text-[var(--accent-600)] flex items-start gap-2 mb-3">
                    <MessageSquare size={12} className="shrink-0 mt-0.5" /> {address.comment}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex border-t border-[var(--n-100)]">
                <button
                  onClick={() => handleOpenEdit(address)}
                  className="flex-1 flex items-center justify-center gap-2 py-3 text-sm font-medium text-[var(--n-600)] hover:bg-[var(--n-50)] hover:text-[var(--n-900)] transition-colors"
                >
                  <Pencil size={14} /> Редактировать
                </button>
                <div className="w-px bg-[var(--n-100)]" />
                <button
                  onClick={() => handleDelete(address.id)}
                  className="px-5 flex items-center justify-center py-3 text-[var(--clr-danger)] hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty slot */}
        {addresses.length < 3 && (
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: addresses.length * 0.08 }}
            onClick={handleOpenCreate}
            className="border-2 border-dashed border-[var(--n-200)] rounded-2xl p-8 flex flex-col items-center justify-center text-[var(--n-400)] hover:border-[var(--brand-300)] hover:text-[var(--brand-600)] hover:bg-[var(--brand-50)] transition-all duration-200 min-h-[200px]"
          >
            <div className="w-12 h-12 rounded-xl bg-[var(--n-100)] flex items-center justify-center mb-3">
              <Plus size={20} />
            </div>
            <span className="text-sm font-semibold">Добавить адрес</span>
          </motion.button>
        )}
      </div>

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editingAddress ? 'Редактировать адрес' : 'Добавить адрес'}>
        <div className="space-y-4">
          <Input label="Название *" placeholder="Дом, Офис и т.д." value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="Адрес *" placeholder="Город, улица, дом, квартира" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="grid grid-cols-3 gap-3">
            <Input label="Этаж" value={form.floor} onChange={(e) => setForm({ ...form, floor: e.target.value })} />
            <Input label="Подъезд" value={form.entrance} onChange={(e) => setForm({ ...form, entrance: e.target.value })} />
            <Input label="Домофон" value={form.intercom} onChange={(e) => setForm({ ...form, intercom: e.target.value })} />
          </div>
          <Input label="Комментарий" placeholder="Инструкции для сотрудника" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
        </div>
        <ModalFooter>
          <Button variant="outline" onClick={() => setShowModal(false)}>Отмена</Button>
          <Button onClick={handleSave} isLoading={isProcessing}>{editingAddress ? 'Сохранить' : 'Добавить'}</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
