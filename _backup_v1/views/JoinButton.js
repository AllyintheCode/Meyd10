'use client';
import { useJoin } from './JoinProvider';

export default function JoinButton({ children, className = 'btn pri' }) {
  const { open } = useJoin();
  return <button className={className} onClick={open}>{children}</button>;
}
