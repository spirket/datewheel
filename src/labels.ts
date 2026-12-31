const translations = {
  en: "Select date|Select time|Date and time|Today|Now|Confirm|Cancel|Type|Wheel|Start|End|Year|Month|Day|Hour|Minute|Invalid value|Check range|Clear",
  fa: "انتخاب تاریخ|انتخاب ساعت|تاریخ و ساعت|امروز|اکنون|تأیید|انصراف|تایپ|چرخ|شروع|پایان|سال|ماه|روز|ساعت|دقیقه|مقدار نامعتبر|بازه را بررسی کنید|پاک کردن",
  ar: "اختر التاريخ|اختر الوقت|التاريخ والوقت|اليوم|الآن|تأكيد|إلغاء|كتابة|عجلة|البداية|النهاية|السنة|الشهر|اليوم|الساعة|الدقيقة|قيمة غير صالحة|تحقق من النطاق|مسح",
  fr: "Choisir la date|Choisir l’heure|Date et heure|Aujourd’hui|Maintenant|Valider|Annuler|Saisie|Roulette|Début|Fin|Année|Mois|Jour|Heure|Minute|Valeur incorrecte|Vérifiez la période|Effacer",
  de: "Datum wählen|Uhrzeit wählen|Datum und Uhrzeit|Heute|Jetzt|Bestätigen|Abbrechen|Eingabe|Rad|Von|Bis|Jahr|Monat|Tag|Stunde|Minute|Ungültiger Wert|Zeitraum prüfen|Löschen",
  es: "Elegir fecha|Elegir hora|Fecha y hora|Hoy|Ahora|Confirmar|Cancelar|Escribir|Rueda|Inicio|Fin|Año|Mes|Día|Hora|Minuto|Valor no válido|Revisa el intervalo|Borrar",
  tr: "Tarih seç|Saat seç|Tarih ve saat|Bugün|Şimdi|Onayla|İptal|Yaz|Çark|Başlangıç|Bitiş|Yıl|Ay|Gün|Saat|Dakika|Geçersiz değer|Aralığı kontrol edin|Temizle",
  zh: "选择日期|选择时间|日期和时间|今天|现在|确认|取消|输入|滚轮|开始|结束|年|月|日|时|分|无效值|请检查范围|清除",
  ja: "日付を選択|時刻を選択|日時|今日|現在|確定|キャンセル|入力|ホイール|開始|終了|年|月|日|時|分|無効な値|範囲を確認してください|クリア",
  th: "เลือกวันที่|เลือกเวลา|วันที่และเวลา|วันนี้|ตอนนี้|ยืนยัน|ยกเลิก|พิมพ์|วงล้อ|เริ่ม|สิ้นสุด|ปี|เดือน|วัน|ชั่วโมง|นาที|ค่าไม่ถูกต้อง|ตรวจสอบช่วง|ล้าง",
};
const keys =
  "date|time|datetime|today|now|confirm|cancel|type|wheel|start|end|year|month|day|hour|minute|invalid|range|clear";
type Label =
  | "date"
  | "time"
  | "datetime"
  | "today"
  | "now"
  | "confirm"
  | "cancel"
  | "type"
  | "wheel"
  | "start"
  | "end"
  | "year"
  | "month"
  | "day"
  | "hour"
  | "minute"
  | "invalid"
  | "range"
  | "clear";
export function labels(locale: string) {
  const text = (
    translations[locale as keyof typeof translations] ?? translations.en
  ).split("|");
  return Object.fromEntries(
    keys.split("|").map((key, i) => [key, text[i]]),
  ) as Record<Label, string>;
}
