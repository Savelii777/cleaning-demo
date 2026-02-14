'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Download, CheckCircle, Shield, Send } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal, { ModalFooter } from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import { MockAPI } from '@/lib/mockAPI';
import { formatDate, formatPrice } from '@/lib/utils';
import { toast } from 'react-hot-toast';
import type { User, Payment } from '@/types';

export default function DocumentsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showContractModal, setShowContractModal] = useState(false);
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [smsCode, setSmsCode] = useState('');
  const [isSigning, setIsSigning] = useState(false);

  useEffect(() => {
    Promise.all([MockAPI.getUser(), MockAPI.getPayments()])
      .then(([u, p]) => { setUser(u); setPayments(p); })
      .catch(() => toast.error('Ошибка загрузки'))
      .finally(() => setLoading(false));
  }, []);

  const handleSendSms = () => {
    toast.success('SMS-код отправлен на +7 (999) ***-**-67');
    setShowContractModal(false);
    setShowSmsModal(true);
  };

  const handleConfirmSms = async () => {
    setIsSigning(true);
    try {
      await MockAPI.signContract(smsCode);
      toast.success('Договор подписан!');
      setShowSmsModal(false);
      setUser(user ? { ...user, contractSigned: true, contractSignedAt: new Date() } : null);
    } catch (error: any) { toast.error(error.message || 'Ошибка'); }
    finally { setIsSigning(false); }
  };

  const downloadContract = () => {
    toast.success('Договор скачивается...');
    setTimeout(() => toast.success('Договор PDF скачан!'), 1000);
  };

  if (loading) return (
    <div className="flex items-center justify-center py-32">
      <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center animate-pulse">
        <FileText size={20} className="text-[var(--brand-600)]" />
      </div>
    </div>
  );

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <motion.h1 initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="text-[clamp(1.5rem,3vw,2rem)] font-black tracking-tight text-[var(--n-900)]">
          Документы
        </motion.h1>
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 }}
          className="text-sm text-[var(--n-400)] mt-1">
          Договор и чеки
        </motion.p>
      </div>

      {/* Contract */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
        <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
          <div className="p-5 border-b border-[var(--n-100)]">
            <h2 className="font-bold text-[var(--n-900)]">Договор на оказание услуг</h2>
          </div>
          <div className="p-5">
            {user?.contractSigned ? (
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center shrink-0">
                  <CheckCircle className="text-[var(--clr-success)]" size={28} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1.5">
                    <h3 className="font-bold text-[var(--n-900)]">Договор подписан</h3>
                    <Badge variant="success" size="sm">Активен</Badge>
                  </div>
                  <p className="text-xs text-[var(--n-500)] mb-4">
                    Подписан {user.contractSignedAt && formatDate(user.contractSignedAt, 'long')} через SMS
                  </p>
                  <Button variant="outline" size="sm" onClick={downloadContract} leftIcon={<Download size={14} />}>
                    Скачать PDF
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center py-10">
                <div className="w-14 h-14 rounded-2xl bg-[var(--n-100)] flex items-center justify-center mx-auto mb-4">
                  <FileText className="w-7 h-7 text-[var(--n-300)]" />
                </div>
                <h3 className="font-bold text-[var(--n-900)] mb-1.5">Договор не подписан</h3>
                <p className="text-sm text-[var(--n-400)] max-w-sm mx-auto mb-5">
                  Для бронирования уборок подпишите договор через SMS-подтверждение
                </p>
                <Button onClick={() => setShowContractModal(true)} leftIcon={<Shield size={16} />}>
                  Подписать договор
                </Button>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {/* Receipts */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="rounded-2xl border border-[var(--n-150)] bg-[var(--n-0)] shadow-[var(--sh-sm)] overflow-hidden">
          <div className="p-5 border-b border-[var(--n-100)]">
            <h2 className="font-bold text-[var(--n-900)]">Чеки</h2>
          </div>
          <div className="divide-y divide-[var(--n-50)]">
            {payments
              .filter(p => p.status === 'success')
              .map((payment, i) => (
                <motion.div
                  key={payment.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.25 + i * 0.04 }}
                  className="p-4 flex items-center justify-between hover:bg-[var(--n-50)] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[var(--brand-50)] flex items-center justify-center">
                      <FileText size={16} className="text-[var(--brand-600)]" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-[var(--n-900)]">{payment.description}</div>
                      <div className="text-xs text-[var(--n-400)]">{formatDate(payment.paymentDate)}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-[var(--n-900)]">{formatPrice(payment.amount)}</span>
                    <button onClick={() => { toast.success('Чек скачивается...'); setTimeout(() => toast.success('Чек скачан!'), 1000); }}
                      className="text-[var(--brand-600)] hover:text-[var(--brand-700)] transition-colors">
                      <Download size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
          </div>
        </div>
      </motion.div>

      {/* Contract Preview Modal */}
      <Modal isOpen={showContractModal} onClose={() => setShowContractModal(false)} title="Договор на оказание клининговых услуг" size="lg">
        <div className="max-h-96 overflow-y-auto p-5 bg-[var(--n-50)] rounded-xl text-sm text-[var(--n-600)] leading-relaxed mb-4">
          <h3 className="font-bold text-[var(--n-900)] text-base mb-3">ДОГОВОР ОКАЗАНИЯ УСЛУГ №{Date.now()}</h3>
          <p className="mb-3">г. Москва, {formatDate(new Date(), 'long')}</p>
          <p className="mb-3">
            ООО &quot;КлинПро&quot;, именуемое в дальнейшем &quot;Исполнитель&quot;, в лице Генерального директора,
            действующего на основании Устава, с одной стороны, и {user?.name}, именуемый в дальнейшем &quot;Заказчик&quot;,
            с другой стороны, заключили настоящий Договор о нижеследующем:
          </p>

          <h4 className="font-bold text-[var(--n-800)] mt-5 mb-2">1. ПРЕДМЕТ ДОГОВОРА</h4>
          <p className="mb-2">1.1. Исполнитель обязуется оказывать Заказчику услуги по уборке помещений в рамках подписочной модели.</p>
          <p className="mb-2">1.2. Базовый пакет: 3 Regular + 1 Deep визит в месяц.</p>
          <p className="mb-2">1.3. Бронирование через личный кабинет.</p>

          <h4 className="font-bold text-[var(--n-800)] mt-5 mb-2">2. ОБЯЗАННОСТИ СТОРОН</h4>
          <p className="mb-2">2.1. Исполнитель: качественные услуги, ЭКО-средства, квалифицированные сотрудники.</p>
          <p className="mb-2">2.2. Заказчик: своевременная оплата, доступ к помещению, соблюдение условий отмены.</p>

          <h4 className="font-bold text-[var(--n-800)] mt-5 mb-2">3. ОПЛАТА</h4>
          <p className="mb-2">3.1. Стоимость согласно тарифам Приложения №1.</p>
          <p className="mb-2">3.2. Автоматическое списание с банковской карты.</p>

          <h4 className="font-bold text-[var(--n-800)] mt-5 mb-2">4. УСЛОВИЯ БРОНИРОВАНИЯ</h4>
          <p className="mb-2">4.1. Первое бронирование через 72 часа после оплаты.</p>
          <p className="mb-2">4.2. Перенос/отмена минимум за 24 часа.</p>
          <p className="mb-2">4.3. Неиспользованные базовые визиты не переносятся.</p>

          <p className="mt-5 text-[var(--n-400)] text-xs">Подписанием данного документа Заказчик подтверждает согласие со всеми условиями.</p>
        </div>

        <ModalFooter>
          <Button variant="outline" onClick={() => setShowContractModal(false)}>Отмена</Button>
          <Button onClick={handleSendSms} leftIcon={<Send size={14} />}>Подписать через SMS</Button>
        </ModalFooter>
      </Modal>

      {/* SMS Modal */}
      <Modal isOpen={showSmsModal} onClose={() => setShowSmsModal(false)} title="Подтверждение SMS" size="sm">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-[var(--brand-50)] flex items-center justify-center mx-auto mb-4">
            <Send className="text-[var(--brand-600)]" size={24} />
          </div>
          <p className="text-sm text-[var(--n-600)]">
            Введите код из SMS на номер <strong className="text-[var(--n-900)]">+7 (999) ***-**-67</strong>
          </p>
          <p className="text-[10px] text-[var(--n-400)] mt-1">(Для демо: введите 1234)</p>
        </div>

        <Input
          value={smsCode}
          onChange={(e) => setSmsCode(e.target.value)}
          placeholder="0000"
          className="text-center text-2xl tracking-[0.3em] font-bold"
          maxLength={4}
        />

        <ModalFooter>
          <Button variant="outline" onClick={() => setShowSmsModal(false)}>Отмена</Button>
          <Button onClick={handleConfirmSms} isLoading={isSigning} disabled={smsCode.length !== 4}>Подтвердить</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
}
