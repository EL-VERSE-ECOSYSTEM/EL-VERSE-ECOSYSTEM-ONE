import Image from 'next/image';

export default function ElcodersLogo({ size = 'header' }: { size?: 'header' | 'compact' | 'large' }) {
  return <a className={`elcoders-logo elcoders-logo-${size}`} href="/" aria-label="EL CODERS home">
    <span className="elcoders-logo-crop"><Image src="/assets/elcoders-logo.png" alt="EL CODERS" width={845} height={255} priority unoptimized /></span>
  </a>;
}
