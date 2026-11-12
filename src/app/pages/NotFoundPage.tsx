import { StatusScreen } from './StatusScreen';

export default function NotFoundPage() {
  return (
    <StatusScreen
      code="404"
      title="Page not found"
      description="The page you're looking for doesn't exist or may have moved."
    />
  );
}
