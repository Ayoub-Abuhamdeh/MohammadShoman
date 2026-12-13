// 01-verified-content.md §2–§3. Name and learning relation only. [S1]
export type NodeKind = 'teacher' | 'self' | 'student' | 'group';

export interface TreeNode {
  id: string;
  name: string;
  relation: string;
  kind: NodeKind;
}

export const treeNodes: TreeNode[] = [
  { id: 'azzam', name: 'عبد الله عزام', relation: 'لازمه نحو 5 سنوات', kind: 'teacher' },
  { id: 'albani', name: 'محمد ناصر الدين الألباني', relation: 'استفاد منه علماً كثيراً', kind: 'teacher' },
  { id: 'self', name: 'محمد شومان الرملي', relation: 'باحث وكاتب إسلامي', kind: 'self' },
  // students shown by kind, not by name: the source says he has many students in Amman of these four kinds
  { id: 'khutaba', name: 'الخطباء', relation: 'من تلاميذه في عمّان', kind: 'group' },
  { id: 'wuaz', name: 'الوعاظ', relation: 'من تلاميذه في عمّان', kind: 'group' },
  { id: 'mudarrisun', name: 'المدرسون', relation: 'من تلاميذه في عمّان', kind: 'group' },
  { id: 'kuttab', name: 'الكتّاب', relation: 'من تلاميذه في عمّان', kind: 'group' },
];

export const treeEdges: [string, string][] = [
  ['azzam', 'self'], ['albani', 'self'],
  ['self', 'khutaba'], ['self', 'wuaz'], ['self', 'mudarrisun'], ['self', 'kuttab'],
];
