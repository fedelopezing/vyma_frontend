import Image from "next/image";

export function LoginHero() {
  return (
    <div className="flex flex-col items-center text-center mb-8 w-full">
      {/* Brand Logo with micro-interaction and responsive theme support */}
      <div className="h-14 mb-6 flex items-center justify-center transform transition-transform hover:scale-105 duration-300">
        <Image
          src="/images/svgs/logo.svg"
          alt="Vyma SaaS logo"
          width={140}
          height={56}
          className="h-12 w-auto object-contain dark:hidden"
          priority
        />
        <Image
          src="/images/svgs/logo-alt.svg"
          alt="Vyma SaaS logo"
          width={140}
          height={56}
          className="h-12 w-auto object-contain hidden dark:block"
          priority
        />
      </div>

      {/* Enterprise Tag Badge */}
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[11px] font-semibold tracking-wide uppercase mb-3">
        <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
        Vyma Enterprise Platform
      </div>

      {/* Main Heading & Subtitle */}
      <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground mb-2">
        Bienvenido de nuevo
      </h1>
      <p className="text-xs sm:text-sm text-muted-foreground max-w-[300px] leading-relaxed">
        Ingresa tus credenciales para gestionar tus espacios de trabajo y servicios.
      </p>
    </div>
  );
}
