interface BrandLogoProps {
  size?: 'header' | 'footer'
}

export function BrandLogo({ size = 'header' }: BrandLogoProps) {
  const heightClass =
    size === 'footer'
      ? 'h-24 sm:h-28 md:h-32 max-w-[280px] sm:max-w-none'
      : 'h-12 sm:h-16 md:h-24 max-w-[145px] sm:max-w-none'

  return (
    <span className="group inline-flex items-center">
      <img
        src="/images/logo-white.webp"
        alt="Dietitian Ranbir Virk — Transform With Nutrition"
        className={`${heightClass} w-auto object-contain shrink-0 transition-transform duration-300 group-hover:scale-[1.03]`}
      />
    </span>
  )
}
