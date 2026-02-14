'use client';

import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      <Navbar />
      
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-4xl font-bold text-gray-900 mb-8">Политика конфиденциальности</h1>
            
            <div className="prose prose-lg max-w-none bg-white rounded-2xl shadow-lg p-8">
              <p className="text-sm text-gray-500 mb-6">Редакция от 01.01.2025</p>

              <h2>1. Общие положения</h2>
              <p>
                Настоящая Политика конфиденциальности определяет порядок обработки и защиты персональных данных 
                пользователей сервиса CleanPro (cleanpro.ru).
              </p>

              <h2>2. Какие данные мы собираем</h2>
              <ul>
                <li>ФИО</li>
                <li>Номер телефона</li>
                <li>Email-адрес</li>
                <li>Адрес(а) для оказания услуг</li>
                <li>Данные об оплатах (без полных реквизитов карты)</li>
                <li>История бронирований и оценки</li>
              </ul>

              <h2>3. Цели обработки</h2>
              <ul>
                <li>Оказание клининговых услуг</li>
                <li>Управление подпиской и бронированиями</li>
                <li>Уведомления о визитах, оплатах, статусах</li>
                <li>Улучшение качества сервиса</li>
              </ul>

              <h2>4. Защита данных</h2>
              <p>
                Мы используем HTTPS для шифрования данных, соблюдаем требования ФЗ-152 «О персональных данных». 
                Платёжные данные обрабатываются через сертифицированный сервис ЮKassa и не хранятся на наших серверах.
              </p>

              <h2>5. Передача данных</h2>
              <p>
                Персональные данные не передаются третьим лицам, за исключением случаев, предусмотренных 
                законодательством РФ, и платёжного оператора (ЮKassa) для обработки оплат.
              </p>

              <h2>6. Права пользователя</h2>
              <p>
                Вы имеете право запросить доступ, изменение или удаление ваших данных, обратившись по email: 
                privacy@cleanpro.ru
              </p>

              <h2>7. Cookies и аналитика</h2>
              <p>
                Сайт использует Яндекс.Метрику для аналитики. Вы можете отключить cookies в настройках браузера.
              </p>

              <h2>8. Контакты</h2>
              <p>
                По вопросам обработки персональных данных: privacy@cleanpro.ru
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
