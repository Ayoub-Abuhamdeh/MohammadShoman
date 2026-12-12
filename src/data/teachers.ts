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
  { id: 'jazazi', name: 'لؤي الجزازي', relation: 'تلميذ، كاتب ترجمته 2005', kind: 'student' },
  { id: 'group', name: 'تلاميذ كثيرون في عمّان', relation: 'خطباء، وعاظ، مدرسون، كتّاب', kind: 'group' },
];

export const treeEdges: [string, string][] = [
  ['azzam', 'self'], ['albani', 'self'], ['self', 'jazazi'], ['self', 'group'],
];
