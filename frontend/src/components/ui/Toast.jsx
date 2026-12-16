import { CircleCheck } from 'lucide-react'

export default function Toast({ message }) {
  return <div className="toast"><CircleCheck size={17}/>{message}</div>
}
