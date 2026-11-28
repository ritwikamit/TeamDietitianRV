interface BrandLogoProps {
  size?: 'header' | 'footer'
}

export function BrandLogo({ size = 'header' }: BrandLogoProps) {
  const heightClass = size === 'footer' ? 'h-16 sm:h-24 md:h-28' : 'h-10 sm:h-14 md:h-20'

  return (
    <span className="group inline-flex items-center">
      <img
        src="/images/logo-white.webp"
        alt="Dietitian Ranbir Virk — Transform With Nutrition"
        className={`${heightClass} w-auto max-w-[200px] sm:max-w-none object-contain shrink-0 transition-transform duration-300 group-hover:scale-[1.03]`}
      />
    </span>
  )
}
