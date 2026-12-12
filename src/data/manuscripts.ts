// 01-verified-content.md §7: titles mentioned in the 2005 biography, by their status then. [S1]
export type ManuscriptStatus = 'printed' | 'inPressIbnAffan' | 'inPressBaytAlAfkar' | 'manuscript';

export const STATUS_LABELS: Record<ManuscriptStatus, string> = {
  printed: 'مطبوعة',
  inPressIbnAffan: 'قيد الطبع عند دار ابن عفان (مصر)',
  inPressBaytAlAfkar: 'تحت الطبع في بيت الأفكار (عمّان)',
  manuscript: 'مخطوطة',
};

export const works2005: Record<ManuscriptStatus, string[]> = {
  printed: [
    'الخوف من الله تعالى', 'المشوق إلى ذكر الله تعالى', 'أحاديث السنن الأربعة الموضوعة', 'شأن صلاة الفجر',
    'كشف الكرب وإزالة الهم والغم', 'الفردوس الأعلى', 'رؤية النبي ﷺ في المنام', 'صفات الأبرار والمقربين',
    'اللؤلؤ المصنوع', 'بلوغ الأمل في تحقيق قاعدة الجزاء من جنس العمل',
  ],
  inPressIbnAffan: ['تحفة العلماء', 'الإلمام', 'النوادر الذهبية', 'الاعتبار بأقوال الماضين عند الموت والاحتضار'],
  inPressBaytAlAfkar: ['أسئلة يوم القيامة', 'حكايات على ألسنة الحيوانات'],
  manuscript: ['أسئلته للشيخ الألباني (نحو 400 ص)', 'فضل الشهادة والشهداء', 'القصص النبوي', 'فضل الوقت', 'الأسماء الحسنى'],
};

export const manuscripts = works2005.manuscript;
