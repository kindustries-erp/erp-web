export interface V2ChatChoice {
  key: string;
  label: string;
  /** Dòng phụ bên dưới, chữ nhỏ. */
  description?: string;
  onSelect: () => void;
}

export interface V2ChatChoicesProps {
  /** Câu dẫn phía trên danh sách. */
  message: string;
  choices: V2ChatChoice[];
  disabled?: boolean;
}
