import Image from 'next/image';

const Logo = () => (
  <span className="ml-2 flex items-center gap-3 self-center">
    <Image src="/media/brand/logo.png" alt="" width={35} height={40} className="h-10 w-auto" priority />
    <span className="font-display text-xl leading-tight font-bold whitespace-nowrap text-shield dark:text-white">
      Himalaya Inter College
    </span>
  </span>
);

export default Logo;
