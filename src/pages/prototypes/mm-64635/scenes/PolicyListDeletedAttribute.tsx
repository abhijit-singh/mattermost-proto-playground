import PolicyListPage from '../components/PolicyListPage';

type Props = {
  onOpenPolicy: () => void;
};

export default function PolicyListDeletedAttribute({ onOpenPolicy }: Props) {
  return <PolicyListPage onOpenPolicy={onOpenPolicy} />;
}
