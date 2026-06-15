import Image from "next/image";

export function LoginHero() {
  return (
    <div className="flex flex-col items-center text-center mb-8 w-full">
      <div className="h-14 mb-6 flex items-center justify-center">
        <Image
          src="/images/svgs/logo-alt.svg"
          alt="Vyma logo"
          width={150}
          height={64}
          priority
        />
      </div>
      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">
        ¡Hola!
      </h1>
      <div className="space-y-1">
        <p className="text-sm text-primary font-medium tracking-wide">
          Organiza tu tiempo con armonía.
        </p>
        <p className="text-xs text-muted-foreground max-w-[280px] mx-auto leading-relaxed mt-2">
          Ingresa tus credenciales para acceder al panel de administración.
        </p>
      </div>
    </div>
  );
}

