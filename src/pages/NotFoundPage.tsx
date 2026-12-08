import { useNavigate } from 'react-router'
import { StateMessage } from '../components/StateMessage'

export function NotFoundPage({ title = 'Page not found' }: { title?: string }) {
  const navigate = useNavigate()
  return <StateMessage title={title} action={{ label: 'Go to products', onClick: () => navigate('/') }} />
}
